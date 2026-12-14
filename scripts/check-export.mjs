import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';

const paths = new Set();
const origin = 'https://philp.io';

function collectAssets(node) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(({ name, value }) => [name, value]));
  if (attrs.src) paths.add(attrs.src);
  if (attrs.property === 'og:image') paths.add(attrs.content);
  for (const candidate of (attrs.srcset ?? attrs.imagesrcset ?? '').split(',')) {
    const url = candidate.trim().split(/\s+/)[0];
    if (url.startsWith('/')) paths.add(url);
  }
  // The optimiser also references tiny placeholders in inline background styles.
  for (const match of (attrs.style ?? '').matchAll(/url\(["']?(\/[^)"']+)/g)) {
    paths.add(match[1]);
  }
  node.childNodes?.forEach(collectAssets);
}

for (const name of readdirSync('out', { recursive: true })) {
  if (name.endsWith('.html')) collectAssets(parse(readFileSync(join('out', name), 'utf8')));
}

const worker = readFileSync('out/sw.js', 'utf8');
const precache = [...worker.matchAll(/\burl:\s*"([^"]+)"/g)];
if (!precache.length) throw new Error('Could not find the Workbox precache manifest');
for (const [, url] of precache) paths.add(url);

const missing = [];
for (const path of paths) {
  const url = new URL(path, origin);
  if (url.origin !== origin) continue;
  const file = join('out', decodeURIComponent(url.pathname));
  if (!existsSync(file) && !existsSync(file + '.html')) missing.push(path);
}
if (missing.length) throw new Error(`Missing exported assets\n${missing.join('\n')}`);
console.log(`Checked exported assets including ${precache.length} precache entries.`);
