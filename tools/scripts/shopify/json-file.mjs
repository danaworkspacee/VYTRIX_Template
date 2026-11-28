#!/usr/bin/env node
/**
 * Baca/tulis file JSON tema (Shopify mengizinkan komentar /* ... *\/ di awal
 * file dan koma di akhir object).
 *
 *   node tools/scripts/shopify/json-file.mjs read templates/index.json
 *   node tools/scripts/shopify/json-file.mjs write templates/page.about.json
 */

import { readFileSync, writeFileSync } from 'node:fs';

export function readJsonFile(path) {
  const raw = readFileSync(path, 'utf8');
  const headerMatch = raw.match(/^\s*(\/\*[\s\S]*?\*\/)\s*/);
  const header = headerMatch ? headerMatch[1] : '';
  const body = raw.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '').replace(/,(\s*[}\]])/g, '$1');
  return { data: JSON.parse(body), header };
}

export function writeJsonFile(path, data, header = '') {
  const body = JSON.stringify(data, null, 2) + '\n';
  writeFileSync(path, (header ? header + '\n' : '') + body);
}

if (process.argv[1] && process.argv[1].endsWith('json-file.mjs')) {
  const [cmd, file] = process.argv.slice(2);
  if (cmd === 'read') {
    const { data } = readJsonFile(file);
    console.log(JSON.stringify(data, null, 2));
  } else if (cmd === 'write') {
    const { data, header } = readJsonFile(file);
    writeJsonFile(file, data, header);
    console.log(`written: ${file}`);
  }
}
