#!/usr/bin/env node
/**
 * Export the seed catalog as a Shopify product CSV.
 *
 * Usage:
 *   node tools/scripts/shopify/export-csv.mjs --only=mainstay --out=mainstay-coffees.csv
 *   node tools/scripts/shopify/export-csv.mjs --out=catalog-all.csv
 *
 * Images: Shopify CSV only accepts public URLs in "Image Src". Entries with
 * `asset:` are resolved to the live theme CDN, so no manual hosting is needed.
 * The first image is the featured image; image 2 is what themes swap in on hover.
 */

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { products } from './seed-data.mjs';

const STORE = process.env.SHOPIFY_STORE || 'vytrix-surj0ei5.myshopify.com';

// Base URL for images, resolved to the VYTRIX store's Shopify Files CDN.
// Override with: SHOPIFY_IMAGE_BASE=<cdn>/files
const FILES_BASE =
  process.env.SHOPIFY_IMAGE_BASE || 'https://cdn.shopify.com/s/files/1/1005/8393/2208/files';
const ASSET_BASE = `${FILES_BASE}/`;

const HEADER = [
  'Handle',
  'Title',
  'Body (HTML)',
  'Vendor',
  'Type',
  'Tags',
  'Published',
  'Status',
  'Option1 Name',
  'Option1 Value',
  'Option2 Name',
  'Option2 Value',
  'Variant SKU',
  'Variant Grams',
  'Variant Inventory Tracker',
  'Variant Inventory Qty',
  'Variant Inventory Policy',
  'Variant Fulfillment Service',
  'Variant Price',
  'Variant Compare At Price',
  'Variant Requires Shipping',
  'Variant Taxable',
  'Image Src',
  'Image Position',
  'Image Alt Text',
  'SEO Title',
  'SEO Description',
];

const WEIGHT_BY_TYPE = {
  Protein: 907,
  Performance: 300,
  'Pre-workout': 400,
};

const escape = (value) => {
  const text = String(value ?? '');
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const toHtml = (product) => {
  if (product.descriptionHtml) return product.descriptionHtml;
  return `<p>${String(product.description ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])}</p>`;
};

const imageUrl = (image) => {
  if (typeof image === 'string') return image;
  if (image.asset) return `${ASSET_BASE}${image.asset}`;
  return image.src;
};

const gramsFor = (product, variant) => variant.grams ?? WEIGHT_BY_TYPE[product.productType] ?? 0;

function productRows(product) {
  const rows = [];
  const options = product.options?.length
    ? product.options
    : [{ name: 'Title', values: ['Default Title'] }];
  const variants = product.variants?.length
    ? product.variants
    : [{ sku: product.sku, price: product.price, quantity: product.quantity }];

  variants.forEach((variant, index) => {
    const first = index === 0;
    const optionValues = options.map((option) => variant.options?.[option.name] ?? 'Default Title');

    rows.push([
      product.handle,
      first ? product.title : '',
      first ? toHtml(product) : '',
      first ? product.vendor : '',
      first ? product.productType : '',
      first ? (product.tags || []).join(',') : '',
      first ? 'TRUE' : '',
      first ? (product.status || 'ACTIVE').toLowerCase() : '',
      optionValues[0] ? options[0].name : '',
      optionValues[0] ?? '',
      optionValues[1] ? options[1].name : '',
      optionValues[1] ?? '',
      variant.sku ?? '',
      gramsFor(product, variant),
      'shopify',
      variant.quantity ?? '',
      'deny',
      'manual',
      variant.price ?? product.price ?? '',
      variant.compareAtPrice ?? product.compareAtPrice ?? '',
      'TRUE',
      'TRUE',
      '',
      '',
      '',
      first ? `${product.title} | ${product.vendor}` : '',
      first ? String(product.description ?? '').slice(0, 160) : '',
    ]);
  });

  (product.images || []).forEach((image, index) => {
    rows.push([
      product.handle,
      '', '', '', '', '', '', '',
      '', '', '', '',
      '', '', '', '', '', '', '', '', '', '',
      imageUrl(image),
      index + 1,
      (typeof image === 'object' && image.alt) || product.title,
      '', '',
    ]);
  });

  return rows;
}

function toCsv(rows) {
  return [HEADER, ...rows].map((row) => row.map(escape).join(',')).join('\n') + '\n';
}

async function main() {
  const args = process.argv.slice(2);
  const only = args.find((a) => a.startsWith('--only='))?.split('=')[1];
  const out = args.find((a) => a.startsWith('--out='))?.split('=')[1] || 'products.csv';

  let selected = products;
  if (only) {
    if (only === 'mainstay') {
      selected = products.filter((p) => p.tags.includes('mainstay'));
    } else if (only === 'goods') {
      selected = products.filter((p) => p.tags.includes('collection:the-goods'));
    } else if (only === 'limited') {
      selected = products.filter((p) => p.tags.includes('collection:limited-releases'));
    } else if (only === 'instant') {
      selected = products.filter((p) => p.tags.includes('instant'));
    } else {
      const handles = only.split(',').map((h) => h.trim());
      selected = products.filter((p) => handles.includes(p.handle));
    }
  }

  if (!selected.length) throw new Error(`No products matched "${only}"`);

  const rows = selected.flatMap(productRows);
  for (const row of rows) {
    if (row.length !== HEADER.length) {
      throw new Error(`Column mismatch: expected ${HEADER.length}, got ${row.length}`);
    }
  }

  const target = path.resolve(process.cwd(), out);
  await writeFile(target, toCsv(rows), 'utf8');

  const imageCount = selected.reduce((sum, p) => sum + (p.images?.length || 0), 0);
  const variantCount = selected.reduce((sum, p) => sum + (p.variants?.length || 1), 0);
  console.log(`Wrote ${target}`);
  console.log(`  products: ${selected.length}`);
  console.log(`  variants: ${variantCount}`);
  console.log(`  images:   ${imageCount}`);
  console.log(`  rows:     ${rows.length}`);
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});
