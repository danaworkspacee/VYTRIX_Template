#!/usr/bin/env node
/**
 * Shopify Admin API helpers + CLI to create products.
 *
 * CLI:
 *   node tools/scripts/shopify-products.mjs products.json [--dry-run] [--no-publish]
 *
 * Library:
 *   import { loadEnv, gql, toProductSetInput, getPrimaryLocation, setInventory,
 *            publishToOnlineStore } from './shopify-products.mjs';
 *
 * Env (.env at project root, git-ignored):
 *   SHOPIFY_STORE=your-store.myshopify.com
 *   SHOPIFY_ADMIN_TOKEN=shpat_...
 *   SHOPIFY_API_VERSION=2025-07   (optional)
 *
 * Custom app scopes:
 *   read_products, write_products, read_inventory, write_inventory,
 *   read_publications, write_publications
 */

import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  const text = readFileSync(envPath, 'utf8');
  for (const line of text.split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, raw] = match;
    if (process.env[key] !== undefined) continue;
    process.env[key] = raw.replace(/^["']|["']$/g, '');
  }
}

export async function gql(query, variables) {
  loadEnv();

  const version = process.env.SHOPIFY_API_VERSION || '2025-07';
  const domain = process.env.SHOPIFY_STORE?.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const token = process.env.SHOPIFY_ADMIN_TOKEN;
  if (!domain || !token) {
    throw new Error(
      'Missing SHOPIFY_STORE or SHOPIFY_ADMIN_TOKEN. Add the Admin API token (shpat_...) to .env.'
    );
  }

  const res = await fetch(`https://${domain}/admin/api/${version}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': token,
    },
    body: JSON.stringify({ query, variables }),
  });

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 500)}`);
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${JSON.stringify(json).slice(0, 800)}`);
  }
  if (json.errors?.length) {
    throw new Error(`GraphQL: ${json.errors.map((e) => e.message).join('; ')}`);
  }
  return json.data;
}

export const PRODUCT_SET = `
  mutation ProductSet($input: ProductSetInput!) {
    productSet(input: $input, synchronous: true) {
      product {
        id
        handle
        title
        status
        variants(first: 100) {
          nodes {
            id
            sku
            price
            inventoryItem { id tracked }
          }
        }
      }
      userErrors { field message code }
    }
  }
`;

const LOCATIONS = `
  query Locations { locations(first: 10) { nodes { id name isActive } } }
`;

const INVENTORY_SET = `
  mutation SetQuantities($input: InventorySetQuantitiesInput!) {
    inventorySetQuantities(input: $input) { userErrors { field message } }
  }
`;

const PUBLICATIONS = `
  query Publications { publications(first: 20) { nodes { id name } } }
`;

const PUBLISH = `
  mutation Publish($id: ID!, $input: [PublicationInput!]!) {
    publishablePublish(id: $id, input: $input) { userErrors { field message } }
  }
`;

const STAGED_UPLOADS = `
  mutation StagedUploadsCreate($input: [StagedUploadInput!]!) {
    stagedUploadsCreate(input: $input) {
      stagedTargets {
        url
        resourceUrl
        parameters { name value }
      }
      userErrors { field message }
    }
  }
`;

const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

function normalizeOptionName(value) {
  return String(value ?? '').trim().toLowerCase();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Upload a local image through staged uploads and return its resource URL,
 * which can then be used as `originalSource` in productSet/files.
 */
export async function uploadImageFile(filePath, alt) {
  const absolute = path.resolve(process.cwd(), filePath);
  const buffer = await readFile(absolute);
  const filename = path.basename(absolute);
  const mimeType = MIME_TYPES[path.extname(filename).toLowerCase()] || 'application/octet-stream';

  const data = await gql(STAGED_UPLOADS, {
    input: [
      {
        resource: 'IMAGE',
        filename,
        mimeType,
        httpMethod: 'POST',
        fileSize: String(buffer.length),
      },
    ],
  });

  const { stagedTargets, userErrors } = data.stagedUploadsCreate;
  if (userErrors.length) {
    throw new Error(`stagedUploadsCreate: ${userErrors.map((e) => e.message).join('; ')}`);
  }
  const target = stagedTargets[0];
  if (!target) throw new Error(`No staged upload target for ${filePath}`);

  const form = new FormData();
  for (const parameter of target.parameters) {
    form.append(parameter.name, parameter.value);
  }
  form.append('file', new Blob([buffer], { type: mimeType }), filename);

  const response = await fetch(target.url, { method: 'POST', body: form });
  if (!response.ok) {
    throw new Error(`Upload failed for ${filePath}: HTTP ${response.status}`);
  }

  return { src: target.resourceUrl, alt: alt ?? null };
}

/**
 * Resolve local `{ file }` images into Shopify URLs. Remote `{ src }` images
 * pass through untouched.
 */
export async function resolveImages(product) {
  if (!product.images?.length) return product;

  const images = [];
  for (const image of product.images) {
    if (image.file) {
      images.push(await uploadImageFile(image.file, image.alt ?? product.title));
    } else {
      images.push(image);
    }
  }
  return { ...product, images };
}

/**
 * Build a ProductSetInput from a friendly product object.
 *
 * { title, descriptionHtml|description, vendor, productType, tags, status,
 *   publish, options: [{ name, values }],
 *   variants: [{ sku, price, compareAtPrice, options: { Option: value },
 *                barcode, quantity, tracked }],
 *   images: [{ src, alt }], seo: { title, description } }
 */
export function toProductSetInput(product) {
  if (!product.title) throw new Error('Product is missing "title"');

  let options = product.options;
  let variants = product.variants;

  // Default single-variant product when no options/variants are given.
  if (!options?.length && !variants?.length) {
    options = [{ name: 'Title', values: ['Default Title'] }];
    variants = [
      {
        sku: product.sku,
        price: product.price ?? '0.00',
        compareAtPrice: product.compareAtPrice,
        options: { Title: 'Default Title' },
        quantity: product.quantity,
        tracked: product.tracked,
      },
    ];
  }

  if (!options?.length && variants?.length) {
    throw new Error(`"${product.title}": variants provided without "options"`);
  }
  if (!variants?.length) variants = [];

  const optionValuesByName = new Map();
  for (const option of options) {
    optionValuesByName.set(
      normalizeOptionName(option.name),
      (option.values || []).map((v) => (typeof v === 'string' ? v : v.name))
    );
  }

  const input = {
    title: product.title,
    status: product.status || 'ACTIVE',
    productOptions: options.map((option) => ({
      name: option.name,
      values: (option.values || []).map((v) => ({ name: typeof v === 'string' ? v : v.name })),
    })),
    variants: variants.map((variant, index) => {
      const optionValues = Object.entries(variant.options || {}).map(([optionName, name]) => {
        const allowed = optionValuesByName.get(normalizeOptionName(optionName));
        if (!allowed) {
          throw new Error(`"${product.title}": unknown option "${optionName}" on variant #${index + 1}`);
        }
        if (!allowed.includes(name)) {
          throw new Error(
            `"${product.title}": value "${name}" is not declared in option "${optionName}"`
          );
        }
        return { optionName, name };
      });

      if (optionValues.length !== options.length) {
        throw new Error(
          `"${product.title}": variant #${index + 1} needs an option value for each option (${options
            .map((o) => o.name)
            .join(', ')})`
        );
      }

      const variantInput = {
        optionValues,
        price: variant.price ?? product.price ?? '0.00',
      };
      if (variant.sku) variantInput.sku = variant.sku;
      if (variant.barcode) variantInput.barcode = variant.barcode;
      if (variant.compareAtPrice) variantInput.compareAtPrice = variant.compareAtPrice;
      if (variant.taxable === false) variantInput.taxable = false;
      if (variant.tracked !== undefined) {
        variantInput.inventoryItem = { tracked: variant.tracked };
      } else if (variant.quantity !== undefined) {
        variantInput.inventoryItem = { tracked: true };
      }
      return variantInput;
    }),
  };

  if (product.descriptionHtml) input.descriptionHtml = product.descriptionHtml;
  if (product.description) input.descriptionHtml = `<p>${escapeHtml(product.description)}</p>`;
  if (product.vendor) input.vendor = product.vendor;
  if (product.productType) input.productType = product.productType;
  if (product.tags?.length) input.tags = product.tags;
  if (product.handle) input.handle = product.handle;
  if (product.seo?.title || product.seo?.description) {
    input.seo = {
      title: product.seo.title ?? null,
      description: product.seo.description ?? null,
    };
  }
  if (product.images?.length) {
    input.files = product.images.map((image) => ({
      contentType: 'IMAGE',
      originalSource:
        typeof image === 'string' ? image : image.src ?? (image.file ? `local:${image.file}` : null),
      alt: typeof image === 'string' ? null : image.alt ?? null,
    }));
  }

  return input;
}

