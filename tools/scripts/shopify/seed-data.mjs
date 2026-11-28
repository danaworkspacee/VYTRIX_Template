/**
 * Seed data for the VYTRIX Nutrition store: products.
 *
 * PRICING NOTE: prices tagged `price:estimated` below were not supplied in
 * the development brief or by the client and were estimated by the agent
 * for CSV scaffolding only. Confirm/replace before import — see AGENTS.md
 * section 4 (do not treat invented figures as verified catalog facts).
 *
 * IMAGE NOTE: each product below ships with 4 gallery photos cropped from
 * a single supplied composite shot (one flavor photographed per product).
 * These are default/featured images, not per-variant images — Shopify will
 * show the same gallery regardless of selected flavor/size unless
 * variant-specific images are added later.
 *
 * VYTRIX Chocolate Whey is NOT included here: no source photo was supplied
 * for it (assets/ has no matching composite). Add it once a photo exists.
 */

const money = (value) => value.toFixed(2);

// grams per size label, used for Variant Grams
const GRAMS_BY_SIZE = {
  '1 lb': 454,
  '2 lb': 907,
  '5 lb': 2268,
  '300 g': 300,
  '500 g': 500,
};

/** Multi-flavor, multi-size whey product (Option1: Flavor, Option2: Size). */
function whey({
  title,
  handle,
  sku,
  flavors,
  sizes,
  priceBySize, // { '2 lb': 39.99, '5 lb': 89.99 }
  images,
  description,
  tags = [],
  stockPerVariant = 15,
}) {
  const sizeCode = (s) => s.replace(/[^a-z0-9]+/gi, '').toUpperCase();
  const flavorCode = (f) => f.replace(/[^a-z0-9]+/gi, '').toUpperCase().slice(0, 4);
  const variants = [];
  for (const flavor of flavors) {
    for (const size of sizes) {
      variants.push({
        sku: `${sku}-${flavorCode(flavor)}-${sizeCode(size)}`,
        price: money(priceBySize[size]),
        options: { Flavor: flavor, Size: size },
        quantity: stockPerVariant,
        grams: GRAMS_BY_SIZE[size],
      });
    }
  }
  return {
    title,
    handle,
    vendor: 'VYTRIX Nutrition',
    productType: 'Protein',
    status: 'ACTIVE',
    publish: true,
    description,
    tags: [...tags, 'category:protein', 'price:estimated'],
    options: [
      { name: 'Flavor', values: flavors },
      { name: 'Size', values: sizes },
    ],
    variants,
    images,
  };
}

/** Single-option product (e.g. creatine sized only, pre-workout flavored only). */
function singleOption({
  title,
  handle,
  sku,
  productType,
  optionName,
  optionValues,
  priceByValue,
  gramsByValue,
  images,
  description,
  tags = [],
  stockPerVariant = 20,
  priceEstimated = false,
}) {
  const code = (v) => v.replace(/[^a-z0-9]+/gi, '').toUpperCase().slice(0, 6);
  const variants = optionValues.map((value) => ({
    sku: `${sku}-${code(value)}`,
    price: money(priceByValue[value]),
    options: { [optionName]: value },
    quantity: stockPerVariant,
    grams: gramsByValue?.[value],
  }));
  return {
    title,
    handle,
    vendor: 'VYTRIX Nutrition',
    productType,
    status: 'ACTIVE',
    publish: true,
    description,
    tags: [...tags, ...(priceEstimated ? ['price:estimated'] : [])],
    options: [{ name: optionName, values: optionValues }],
    variants,
    images,
  };
}

/** No-option, single-variant product. */
function single({ title, handle, sku, productType, price, grams, images, description, tags = [], stock = 25 }) {
  return {
    title,
    handle,
    vendor: 'VYTRIX Nutrition',
    productType,
    status: 'ACTIVE',
    publish: true,
    description,
    tags,
    variants: [{ sku, price: money(price), quantity: stock, grams }],
    images,
  };
}

