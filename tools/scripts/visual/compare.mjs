#!/usr/bin/env node
/**
 * Compare screenshots/current/*.png against screenshots/baseline/*.png with
 * pixelmatch. Writes a diff image per mismatch to screenshots/diff/ and
 * exits non-zero if any pair exceeds the mismatch threshold.
 *
 * Usage:
 *   node scripts/visual/compare.mjs
 *   node scripts/visual/compare.mjs --threshold=0.1   # % of pixels allowed to differ
 */

import { readdir, mkdir } from 'node:fs/promises';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../');
const BASELINE_DIR = path.join(ROOT, 'screenshots', 'baseline');
const CURRENT_DIR = path.join(ROOT, 'screenshots', 'current');
const DIFF_DIR = path.join(ROOT, 'screenshots', 'diff');

function loadPng(file) {
  return PNG.sync.read(readFileSync(file));
}

async function main() {
  const thresholdArg = process.argv.find((a) => a.startsWith('--threshold='));
  const maxMismatchPct = thresholdArg ? Number(thresholdArg.split('=')[1]) : 0.1;

  await mkdir(DIFF_DIR, { recursive: true });

  const currentFiles = (await readdir(CURRENT_DIR)).filter((f) => f.endsWith('.png'));
  if (!currentFiles.length) {
    console.error('No screenshots in screenshots/current/. Run `npm run ui:screenshot` first.');
    process.exit(1);
  }

  let failed = false;
  const results = [];

  for (const file of currentFiles) {
    const baselinePath = path.join(BASELINE_DIR, file);
    const currentPath = path.join(CURRENT_DIR, file);

    let baseline;
    try {
      baseline = loadPng(baselinePath);
    } catch {
      console.warn(`No baseline for ${file} yet. Run \`npm run ui:baseline\` once the UI looks right.`);
      continue;
    }

    const current = loadPng(currentPath);

    if (baseline.width !== current.width || baseline.height !== current.height) {
      console.error(`${file}: size mismatch (baseline ${baseline.width}x${baseline.height} vs current ${current.width}x${current.height})`);
      failed = true;
      results.push({ file, mismatchPct: 100 });
      continue;
    }

    const { width, height } = baseline;
    const diff = new PNG({ width, height });
    const mismatchedPixels = pixelmatch(baseline.data, current.data, diff.data, width, height, {
      threshold: 0.1,
    });
    const mismatchPct = (mismatchedPixels / (width * height)) * 100;
    results.push({ file, mismatchPct });

    if (mismatchPct > maxMismatchPct) {
      failed = true;
      writeFileSync(path.join(DIFF_DIR, file), PNG.sync.write(diff));
    }
  }

  console.log('\nVisual diff results:');
  for (const { file, mismatchPct } of results) {
    const marker = mismatchPct > maxMismatchPct ? 'FAIL' : 'ok';
    console.log(`  [${marker}] ${file}: ${mismatchPct.toFixed(3)}% different`);
  }

  if (failed) {
    console.error(`\nSome screenshots differ by more than ${maxMismatchPct}%. See tools/screenshots/diff/.`);
    process.exit(1);
  }

  console.log('\nAll screenshots match within threshold.');
}

main();
