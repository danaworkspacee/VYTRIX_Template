#!/usr/bin/env node
/**
 * Seed the store with the Coffein catalog: products + collections.
 *
 * Usage:
 *   node tools/scripts/shopify/seed-store.mjs --dry-run   # review the plan
 *   node tools/scripts/shopify/seed-store.mjs             # create everything
 *
 * Flags:
 *   --dry-run           Print the plan and validate data, no API calls
 *   --no-publish        Create as draft / do not publish to Online Store
 *   --skip-products     Only create collections (products must exist)
 *   --skip-collections  Only create products
 *
 * Idempotent: products and collections whose handle already exists are skipped.
 */

import {
  loadEnv,
  gql,
  createProduct,
  getPrimaryLocation,
  publishToOnlineStore,
  toProductSetInput,
} from '../shopify-products.mjs';
import { products, collections } from './seed-data.mjs';

const COLLECTION_CREATE = `
  mutation CollectionCreate($input: CollectionInput!) {
    collectionCreate(input: $input) {
      collection { id handle title }
      userErrors { field message }
    }
  }
`;

const COLLECTION_ADD_PRODUCTS = `
  mutation CollectionAddProducts($id: ID!, $productIds: [ID!]!) {
    collectionAddProducts(id: $id, productIds: $productIds) {
      collection { id handle }
      userErrors { field message }
    }
  }
`;

const COLLECTION_ADD_PRODUCTS_V2 = `
  mutation CollectionAddProductsV2($id: ID!, $productIds: [ID!]!) {
    collectionAddProductsV2(id: $id, productIds: $productIds) {
      job { id done }
      userErrors { field message }
    }
  }
`;

const JOB_STATUS = `query JobStatus($id: ID!) { job(id: $id) { id done } }`;

const EXISTING_PRODUCTS = `query { products(first: 250) { nodes { id handle } } }`;
const EXISTING_COLLECTIONS = `query { collections(first: 250) { nodes { id handle } } }`;

function validateSeed() {
  const problems = [];
  const handles = new Set();
  const skus = new Set();

  for (const product of products) {
    if (handles.has(product.handle)) problems.push(`Duplicate product handle: ${product.handle}`);
    handles.add(product.handle);

    for (const variant of product.variants || []) {
      if (variant.sku && skus.has(variant.sku)) problems.push(`Duplicate SKU: ${variant.sku}`);
      if (variant.sku) skus.add(variant.sku);

      const price = Number(variant.price ?? product.price);
      if (!Number.isFinite(price) || price <= 0) {
        problems.push(`${product.handle}: invalid price "${variant.price}"`);
      }
      if (!/^\d+\.\d{2}$/.test(String(variant.price ?? product.price))) {
        problems.push(`${product.handle}: price must look like "12.00" (got "${variant.price}")`);
      }
    }

    // Throws on option/variant mismatches.
    try {
      toProductSetInput(product);
    } catch (error) {
      problems.push(error.message);
    }
  }

  for (const collection of collections) {
    if (handles.size && !collection.products && !collection.rule) {
      problems.push(`Collection "${collection.handle}" has neither rule nor products`);
    }
    for (const handle of collection.products || []) {
      if (!handles.has(handle)) {
        problems.push(`Collection "${collection.handle}" references unknown product "${handle}"`);
      }
    }
  }

  return problems;
}

function printPlan() {
  const byCategory = new Map();
  for (const product of products) {
    const category =
      product.tags.find((tag) => tag.startsWith('category:'))?.split(':')[1] ?? 'uncategorized';
    byCategory.set(category, (byCategory.get(category) ?? 0) + 1);
  }

  console.log(`Products: ${products.length}`);
  for (const [category, count] of byCategory) {
    console.log(`  - ${category.padEnd(16)} ${count}`);
  }

  const variantCount = products.reduce((sum, p) => sum + (p.variants?.length || 1), 0);
  console.log(`Variants: ${variantCount}\n`);

  console.log(`Collections: ${collections.length}`);
  for (const collection of collections) {
    const type = collection.rule ? 'smart' : 'manual';
    const order = collection.sortOrder || 'MANUAL';
    const rule = collection.rule
      ? `${collection.rule.column} ${collection.rule.relation} ${collection.rule.condition}`
      : `${collection.products.length} products, explicit order`;
    console.log(`  - ${collection.title.padEnd(20)} ${type.padEnd(6)} sort:${order.padEnd(12)} ${rule}`);
  }

  console.log('\nProducts detail:');
  for (const product of products) {
    const price = product.variants?.[0]?.price ?? product.price;
    const category = product.tags.find((tag) => tag.startsWith('category:'))?.split(':')[1];
    console.log(
      `  - ${product.title.padEnd(42)} ${category.padEnd(15)} from $${price}  (${product.variants?.length || 1} variants)`
    );
  }

  const first = toProductSetInput(products[0]);
  console.log('\nSample productSet payload (first product):');
  console.log(JSON.stringify({ productSet: { input: first } }, null, 2).slice(0, 1500));
}

