#!/usr/bin/env node
/* Sync the local, consent-gated AdSense loader with existing manual placements. */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITEMAP = path.join(ROOT, 'sitemap.xml');
const HOST = 'breastcalculator.com';
const PUB_ID = 'ca-pub-7388117485013143';

// Skip non-canonical / partial HTML files that have no <head>
const SKIP_FILENAMES = new Set(['404.html', 'footer.html', 'header-wellness-popup.html']);

const ADSENSE_SNIPPET = '<script src="/assets/placements.js?v=20261214-2" data-client="' + PUB_ID + '" defer></script>';

function loadSitemapUrls() {
  if (!fs.existsSync(SITEMAP)) {
    throw new Error(`sitemap.xml not found at ${SITEMAP}`);
  }
  const xml = fs.readFileSync(SITEMAP, 'utf8');
  // Page URLs only. Ignore image:loc entries.
  const re = /<loc>([^<]+)<\/loc>/g;
  const out = [];
  let m;
  while ((m = re.exec(xml)) !== null) {
    try {
      const u = new URL(m[1].trim());
      if (u.hostname === HOST) out.push(u);
    } catch (_) {
      // skip invalid
    }
  }
  return out;
}

function urlToLocalPath(u) {
  // https://breastcalculator.com/article/foo/  ->  ./article/foo/index.html
  // https://breastcalculator.com/             ->  ./index.html
  let p = u.pathname;
  if (p === '/' || p === '') p = '/index.html';
  else if (p.endsWith('/')) p = p + 'index.html';
  else p = p + '/index.html';
  return path.join(ROOT, p);
}

function injectAdSense(html, upgrade = false) {
  const remove = /<script\b[^>]*(?:pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js|\/assets\/placements\.js)[^>]*><\/script>/g;
  const tags = html.match(remove) || [];
  const shouldLoad = html.includes('data-ad-slot="');
  if ((!shouldLoad && !tags.length) || (shouldLoad && tags.length === 1 &&
      (tags[0] === ADSENSE_SNIPPET || (!upgrade && tags[0].includes('/assets/placements.js'))))) {
    return {html,changed:false};
  }
  let next = html.replace(remove,'');
  if (shouldLoad) {
    if (!next.includes('consent-banner.js') || !next.includes('</head>')) return {html,error:'missing consent or head'};
    next = next.replace('</head>', ADSENSE_SNIPPET + '\n  </head>');
  }
  return {html:next,changed:next !== html};
}

function main() {
  const args = new Set(process.argv.slice(2));
  const checkOnly = args.has('--check') || args.has('--audit');
  const upgrade = args.has('--upgrade') || args.has('--force');

  const urls = loadSitemapUrls();
  console.log(`[AdSense] Sitemap: ${urls.length} public URLs`);

  let injected = 0;
  let alreadyOk = 0;
  let missing = 0;
  const errors = [];

  for (const u of urls) {
    const localPath = urlToLocalPath(u);
    if (SKIP_FILENAMES.has(path.basename(localPath))) {
      // Defensive: skip any 404 / partials even if sitemap somehow lists them
      continue;
    }
    if (!fs.existsSync(localPath)) {
      missing++;
      console.warn(`[AdSense] [missing source] ${u.pathname} -> ${path.relative(ROOT, localPath)}`);
      continue;
    }
    const original = fs.readFileSync(localPath, 'utf8');
    const { html, changed, error } = injectAdSense(original, upgrade);
    if (error) {
      errors.push(`${path.relative(ROOT, localPath)}: ${error}`);
      continue;
    }
    if (!changed) {
      alreadyOk++;
      continue;
    }
    if (checkOnly) {
      injected++;
      continue;
    }
    fs.writeFileSync(localPath, html, 'utf8');
    injected++;
  }

  console.log(`[AdSense] Coverage:`);
  console.log(`  injected:        ${injected}`);
  console.log(`  already present: ${alreadyOk}`);
  console.log(`  missing source:  ${missing}`);
  if (errors.length) {
    console.log(`[AdSense] Errors:`);
    errors.forEach(e => console.log(`  - ${e}`));
  }
  if (checkOnly) {
    console.log(checkOnly ? '[AdSense] --check mode: no files written' : '');
  } else {
    console.log(`[AdSense] Done. ${injected} file(s) written.`);
  }
}

main();
