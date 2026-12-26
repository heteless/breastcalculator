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
const calculatorSharePages = new Set([
  '/',
  ...['breast-volume-calculator','breast-weight-calculator','breast-shape-calculator',
    'breast-ptosis-calculator','east-west-splayed-breast-calculator','bra-fit-checker','bra-comparison',
    'sister-size-calculator','bra-size-converter'].map(slug => '/tools/'+slug+'/')
]);
const ADSENSE_ENABLED = process.env.ENABLE_ADSENSE !== 'false';
// New shopping comparisons do not inherit review credits from the size guides.
const newComparisons = new Set(['32dd-vs-34d','32dd-vs-32ddd','32dd-vs-34dd','30ddd-vs-32dd']
  .map(slug => '/bra-size-guide/compare/' + slug + '/'));
for (const [,url] of read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const route = new URL(url).pathname;
  const html = read(route + 'index.html');
  if (calculatorSharePages.has(route)) {
    assert.equal([...html.matchAll(/\bdata-site-engagement\b/g)].length, 1, route+' share panel');
    assert.equal([...html.matchAll(/\bdata-share-dialog\b/g)].length, 1, route+' share dialog');
    assert(/src="\/assets\/site-engagement\.js(?:\?[^"]*)?"/.test(html),route+' share script');
  }
  assert(html.includes('href="/about/#accuracy"'),route);
  assert(!/window\.adsbygoogle|analytics_storage['"]?\s*:\s*['"]granted/.test(html),route+' bypasses consent');
  const adScriptCount = [...html.matchAll(/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g)].length;
  assert(adScriptCount <= (ADSENSE_ENABLED ? 1 : 0), route + ' unexpected adsbygoogle.js');
  const ads = [...html.matchAll(/<aside\b[^>]*data-ad-slot="(\d+)"[^>]*>/g)];
  const contentAds = ads.filter(([tag]) => !tag.includes('data-placement="side-rail"'));
  const railAds = ads.filter(([tag]) => tag.includes('data-placement="side-rail"'));
  const limitedPage = route === '/articles/' || route.startsWith('/tools/') ||
    route.startsWith('/wellness/') || route === '/bra-size-calculator/';
  assert(contentAds.length <= (ADSENSE_ENABLED ? (limitedPage ? 1 : 2) : 0) && contentAds.length === new Set(contentAds.map(m=>m[1])).size,route+' ad count');
  assert(railAds.length <= (ADSENSE_ENABLED ? 1 : 0), route + ' rail ad count');
  if (['/about/','/contact/','/privacy/','/terms/','/support/','/tools/embed-widget/','/wellness/breast-self-exam/','/wellness/swelling-after-surgery-bras/'].includes(route)) assert.equal(ads.length,0,route);
  assert.equal(html.split('/assets/placements.js').length-1,ads.length ? 1 : 0,route);
  for (const [tag,unit] of ads) {
    assert(['3789259624','4196453734','7091114344','2864677225'].includes(unit), route);
    assert(tag.includes('hidden') && tag.includes('aria-label="Advertisement"'),route);
    assert.equal(tag.includes('data-layout="article"'), unit==='3789259624',route);
    if (tag.includes('data-placement="side-rail"')) {
      assert(tag.includes('data-layout="rail"') && unit==='2864677225', route + ' rail layout');
    } else {
      assert(/data-placement="(?:after-tools|after-topic|mid-article|deep-read)"/.test(tag),route+' unnamed placement');
    }
    slots++;
  }
  if (ads.length) assert(/data-ad-mode="(?:off|production|preview)"/.test(html),route+' ad mode');
  if (ads.length && /<form\b/i.test(html)) {
    for (const m of html.matchAll(/<form\b[\s\S]*?<\/form>/gi)) assert(!m[0].includes('bc-placement'),route);
  }
  for (const m of html.matchAll(/<(figure|nav|details|table)\b[\s\S]*?<\/\1>/gi)) {
    assert(!m[0].includes('class="bc-placement"'),route+' ad inside '+m[1]);
  }
  const credited = html.includes('id="editorial-review"');
  if (route.startsWith('/bra-size-pairs/')) {
    assert(!credited && !html.includes('"reviewedBy"'),route);
    assert(html.includes('"BreadcrumbList"'),route);
    const pair = route.split('/')[2];
    if (pair) {
      const labels = pair.toUpperCase().split('-VS-');
      const data = [...html.matchAll(/<td>(.*?)<\/td>/g)].map(m=>m[1].replace(/<[^>]*>/g,''));
      assert.deepEqual(data.slice(0,2),labels,route);
      assert.equal(new Set(data.slice(0,3)).size,3,route);
      for (const [i,size] of data.slice(0,3).entries()) {
        const conversion = api.getSisterSizeConversion(+size.slice(0,2),size.slice(2));
        assert.equal(data[i+3],conversion.uk,route);
        assert.equal(data[i+6],conversion.eu,route);
      }
    }
  } else if (newComparisons.has(route)) {
    assert(!credited && !html.includes('"reviewedBy"'),route+' needs a separate review');
    for (const hub of ['bra-size-guide/compare/', 'bra-size-guide/32dd/']) {
      assert(read(hub + 'index.html').includes('href="'+route+'"'),hub+' missing '+route);
    }
    const labels = route.split('/')[3].split('-vs-');
    const svg = read('assets/images/editorial/'+route.split('/')[3]+'-inch-guide.svg');
    for (const label of labels) {
      const size = label.toUpperCase();
      const bust = Number(label.slice(0,2)) + api.CUP_SIZES.indexOf(size.slice(2));
      assert(svg.includes(size+' has a '+label.slice(0,2)+' band and '+bust+'-inch reference bust.'),route);
      assert(read('bra-size-guide/'+label+'/index.html').includes('href="'+route+'"'),route);
    }
  } else if (/^\/(?:article|wellness|specials|bra-size-guide)\/.+\/$/.test(route) && !['/specials/why-d-cup-support/','/bra-size-guide/compare/','/article/sister-size-band-shift-wire-width/'].includes(route)) assert(credited,route);
  if (credited) {
    assert(html.includes('class="bc-review"') && html.includes('href="/about/liushan-tao/"'), route);
    assert(!/not been medically reviewed/i.test(html),route);
    const schema = JSON.parse(html.match(/<script[^>]*id="editorial-review"[^>]*>(.*?)<\/script>/s)[1]);
    assert.equal(schema.reviewedBy.name, 'Liushan Tao', route);
    assert.equal(schema.reviewedBy['@id'], 'https://breastcalculator.com/about/liushan-tao/#person', route);
    assert.equal(schema.url,url,route);
    credits++;
  }
  assert(!/TODO_FILL_REAL_URL/i.test(html), route + ' leaked TODO_FILL_REAL_URL into production HTML');
  assert(!/dr-liushan-tao/i.test(html), route + ' leaked old dr-liushan-tao slug');
  assert(!/\bDr\.?\s+(?:Liushan|Cryptomeria)\b/i.test(html), route + ' leaked Dr. title');
  assert(!/honorificPrefix|honorificSuffix/.test(html), route + ' leaked honorific JSON-LD fields');
  for (const regex of patterns) assert(!regex.test(html),route+' contains '+html.match(regex)?.[0]);
  let faqPages = 0;
  for (const [,json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    const parsed = JSON.parse(json);
    if (parsed['@type'] === 'FAQPage') faqPages++;
    if (Array.isArray(parsed['@graph'])) {
      for (const node of parsed['@graph']) if (node['@type'] === 'FAQPage') faqPages++;
    }
    schemas++;
  }
  assert(faqPages <= 1, route + ' duplicate FAQPage schema (' + faqPages + ')');
  pages++;
}
assert.match(read('about/index.html'), /id="accuracy"/);
assert.match(read('assets/try-on.css'), /main:has\(#compare-bras\)\s+:is\(button/, 'print selector lost its descendant combinator');
for (const route of [...newComparisons,'/guide/half-cup-bra-sizes/','/tools/bra-comparison/']) {
  const page = read(route+'index.html');
  assert(read('sitemap.xml').includes('<loc>https://breastcalculator.com'+route+'</loc>'),route);
  assert(page.includes('rel="canonical" href="https://breastcalculator.com'+route+'"'),route);
  assert(page.match(/<h1\b/g)?.length === 1 && page.includes('id="fit-images"'),route);
  if (page.includes('data-ad-slot=')) assert(page.indexOf('data-ad-slot=') > page.indexOf('</figure>'),route);
}
assert.match(read('about/index.html'), /id="dr-cryptomeria"/);
assert.doesNotMatch(read('common.js'), /initRailAd|rail-ad-inner/);
console.log('[editorial] '+credits+' named reviews and '+slots+' manual placements verified.');
const weight = read('tools/breast-weight-calculator/index.html');
assert(!/POPULATION_COEFF|factor of 0\.92/.test(weight));
assert.match(weight, /0\.94 g\/cc/);
const grams = 2 * Math.PI * 7 ** 2 * 5 / 3 * 0.94;
assert(weight.includes(Math.round(grams)+' g'), 'weight calculator missing worked 482 g example');
assert(read('sitemap.xml').includes('<loc>https://breastcalculator.com/about/liushan-tao/</loc>'), 'missing author page in sitemap');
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
// The three try-on tools use the same cup order as the main calculator.
for (const [us,uk,eu] of [['DD','DD','E'],['DDD','E','F'],['G','F','G'],['H','FF','H'],['I','G','I'],['L','HH','L']]) {
  const size = api.getSisterSizeConversion(34,us);
  assert.equal(size.uk,'34'+uk);
  assert.equal(size.eu,'75'+eu);
}
assert.deepEqual(api.getSisterSizes(32,'DD').filter(s => Math.abs(s.band-32)<=2).map(s=>s.label),
  ['30DDD','32DD','34D']);
for (const slug of ['sister-size-calculator','bra-size-converter','bra-fit-checker']) {
  const route = '/tools/'+slug+'/';
  const page = read(route+'index.html');
  assert(read('tools/index.html').includes('href="'+route+'"'));
  assert(read('index.html').includes('href="'+route+'"'));
  assert(page.includes('href="https://breastcalculator.com'+route+'"'));
  assert(page.includes('/assets/fit-tools.js') && page.includes('data-fit-tool='));
  assert(!page.includes('id="editorial-review"'),route+' needs its own review before attribution');
  if (ADSENSE_ENABLED) assert(page.indexOf('data-ad-slot=') > page.indexOf('</fieldset>'));
}
assert(!/TODO_FILL_REAL_URL/i.test(read('assets/pain-point-cards.js')), 'pain-point-cards.js leaked TODO_FILL_REAL_URL');
assert(!/\b(boob|boobs|quad-?boob|tits|titty|jugs|melons|knocker|knockers)\b/i.test(read('assets/pain-point-cards.js')), 'pain-point-cards.js contains prohibited slang');
console.log(`[claims] ${pages} pages, ${schemas} structured data blocks, and sizing regressions checked.`);