async function existingHandles(query, key) {
  const data = await gql(query);
  return new Map(data[key].nodes.map((node) => [node.handle, node.id]));
}

async function addProductsToCollection(collectionId, productIds) {
  try {
    const added = await gql(COLLECTION_ADD_PRODUCTS, { id: collectionId, productIds });
    const errors = added.collectionAddProducts.userErrors;
    if (!errors.length) return;
    throw new Error(errors.map((e) => e.message).join('; '));
  } catch (error) {
    // Fall back to the async V2 mutation (available in newer API versions).
    const queued = await gql(COLLECTION_ADD_PRODUCTS_V2, { id: collectionId, productIds });
    const errors = queued.collectionAddProductsV2.userErrors;
    if (errors.length) throw new Error(errors.map((e) => e.message).join('; '));

    const jobId = queued.collectionAddProductsV2.job?.id;
    if (!jobId) throw error;

    for (let attempt = 0; attempt < 30; attempt++) {
      const status = await gql(JOB_STATUS, { id: jobId });
      if (status.job?.done) return;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    throw new Error('Collection add job did not finish within 30s');
  }
}

async function createCollection(collection, productIds, { publish }) {
  const input = {
    title: collection.title,
    handle: collection.handle,
    sortOrder: collection.sortOrder || 'MANUAL',
  };
  if (collection.descriptionHtml) input.descriptionHtml = collection.descriptionHtml;
  if (collection.rule) {
    input.ruleSet = {
      appliedDisjunctively: false,
      rules: [collection.rule],
    };
  }

  const data = await gql(COLLECTION_CREATE, { input });
  const { collection: created, userErrors } = data.collectionCreate;
  if (userErrors.length) {
    throw new Error(
      `${collection.handle}: ${userErrors.map((e) => `${e.field?.join('.')} ${e.message}`).join('; ')}`
    );
  }

  if (collection.products?.length) {
    const ids = collection.products.map((handle) => productIds.get(handle)).filter(Boolean);
    const missing = collection.products.filter((handle) => !productIds.get(handle));
    if (missing.length) throw new Error(`Missing products for ${collection.handle}: ${missing.join(', ')}`);

    await addProductsToCollection(created.id, ids);
  }

  const notes = [];
  if (publish) {
    const channel = await publishToOnlineStore(created.id);
    if (channel) notes.push('published');
  }
  return { created, notes };
}

async function main() {
  loadEnv();

  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const noPublish = args.includes('--no-publish');
  const skipProducts = args.includes('--skip-products');
  const skipCollections = args.includes('--skip-collections');

  const problems = validateSeed();
  if (problems.length) {
    console.error('Seed data problems:');
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exit(1);
  }

  if (dryRun) {
    printPlan();
    console.log('\nDry run: nothing sent to Shopify.');
    return;
  }

  const publish = !noPublish;
  const location = await getPrimaryLocation();
  console.log(`Location: ${location.name}`);

  const productIds = await existingHandles(EXISTING_PRODUCTS, 'products');
  let createdProducts = 0;

  if (!skipProducts) {
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      process.stdout.write(`[product ${i + 1}/${products.length}] ${product.title} ... `);

      if (productIds.has(product.handle)) {
        console.log('exists, skipped');
        continue;
      }

      const { product: created, notes } = await createProduct(product, {
        location,
        publish: publish && product.publish !== false,
      });
      productIds.set(created.handle, created.id);
      createdProducts++;
      console.log(`OK${notes.length ? ` (${notes.join(', ')})` : ''}`);
    }
  }

  const collectionIds = await existingHandles(EXISTING_COLLECTIONS, 'collections');
  let createdCollections = 0;

  if (!skipCollections) {
    for (let i = 0; i < collections.length; i++) {
      const collection = collections[i];
      process.stdout.write(`[collection ${i + 1}/${collections.length}] ${collection.title} ... `);

      if (collectionIds.has(collection.handle)) {
        console.log('exists, skipped');
        continue;
      }

      const { notes } = await createCollection(collection, productIds, { publish });
      createdCollections++;
      console.log(`OK${notes.length ? ` (${notes.join(', ')})` : ''}`);
    }
  }

  console.log(`\nCreated: ${createdProducts} product(s), ${createdCollections} collection(s).`);
  console.log(`Admin: https://${process.env.SHOPIFY_STORE}/admin/products`);
}

main().catch((error) => {
  console.error(`\nError: ${error.message}`);
  process.exit(1);
});