export async function getPrimaryLocation() {
  const data = await gql(LOCATIONS);
  const location = data.locations.nodes.find((l) => l.isActive) || data.locations.nodes[0];
  if (!location) throw new Error('No location found in the store');
  return location;
}

export async function setInventory(product, jsonProduct, location) {
  const bySku = new Map();
  for (const variant of product.variants.nodes) {
    if (variant.sku) bySku.set(variant.sku, variant);
  }

  const quantities = [];
  for (const variant of jsonProduct.variants || []) {
    if (variant.quantity === undefined) continue;
    const created = variant.sku ? bySku.get(variant.sku) : null;
    const target = created || (jsonProduct.variants.length === 1 ? product.variants.nodes[0] : null);
    if (!target) continue;
    quantities.push({
      inventoryItemId: target.inventoryItem.id,
      locationId: location.id,
      quantity: Number(variant.quantity),
    });
  }

  if (!quantities.length) return;

  const data = await gql(INVENTORY_SET, {
    input: {
      name: 'available',
      reason: 'correction',
      ignoreCompareQuantity: true,
      quantities,
    },
  });
  const errors = data.inventorySetQuantities.userErrors;
  if (errors.length) {
    throw new Error(`inventorySetQuantities: ${errors.map((e) => e.message).join('; ')}`);
  }
}

