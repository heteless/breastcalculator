'use strict';
const fs = require('node:fs');
const origin = 'https://breastcalculator.com';
const siteUrl = process.env.GSC_SITE_URL || 'sc-domain:breastcalculator.com';
const token = process.env.GOOGLE_ACCESS_TOKEN;
const sitemap = xml => new Set(Array.from(xml.matchAll(/<loc>(https:\/\/breastcalculator\.com\/[^<]*)<\/loc>/g), m=>m[1]));
async function inspect() {
  const live = await fetch(origin+'/sitemap.xml',{signal:AbortSignal.timeout(15000)});
  if (!live.ok) throw Error('Live sitemap HTTP '+live.status);
  const published = sitemap(await live.text());
  if (!published.size) throw Error('Empty live sitemap');
  const local = sitemap(fs.readFileSync('dist/sitemap.xml','utf8'));
  const missing = [...local].filter(url=>!published.has(url));
  console.log('Local:',local.size,'Live:',published.size,'Not in live sitemap:',missing.length);
  if (missing.length) console.log('Examples:',missing.slice(0,3));
  if (!token) {
    console.log('Index status unknown. Set GOOGLE_ACCESS_TOKEN for Search Console URL Inspection.');
    process.exitCode=2;
    return;
  }
  const selected = process.argv.slice(2);
  const paths = selected.length ? selected.map(route=>origin+route) : [...local].filter(url=>published.has(url));
  if (!paths.length || paths.some(url=>!local.has(url)||!published.has(url))) throw Error('Select only published canonical paths from the current build.');
  let passed=0;
  for (const inspectionUrl of paths) {
    const response = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',{
      method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},
      body:JSON.stringify({siteUrl,inspectionUrl,languageCode:'en-US'}),signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) throw Error('Search Console HTTP '+response.status+' at '+inspectionUrl);
    const {indexStatusResult:result} = (await response.json()).inspectionResult;
    const {verdict,coverageState,lastCrawlTime,googleCanonical}=result;
    if (verdict==='PASS' && googleCanonical===inspectionUrl) passed++;
    console.log(JSON.stringify({inspectionUrl,verdict,coverageState,lastCrawlTime,googleCanonical}));
  }
  console.log('Google PASS with matching canonical:',passed,'of',paths.length);
}
inspect().catch(error=>{console.error(error.message);process.exitCode=1;});
