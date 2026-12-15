// Run on fresh dist/ after optimization. Export and URL rewriting are independent.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const root = fs.realpathSync(path.resolve(__dirname, '..'));
const dist = path.join(root, 'dist');
const target = process.env.R2_EXPORT_DIR;
const origin = process.env.R2_PUBLIC_ORIGIN || '';
if (!target && !origin) process.exit(0);

// Only a DNS name, never credentials, paths, ports or arbitrary text in markup.
if (origin && !/^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}\/?$/i.test(origin)) {
  throw new Error('R2_PUBLIC_ORIGIN must be an HTTPS origin such as https://images.example.com');
}
const cdn = origin && new URL(origin).origin;

function outsideProject(dir) {
  const rel = path.relative(root, dir);
  return path.isAbsolute(rel) || rel === '..' || rel.startsWith('..' + path.sep);
}

function exportDirectory() {
  const dir = path.resolve(target);
  // Resolve existing ancestors first: a junction outside the repo can point back into it.
  let parent = dir;
  while (!fs.lstatSync(parent, { throwIfNoEntry: false })) {
    if (parent === path.dirname(parent)) throw new Error('Invalid R2_EXPORT_DIR');
    parent = path.dirname(parent);
  }
  const resolved = path.resolve(fs.realpathSync(parent), path.relative(parent, dir));
  if (!outsideProject(dir) || !outsideProject(resolved) || resolved === path.parse(resolved).root) {
    throw new Error('R2_EXPORT_DIR must be a separate directory outside the project');
  }
  fs.mkdirSync(resolved, { recursive: true });
  if (fs.readdirSync(resolved).length) throw new Error('R2_EXPORT_DIR must be empty');
  return resolved;
}

function* files(dir, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const key = prefix + entry.name;
    if (entry.isDirectory()) yield* files(path.join(dir, entry.name), key + '/');
    else if (entry.isFile()) yield key;
  }
}

if (!fs.lstatSync(dist).isDirectory()) throw new Error('Expected a local dist directory');
const built = [...files(dist)];
const images = new Set(built.filter(key => /^(?:assets\/)?images\/[\w./-]+\.(?:svg|png|jpe?g|webp|avif|gif)$/i.test(key)));
if (!images.size) throw new Error('No public images found in dist');
if (target) {
  const output = exportDirectory();
  for (const key of images) {
    const dest = path.join(output, key);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(dist, key), dest, fs.constants.COPYFILE_EXCL);
  }
  console.log(`[r2-images] Exported ${images.size} public images`);
}
if (!cdn) process.exit(0);

// The general _headers policy allows HTTPS images. The card's stricter CSP and
// canvas inputs remain same-origin. Match whole local URLs, not external suffixes.
const imageUrl = /(["'`>]|url\()(?:https:\/\/breastcalculator\.com)?\/((?:assets\/)?images\/[\w./-]+)(?=["'`?#<)\s])/g;
const versions = new Map();
let changed = 0;
function rewrite(key) {
  const file = path.join(dist, key);
  const source = fs.readFileSync(file, 'utf8');
  let result = source.replace(imageUrl, (match, delimiter, image) => {
    const profile = key === 'assets/fit-shapes.js' && image === 'assets/images/editorial/fit-';
    return images.has(image) || profile ? `${delimiter}${cdn}/${image}` : match;
  });
  if (key.endsWith('.html')) {
    result = result.replace(/(["'])\/([\w./-]+\.(?:js|css))(?:\?v=[\w-]+)?(?=["'])/g,
      (match, quote, asset) => versions.has(asset) ? `${quote}/${asset}?v=${versions.get(asset)}` : match);
  }
  if (source === result) return;
  fs.writeFileSync(file, result);
  changed++;
  if (/\.(js|css)$/.test(key)) versions.set(key, createHash('sha256').update(result).digest('hex').slice(0, 8));
}

// This pass follows cache-bust.js, so refresh versions of changed bundles first.
const publicFiles = built.filter(key => !key.startsWith('bra-size-card/') && !key.startsWith('assets/size-card.'));
for (const key of publicFiles) if (/\.(js|css)$/.test(key)) rewrite(key);
for (const key of publicFiles) if (/\.(html|xml|json)$/.test(key)) rewrite(key);
console.log(`[r2-images] Updated ${changed} files for ${cdn}`);