export async function publishToOnlineStore(id) {
  const data = await gql(PUBLICATIONS);
  const publication = data.publications.nodes.find((p) => p.name === 'Online Store');
  if (!publication) return null;

  const published = await gql(PUBLISH, {
    id,
    input: [{ publicationId: publication.id }],
  });
  const errors = published.publishablePublish.userErrors;
  if (errors.length) {
    throw new Error(`publishablePublish: ${errors.map((e) => e.message).join('; ')}`);
  }
  return publication.name;
}

export async function createProduct(jsonProduct, { location, publish = true } = {}) {
  const resolved = await resolveImages(jsonProduct);
  const input = toProductSetInput(resolved);
  const data = await gql(PRODUCT_SET, { input });
  const { product, userErrors } = data.productSet;

  if (userErrors.length) {
    throw new Error(
      `${input.title}: ${userErrors.map((e) => `${e.field?.join('.')} ${e.message}`).join('; ')}`
    );
  }

  const notes = [];
  const hasQuantity = (jsonProduct.variants || []).some((v) => v.quantity !== undefined);
  if (hasQuantity && location) {
    await setInventory(product, jsonProduct, location);
    notes.push('inventory');
  }
  if (publish && jsonProduct.publish !== false) {
    const channel = await publishToOnlineStore(product.id);
    if (channel) notes.push(`published:${channel}`);
  }

  return { product, notes };
}

async function main() {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const dryRun = args.includes('--dry-run');
  const noPublish = args.includes('--no-publish');

  if (!file) {
    console.error('Usage: node tools/scripts/shopify-products.mjs products.json [--dry-run] [--no-publish]');
    process.exit(1);
  }

  const raw = JSON.parse(await readFile(path.resolve(file), 'utf8'));
  const products = Array.isArray(raw) ? raw : raw.products;
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error('Input file must be an array of products, or { "products": [...] }');
  }

  if (dryRun) {
    console.log(JSON.stringify({ productSet: { input: products.map(toProductSetInput) } }, null, 2));
    return;
  }

  const location = products.some((p) => (p.variants || []).some((v) => v.quantity !== undefined))
    ? await getPrimaryLocation()
    : null;

  let created = 0;
  for (let i = 0; i < products.length; i++) {
    process.stdout.write(`[${i + 1}/${products.length}] ${products[i].title} ... `);
    const { product, notes } = await createProduct(products[i], {
      location,
      publish: !noPublish,
    });
    created++;
    console.log(`OK ${product.handle}${notes.length ? ` (${notes.join(', ')})` : ''}`);
  }

  console.log(`\nDone: ${created} product(s) created.`);
  console.log(`Admin: https://${process.env.SHOPIFY_STORE}/admin/products`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(`\nError: ${error.message}`);
    process.exit(1);
  });
}
