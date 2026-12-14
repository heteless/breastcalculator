/* Regression checks for known copy errors and numerical inconsistencies.
   These checks cannot establish clinical validity. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '..', 'dist');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const api = require(path.join(root, 'assets/bra-calculator.js'));
const patterns = [
  /clinical-grade|clinical grade (?:accuracy|precision|calculator)|medically accurate|match confidence|cupMultiplier|spinal pressure reduction/i,
  /(?:±|&plusmn;|\\u00b1)\s*\d+\s*(?:%|band|cup)/i,
  /the band provides approximately 70% of the support/i
];
let pages = 0, schemas = 0, credits = 0, slots = 0;
for (const [,url] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const route = new URL(url).pathname;
  const html = read(route + 'index.html');
  assert(html.includes('href="/about/#accuracy"'),route);
  assert(!/adsbygoogle\.js|window\.adsbygoogle|analytics_storage['"]?\s*:\s*['"]granted/.test(html),route+' bypasses consent');
  const ads = [...html.matchAll(/<aside\b[^>]*data-ad-slot="(\d+)"[^>]*>/g)];
  assert(ads.length <= 3 && ads.length === new Set(ads.map(m=>m[1])).size,route+' duplicate ads');
  assert.equal(html.split('/assets/placements.js').length-1,ads.length ? 1 : 0,route);
  for (const [tag,unit] of ads) {
    assert(['3789259624','4196453734','7091114344'].includes(unit), route);
    assert(tag.includes('hidden') && tag.includes('aria-label="Advertisement"'),route);
    assert.equal(tag.includes('data-layout="article"'), unit==='3789259624',route);
    slots++;
  }
  if (ads.length && /<form\b/i.test(html)) {
    for (const m of html.matchAll(/<form\b[\s\S]*?<\/form>/gi)) assert(!m[0].includes('bc-placement'),route);
  }
  const credited = html.includes('id="editorial-review"');
  if (/^\/(?:article|wellness|specials|bra-size-guide)\/.+\/$/.test(route) && !['/specials/why-d-cup-support/','/bra-size-guide/compare/'].includes(route)) assert(credited,route);
  if (credited) {
    assert(html.includes('class="bc-review"') && html.includes('href="/about/#dr-cryptomeria"'),route);
    assert(!/not been medically reviewed/i.test(html),route);
    const schema = JSON.parse(html.match(/<script[^>]*id="editorial-review"[^>]*>(.*?)<\/script>/s)[1]);
    assert.equal(schema.reviewedBy.name, 'Dr Cryptomeria',route);
    assert.equal(schema.url,url,route);
    credits++;
  }
  for (const regex of patterns) assert(!regex.test(html),route+' contains '+html.match(regex)?.[0]);
  for (const [,json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    assert.doesNotThrow(()=>JSON.parse(json),route);
    schemas++;
  }
  pages++;
}
assert.match(read('about/index.html'), /id="accuracy"/);
assert.match(read('about/index.html'), /id="dr-cryptomeria"/);
assert.doesNotMatch(read('common.js'), /initRailAd|rail-ad-inner/);
console.log('[editorial] '+credits+' named reviews and '+slots+' manual placements verified.');
const weight = read('tools/breast-weight-calculator/index.html');
assert(!/POPULATION_COEFF|factor of 0\.92/.test(weight));
assert.match(weight, /0\.94 g\/cc/);
const grams = 2 * Math.PI * 7 ** 2 * 5 / 3 * 0.94;
const example = read('breast-volume/index.html');
assert(example.includes(Math.round(grams)+' g per breast'));
assert(example.includes(Math.round(grams*2)+' g'));
for (const [band,eu] of [[32,70],[34,75],[36,80]]) {
  const size = api.calculateBraSize(band,band+5);
  for (const result of [size, api.getSisterSizeConversion(band,'DD'),api.applyBrandAdjustment(size,'standard')]) {
    assert.equal(result.us,band+'DD');
    assert.equal(result.eu,eu+'E');
    assert.equal(result.fr,(eu+15)+'E');
    assert.equal(result.au,(band-22)+'DD');
    assert(!('fitScore' in result || 'adjustedVolumeMl' in result));
  }
}
assert(!/si\.rarity|userVol|\.fitScore/.test(read('assets/bra-calculator-main.js')));
console.log(`[claims] ${pages} pages, ${schemas} structured data blocks, and sizing regressions checked.`);
