#!/usr/bin/env node
/**
 * Generate placeholder product images untuk produk yang gambarnya belum ada.
 *
 *   node tools/scripts/shopify/generate-placeholders.mjs            # cek + generate yang kurang
 *   node tools/scripts/shopify/generate-placeholders.mjs --force    # generate ulang semua
 *
 * Placeholder dibuat dengan nama file sesuai konvensi:
 *   <nama-product>-1.webp  (gambar utama)
 *   <nama-product>-2.webp  (gambar hover)
 *
 * Setelah di-generate, file-nya bisa langsung di-upload ke Files toko
 * (Admin > Content > Files) memakai nama yang sama.
 */

import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { products } from './seed-data.mjs';

const FILES_BASE = process.env.SHOPIFY_IMAGE_BASE || 'https://cdn.shopify.com/s/files/1/1028/5085/5278/files';
const OUT_DIR = path.resolve(process.cwd(), process.env.OUT_DIR || 'assets');
const FORCE = process.argv.includes('--force');

/** Warna kemasan per produk (mengikuti warna bag Coffein). */
const PALETTE = {
  'santa-elisa-gesha': { body: '#1D5C40', label: '#F3EDE1', ink: '#1D5C40' },
  'colombia-el-faldon': { body: '#1F4E9C', label: '#F3EDE1', ink: '#1F4E9C' },
  'honduras-san-francisco': { body: '#D98098', label: '#F6EFE9', ink: '#B15C74' },
  'ethiopia-suke-quto': { body: '#D4A44C', label: '#F6EFE9', ink: '#9C7626' },
  brooklyn: { body: '#C7342B', label: '#F6EFE9', ink: '#A32A22' },
  jumpstart: { body: '#F0C419', label: '#2A4E9C', ink: '#2A4E9C' },
  manhattan: { body: '#8A9A5B', label: '#EADCF0', ink: '#6E7C45' },
  'colombia-el-ramo': { body: '#4FC3E8', label: '#F6EFE9', ink: '#1F7C99' },
};

const DEFAULTS = { body: '#1D5C40', label: '#F3EDE1', ink: '#1D5C40' };

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);
}

function wrap(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    if ((line + ' ' + word).trim().length > maxChars) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function placeholderSvg({ title, subtitle, notes, handle }) {
  const palette = PALETTE[handle] ? { ...DEFAULTS, ...PALETTE[handle] } : DEFAULTS;
  const titleLines = wrap(title.toUpperCase(), 14);
  const noteLines = wrap(notes || '', 26).slice(0, 3);

  const titleSvg = titleLines
    .map((line, i) => `<text x="500" y="${330 + i * 58}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="54" font-weight="bold" fill="${palette.ink}" letter-spacing="1">${escapeXml(line)}</text>`)
    .join('');

  const notesSvg = noteLines
    .map((line, i) => `<text x="500" y="${560 + i * 34}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="${palette.ink}" opacity="0.85">${escapeXml(line)}</text>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F7F2E9"/>
      <stop offset="1" stop-color="#ECE4D6"/>
    </linearGradient>
    <linearGradient id="bag" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.body}"/>
      <stop offset="1" stop-color="${palette.body}" stop-opacity="0.92"/>
    </linearGradient>
  </defs>

  <rect width="1000" height="1000" fill="url(#bg)"/>
  <ellipse cx="500" cy="880" rx="250" ry="26" fill="#000" opacity="0.08"/>

  <g>
    <path d="M205 170 h590 a14 14 0 0 1 14 14 v640 a34 34 0 0 1 -34 34 h-550 a34 34 0 0 1 -34 -34 v-640 a14 14 0 0 1 14 -14 z" fill="url(#bag)"/>
    <path d="M205 170 h590 v46 h-590 z" fill="#000" opacity="0.14"/>
    <rect x="245" y="250" width="510" height="470" rx="10" fill="${palette.label}"/>
    <rect x="245" y="250" width="510" height="470" rx="10" fill="none" stroke="#000" opacity="0.08"/>
    <text x="500" y="222" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="26" letter-spacing="6" fill="${palette.label}" opacity="0.9">${escapeXml((subtitle || 'SINGLE ORIGIN').toUpperCase())}</text>
    ${titleSvg}
    <line x1="330" y1="470" x2="670" y2="470" stroke="${palette.ink}" stroke-width="2" opacity="0.35"/>
    ${notesSvg}
    <text x="300" y="836" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="${palette.label}" opacity="0.9">12oz</text>
    <text x="700" y="836" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="24" fill="${palette.label}" opacity="0.9">340g</text>
  </g>
</svg>`;
}

async function existsInStore(fileName) {
  try {
    const res = await fetch(`${FILES_BASE}/${fileName}`, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const jobs = [];
  for (const product of products) {
    for (const image of product.images || []) {
      if (!image.asset) continue;
      jobs.push({ product, file: image.asset });
    }
  }

  const generated = [];
  for (const { product, file } of jobs) {
    const inStore = await existsInStore(file);
    const localPath = path.join(OUT_DIR, file);
    const localExists = await import('node:fs').then((fs) => fs.existsSync(localPath));

    if (inStore && !FORCE) continue;
    if (localExists && !FORCE) {
      console.log(`skip   ${file} (sudah ada lokal & di store)`);
      continue;
    }

    const svg = placeholderSvg({
      title: product.title,
      subtitle: product.productType,
      notes: product.description,
      handle: product.handle,
    });
    await sharp(Buffer.from(svg)).webp({ quality: 88 }).toFile(localPath);
    generated.push(file);
    console.log(`generate ${file} ${inStore ? '(tidak ada di store)' : '(belum ada di store)'}`);
  }

  console.log(`\n${generated.length} placeholder dibuat di assets/`);
  if (generated.length) {
    console.log('Upload ke Files toko dengan nama yang sama, lalu (re)import CSV.');
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exit(1);
});
