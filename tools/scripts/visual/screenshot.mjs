#!/usr/bin/env node
/**
 * Screenshot the theme's key pages at a few viewport sizes.
 *
 * Requires `shopify theme dev` running locally (default http://127.0.0.1:9292).
 * Override with THEME_PREVIEW_URL=http://127.0.0.1:9292
 *
 * Usage:
 *   node scripts/visual/screenshot.mjs             # writes to screenshots/current/
 *   node scripts/visual/screenshot.mjs --baseline   # writes to screenshots/baseline/
 */

import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../../');
const BASE_URL = process.env.THEME_PREVIEW_URL || 'http://127.0.0.1:9292';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

async function main() {
  const isBaseline = process.argv.includes('--baseline');
  const outDir = path.join(ROOT, 'screenshots', isBaseline ? 'baseline' : 'current');
  await mkdir(outDir, { recursive: true });

  const pages = JSON.parse(await readFile(path.join(__dirname, 'pages.json'), 'utf8'));

  const browser = await chromium.launch();
  const context = await browser.newContext();

  const storefrontPassword = process.env.STOREFRONT_PASSWORD;
  if (storefrontPassword) {
    const loginPage = await context.newPage();
    await loginPage.goto(`${BASE_URL}/password`, { waitUntil: 'networkidle', timeout: 30000 });
    await loginPage.fill('input[name="password"]', storefrontPassword);
    await loginPage.click('button[type="submit"]');
    await loginPage.waitForLoadState('networkidle');
    await loginPage.close();
  }

  try {
    for (const { name, path: pagePath } of pages) {
      for (const viewport of VIEWPORTS) {
        const page = await context.newPage();
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        const url = `${BASE_URL}${pagePath}`;
        try {
          await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
          await page.waitForTimeout(150); // let fonts/images settle
          const file = path.join(outDir, `${name}-${viewport.name}.png`);
          await page.screenshot({ path: file, fullPage: true });
          console.log(`Saved ${path.relative(ROOT, file)}`);
        } catch (error) {
          console.error(`Failed ${url}: ${error.message}`);
          process.exitCode = 1;
        } finally {
          await page.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
}

main();