const gallery = (handle) => [1, 2, 3, 4].map((i) => ({
  asset: `${handle}-${i}.webp`,
  alt: `${handle.replace(/-/g, ' ')} product photo ${i}`,
}));

const descFor = (category, flavorsText, sizesText) =>
  `${category} available in ${flavorsText} flavor${flavorsText.includes(',') ? 's' : ''}, ${sizesText}. ` +
  `TODO: ingredient panel, directions, allergen warnings, and marketing copy pending regulatory review.`;

export const products = [
  // ── Whey (Option1: Flavor, Option2: Size) ─────────────────────────────────
  whey({
    title: 'VYTRIX Whey Protein',
    handle: 'vytrix-whey-protein',
    sku: 'VWP',
    flavors: ['Chocolate', 'Vanilla', 'Strawberry'],
    sizes: ['2 lb', '5 lb'],
    priceBySize: { '2 lb': 39.99, '5 lb': 89.99 },
    images: gallery('vytrix-whey-protein'),
    description: descFor('Whey protein', 'Chocolate, Vanilla, Strawberry', '2 lb or 5 lb tub'),
    tags: ['bestseller'],
  }),
  whey({
    title: 'VYTRIX Gold Whey',
    handle: 'vytrix-gold-whey',
    sku: 'VGW',
    flavors: ['Double Chocolate', 'Vanilla Cream'],
    sizes: ['2 lb', '5 lb'],
    priceBySize: { '2 lb': 44.99, '5 lb': 99.99 },
    images: gallery('vytrix-gold-whey'),
    description: descFor('Whey protein', 'Double Chocolate, Vanilla Cream', '2 lb or 5 lb tub'),
  }),
  whey({
    title: 'VYTRIX Isolate Whey',
    handle: 'vytrix-isolate-whey',
    sku: 'VIW',
    flavors: ['Chocolate', 'Vanilla', 'Unflavored'],
    sizes: ['1 lb', '2 lb'],
    priceBySize: { '1 lb': 29.99, '2 lb': 54.99 },
    images: gallery('vytrix-isolate-whey'),
    description: descFor('Whey protein isolate', 'Chocolate, Vanilla, Unflavored', '1 lb or 2 lb tub'),
  }),
  whey({
    title: 'VYTRIX Premium Whey',
    handle: 'vytrix-premium-whey',
    sku: 'VPW',
    flavors: ['Cookies & Cream', 'Chocolate', 'Vanilla'],
    sizes: ['2 lb', '5 lb'],
    priceBySize: { '2 lb': 46.99, '5 lb': 104.99 },
    images: gallery('vytrix-premium-whey'),
    description: descFor('Premium whey protein', 'Cookies & Cream, Chocolate, Vanilla', '2 lb or 5 lb tub'),
  }),
  whey({
    title: 'VYTRIX Whey Blend',
    handle: 'vytrix-whey-blend',
    sku: 'VWB',
    flavors: ['Banana', 'Strawberry', 'Chocolate'],
    sizes: ['2 lb', '5 lb'],
    priceBySize: { '2 lb': 34.99, '5 lb': 74.99 },
    images: gallery('vytrix-whey-blend'),
    description: descFor('Whey protein blend', 'Banana, Strawberry, Chocolate', '2 lb or 5 lb tub'),
  }),
  whey({
    title: 'VYTRIX Vanilla Whey',
    handle: 'vytrix-vanilla-whey',
    sku: 'VVW',
    flavors: ['Vanilla', 'French Vanilla'],
    sizes: ['1 lb', '2 lb'],
    priceBySize: { '1 lb': 27.99, '2 lb': 49.99 },
    images: gallery('vytrix-vanilla-whey'),
    description: descFor('Whey protein', 'Vanilla, French Vanilla', '1 lb or 2 lb tub'),
  }),
  // NOTE: VYTRIX Chocolate Whey intentionally omitted — no source photo supplied.
  whey({
    title: 'VYTRIX Fruity Whey',
    handle: 'vytrix-fruity-whey',
    sku: 'VFW',
    flavors: ['Strawberry', 'Blueberry', 'Banana'],
    sizes: ['1 lb', '2 lb'],
    priceBySize: { '1 lb': 27.99, '2 lb': 49.99 },
    images: gallery('vytrix-fruity-whey'),
    description: descFor('Whey protein', 'Strawberry, Blueberry, Banana', '1 lb or 2 lb tub'),
  }),
  whey({
    title: 'VYTRIX Lean Whey',
    handle: 'vytrix-lean-whey',
    sku: 'VLW',
    flavors: ['Chocolate', 'Vanilla'],
    sizes: ['2 lb', '5 lb'],
    priceBySize: { '2 lb': 42.99, '5 lb': 94.99 },
    images: gallery('vytrix-lean-whey'),
    description: descFor('Lean whey protein', 'Chocolate, Vanilla', '2 lb or 5 lb tub'),
  }),
  whey({
    title: 'VYTRIX Whey Pro',
    handle: 'vytrix-whey-pro',
    sku: 'VWPR',
    flavors: ['Chocolate', 'Vanilla', 'Strawberry', 'Cookies & Cream'],
    sizes: ['2 lb', '5 lb'],
    priceBySize: { '2 lb': 41.99, '5 lb': 91.99 },
    images: gallery('vytrix-whey-pro'),
    description: descFor('Whey protein', 'Chocolate, Vanilla, Strawberry, Cookies & Cream', '2 lb or 5 lb tub'),
  }),

  // ── Creatine ───────────────────────────────────────────────────────────────
  single({
    title: 'VYTRIX Creatine',
    handle: 'vytrix-creatine',
    sku: 'VCR',
    productType: 'Performance',
    price: 24.99,
    grams: 300,
    images: gallery('vytrix-creatine'),
    description: 'Creatine Monohydrate, 300 g tub. TODO: directions, dosage, and warnings pending regulatory review.',
    tags: ['category:performance'],
  }),
  singleOption({
    title: 'VYTRIX Micronized Creatine',
    handle: 'vytrix-micronized-creatine',
    sku: 'VMC',
    productType: 'Performance',
    optionName: 'Size',
    optionValues: ['300 g', '500 g'],
    priceByValue: { '300 g': 29.99, '500 g': 47.99 },
    gramsByValue: GRAMS_BY_SIZE,
    images: gallery('vytrix-micronized-creatine'),
    description: 'Micronized Creatine Monohydrate, available in 300 g or 500 g. TODO: directions, dosage, and warnings pending regulatory review.',
    tags: ['category:performance'],
    priceEstimated: true, // only the 300 g price was supplied; 500 g estimated
  }),
  singleOption({
    title: 'VYTRIX Creatine Performance',
    handle: 'vytrix-creatine-performance',
    sku: 'VCP',
    productType: 'Performance',
    optionName: 'Size',
    optionValues: ['300 g', '500 g'],
    priceByValue: { '300 g': 34.99, '500 g': 54.99 },
    gramsByValue: GRAMS_BY_SIZE,
    images: gallery('vytrix-creatine-performance'),
    description: 'Creatine Monohydrate, available in 300 g or 500 g. TODO: directions, dosage, and warnings pending regulatory review.',
    tags: ['category:performance'],
    priceEstimated: true, // only the 300 g price was supplied; 500 g estimated
  }),

  // ── Pre-Workout ──────────────────────────────────────────────────────────
  singleOption({
    title: 'VYTRIX Pre-Workout',
    handle: 'vytrix-pre-workout',
    sku: 'VPRE',
    productType: 'Pre-workout',
    optionName: 'Flavor',
    optionValues: ['Blue Raspberry', 'Watermelon'],
    priceByValue: { 'Blue Raspberry': 34.99, Watermelon: 34.99 },
    images: gallery('vytrix-pre-workout'),
    description: 'Pre-workout, 30 servings per container. TODO: ingredient panel, directions, and warnings pending regulatory review.',
    tags: ['category:pre-workout'],
  }),
];
