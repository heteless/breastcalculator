'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { CUP_SIZES, getSisterSizeConversion, getSisterSizes } = require('../assets/bra-calculator');
const { comparison: renderCupComparison, cups: vizCups } = require('../assets/cup-visualizer');
const scenarios = require('./comparison-data');
const {image, metadata} = require('./build-illustrations');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const origin = 'https://breastcalculator.com';
const guide = '/bra-size-guide/';
const directory = '/bra-size-pairs/';
const hub = read('bra-size-guide/compare/index.html');
const home = read('index.html');
const prefix = hub.slice(0, hub.indexOf('<title>'));
const navbar = hub.slice(hub.indexOf('<body>'), hub.indexOf('<main'));
const footer = hub.slice(hub.indexOf('<footer'));
const share = home.match(/<dialog [^>]*data-share-dialog[\s\S]*?<\/dialog>/)[0]
  .replace('Share this calculator','Share this comparison')
  .replace('Only the page link is shared. Your measurements and results stay private.', 'The public link includes the size labels on this page, not your measurements.');
const ad = home.match(/<aside class="bc-placement"[^>]+>[\s\S]*?<\/aside>/)[0].replace('after-tools','after-topic');
const placements = home.match(/<script src="\/assets\/placements.js[^>]*><\/script>/)[0];
const groups = ['Same band, one cup up','Sister sizes: a longer band','Same cup letter, different bands'];
const pairs = [];
const pages = new Map();
const link = (href, label) => `<a href="${href}">${label}</a>`;
const key = (a,b) => [a,b].sort().join('-');
const existing = new Map();
for (const slug of fs.readdirSync(path.join(root,guide,'compare'))) {
  if (!/^\d+[a-z]+-vs-\d+[a-z]+$/.test(slug)) continue;
  const [a,b] = slug.toUpperCase().split('-VS-');
  existing.set(key(a,b), {a,b,route:`${guide}compare/${slug}/`});
}
const labels = size => getSisterSizeConversion(+size.slice(0,2),size.slice(2));
const guideLink = size => link(`${guide}${size.toLowerCase()}/`,size);
for (const [a, topic, ...notes] of scenarios) {
  const band = +a.slice(0,2), cup = a.slice(2), step = CUP_SIZES.indexOf(cup);
  const sister = getSisterSizes(band,cup).find(s => s.band === band+2).label;
  const options = [band+CUP_SIZES[step+1], sister, (band+2)+cup];
  options.forEach((b,i) => {
    const id = key(a,b);
    if (existing.get(id)?.i !== undefined) throw Error('Duplicate pair: '+id);
    if (!topic || !notes[i] || step < 0) throw Error('Missing comparison data: '+id);
    const route = existing.get(id)?.route || `${directory}${a.toLowerCase()}-vs-${b.toLowerCase()}/`;
    const pair = {a,b,i,topic,note:notes[i],route,other:options[[1,2,1][i]]};
    pairs.push(pair);
    existing.set(id,pair);
  });
}
for (const pair of existing.values()) {
  if (pair.i !== undefined) continue;
  const diff = CUP_SIZES.indexOf(pair.a.slice(2))-CUP_SIZES.indexOf(pair.b.slice(2));
  const bandChange = (+pair.b.slice(0,2)-Number(pair.a.slice(0,2)))/2;
  pair.i = bandChange === 0 ? 0 : diff === 0 ? 2 : diff === bandChange ? 1 : 3;
  pairs.push(pair);
}
groups.push('Both band and cup change');
const pairLink = p => link(p.route,`${p.a} vs ${p.b}`);
function ogSlugForRoute(route) {
  const clean = route.replace(/^\/+|\/+$/g, '').replace(/\//g, '-');
  return clean || 'home';
}
function page(route,title,heading,description,content) {
  const url = origin+route;
  const ogImg = `${origin}/images/og/${ogSlugForRoute(route)}.jpg`;
  const crumbs = [['/','Home'],[directory,'Bra size comparisons']];
  if (route!==directory) crumbs.push([route,heading]);
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':route===directory?'CollectionPage':'WebPage',url,name:title,description,breadcrumb:{'@id':url+'#trail'}},
    {'@type':'BreadcrumbList','@id':url+'#trail',itemListElement:crumbs.map(([href,name],i)=>({'@type':'ListItem',position:i+1,name,item:origin+href}))}
  ]};
  const pairEngagement = `<div class="site-engagement" data-site-engagement style="margin:2rem auto 1rem">
  <div class="site-engagement-row">
    <button type="button" data-heart aria-label="Add a site heart" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2 7.6 7.6 7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg><span data-heart-count>&mdash;</span></button>
    <button type="button" data-share-open aria-haspopup="dialog" aria-controls="site-share-sheet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2"/></svg><span>Share</span></button>
  </div>
  <span class="site-heart-note">Was this helpful?</span>
  <span class="site-heart-status" role="status" data-heart-status></span>
</div>`;
  pages.set(route,`${prefix}<title>${title}</title>
    <meta name="robots" content="index, follow, max-image-preview:large">
    <meta name="description" content="${description}"><link rel="canonical" href="${url}">
    <link rel="alternate" hreflang="en" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">
    <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
    <meta property="og:type" content="website"><meta property="og:url" content="${url}">
    <meta property="og:image" content="${ogImg}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ogImg}">
    <link rel="stylesheet" href="/assets/site-engagement.css">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>
    <script src="/common.js" defer></script><script src="/assets/site-engagement.js?v=3" defer></script>${placements}
    <template id="bc-pvuv"><script defer src="https://www.pvuv.ai/f.js" data-site="YajZWyJj" data-api="https://in.pvuv.ai"></script></template></head>${navbar}
    <main id="main-content" class="fit-reference"><article>
    <nav aria-label="Breadcrumb">${crumbs.slice(0,-1).map(([href,name])=>link(href,name)).join(' / ')}</nav>
    <h1>${heading}</h1>${content}
    ${pairEngagement}
    </article></main>${share}${footer}`);
}
require('./measurement-pages')({pages, prefix, navbar, footer, origin});

function bandDrawing(a, b) {
  const row = (size, y) => {
    const band = Number(size.slice(0,2));
    const bust = band + CUP_SIZES.indexOf(size.slice(2));
    return `<g transform="translate(0 ${y})">
      <text x="12" y="41" font-size="28" font-weight="bold">${size}</text>
      <rect x="121" width="${band*8}" height="24" fill="#8f4a53" rx="3"/>
      <rect x="121" y="32" width="${bust*8}" height="24" fill="#c49a73" rx="3"/>
      <text x="${131+band*8}" y="20">${band} in</text>
      <text x="${131+bust*8}" y="52">${bust} in</text>
    </g>`;
  };
  const reference = size => Number(size.slice(0,2)) + CUP_SIZES.indexOf(size.slice(2));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="228" viewBox="0 0 640 228" role="img" font-family="Arial, sans-serif" font-size="23" fill="#32241e">
      <title>${a} vs ${b} bra size chart in inches</title>
      <desc>US ${a} has a ${a.slice(0,2)} band and ${reference(a)}-inch reference bust. US ${b} has a ${b.slice(0,2)} band and ${reference(b)}-inch reference bust.</desc>
      <rect x="12" y="13" width="22" height="22" fill="#8f4a53" rx="3"/><text x="44" y="32">Band label</text>
      <rect x="250" y="13" width="22" height="22" fill="#c49a73" rx="3"/><text x="282" y="32">Reference bust</text>
      ${row(a,61)}${row(b,151)}
    </svg>`;
  const slug = (a+'-vs-'+b+'-band-and-bust').toLowerCase();
  return `<figure data-export="${a} vs ${b}" data-note="US chart references · Actual garment dimensions vary">
    ${image(slug,svg,true)}<figcaption>Top bar for each size shows the band label. Lower bar shows the chart bust in inches. Both start at zero.</figcaption>
  </figure>`;
}
function estimateCc(size) {
  const band = Number(size.slice(0,2));
  const cup = size.slice(2);
  const idx = Math.max(0, CUP_SIZES.indexOf(cup));
  const step = idx + (band - 32) / 2;
  const table = [130, 180, 240, 310, 390, 480, 590, 710, 850, 1000, 1180, 1380, 1600, 1850, 2100];
  const clamped = Math.max(0, Math.min(table.length - 1, Math.round(step)));
  return table[clamped];
}

function interactiveSliderBlock(a, b) {
  const bA = Number(a.slice(0,2)), cA = a.slice(2);
  const bB = Number(b.slice(0,2)), cB = b.slice(2);
  if (!vizCups.includes(cA) || !vizCups.includes(cB) || bA < 28 || bA > 44 || bB < 28 || bB > 44) return '';
  const ccA = estimateCc(a), ccB = estimateCc(b);
  const cfg = { cupLeft: cA, cupRight: cB, bandSize: bA, bandRight: bB, volumeCcLeft: ccA, volumeCcRight: ccB };
  const svg = renderCupComparison(cfg);
  const slug = (a + '-vs-' + b + '-visual-scale').toLowerCase();
  const attr = JSON.stringify(cfg).replace(/"/g, '&quot;');
  return `<section aria-label="Interactive 1:1 Cup Silhouette Slider" style="margin:1.25rem 0 1.5rem">
    <h2 style="margin-top:0">Interactive 1:1 Visual Scale: ${a} vs ${b}</h2>
    <div class="fit-compare" data-cup-chart="${attr}">
      <figure class="fit-plate">
        <div data-drawing>${image(slug, svg, true)}</div>
        <figcaption>Illustrative 1:1 side &amp; top silhouette comparison (${a} ~${ccA} cc vs ${b} ~${ccB} cc at 0.94 g/cc). Drag the Projection or Band slider below to test shallow vs. projected shapes live.</figcaption>
      </figure>
      <form hidden class="fit-controls" aria-label="Adjust example volumes and projection">
        <label><span data-left>${a}</span> (cc)<input name="left" type="number" inputmode="numeric" required min="50" max="3000" step="1" value="${ccA}"></label>
        <label><span data-right>${b}</span> (cc)<input name="right" type="number" inputmode="numeric" required min="50" max="3000" step="1" value="${ccB}"></label>
        <button type="reset">Reset</button>
        <output aria-live="polite"></output>
      </form>
    </div>
    <script src="/assets/cup-visualizer.js" defer></script>
  </section>`;
}

function chart(a,b,other) {
  const sizes = [a,b,other].map(labels);
  return `<div class="table-wrap"><table><caption>Label equivalents by sizing system</caption><thead><tr><th scope="col">System</th><th scope="col">First</th><th scope="col">Second</th><th scope="col">Also try</th></tr></thead><tbody>${['us','uk','eu'].map(k=>`<tr><th scope="row">${k.toUpperCase()}</th>${sizes.map(s=>`<td>${k==='us'?guideLink(s.us):s[k]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
for (const {a,b,i,topic,note,route,other} of pairs) {
  if (!route.startsWith(directory)) continue;
  const title = `${a} vs ${b}`;
  const band = a.slice(0,2), cup = a.slice(2);
  const answer = [
    `${b} is one US cup step above ${a} on the same ${band} band. Try it if the band stays level but the cup edge cuts in.`,
    `${a} and ${b} are sister sizes. ${b} has a longer band and roughly the same cup capacity, not necessarily the same wire shape.`,
    `${b} has a longer band and more cup room than ${a}. The ${cup} on both tags does not mean equal capacity.`
  ][i];
  const alternative = [
    `If the ${band} band feels tight even without pressure from the cups, ${other} changes the band while keeping capacity closer to ${a} than ${b} does.`,
    `If ${b} gives you the right band but there is still overflow, ${other} adds one cup step without lengthening that band again.`,
    `If only the band feels tight, compare ${other} with ${b}. Both use the ${b.slice(0,2)} band, but ${other} is the closer capacity match to ${a}.`
  ][i];
  const related = pairs.filter(p=>p.route!==route && p.a===a && p.i<3);
  const choices = ['Keep the band and add cup room','Loosen the band, keep similar cup room','Try more room in both'];
  const help = [['cups-bra-fit-problems','Check cup fit'],['bra-sister-sizes-explained','How sister sizing works'],['band-bra-fit-problems','Check band tension']][i];
  const bBand = b.slice(0,2), bCup = b.slice(2);
  const engineeringNote = [
    `From an apparel-construction standpoint, stepping from ${a} to ${b} keeps the underband length pattern fixed on ${band} inches while grading the cup arc outward by one inch of nominal bust circumference. Check that the center gore still tacks lightly against the sternum and that the underwire follows the outer root without pinching under the arm.`,
    `Even though ${a} and ${b} hold approximately comparable cup volume, grading the band up from ${band} to ${bBand} inches shifts strap placement slightly wider, lengthens the elastic wings, and often alters underwire width and depth ratio. If your shoulders are narrower or you need firmer everyday lift, test ${a} on the loosest hook with a brief extender before accepting ${b}.`,
    `Because US cup letters scale with band circumference rather than a fixed volume, ${b} carries both a longer ${bBand}-inch ribcage span and noticeably deeper cup capacity than ${a}. Notice whether your current ${a} shows band tension across the back hooks, top-edge spilling, or floating at the sternum before deciding whether to change one variable or both.`
  ][i];
  const tryOnChecklist = `<h2>Quick fitting-room checklist: ${a} vs ${b}</h2><ul><li><strong>Band level test:</strong> Fasten on the loosest hook, lift your arms, and confirm the back wing stays parallel rather than riding up.</li><li><strong>Cup perimeter check:</strong> Scoop tissue forward from under the arms and verify there is neither upper-edge spillover nor hollow air pockets along the seam.</li><li><strong>Shape vs. volume:</strong> If one cup cuts in at the top while the next size gaps, try a different cup cut (such as a seamed balconette or stretch-lace top) in your closer measurement band.</li></ul>`;
  page(route,`${title} Bra Size: ${['Which Cup Is Bigger? (1:1 Visual)','Sister Sizes Explained (1:1 Visual)','Band & Cup Difference (1:1 Visual)'][i]}`,`${title} Bra Size Comparison`,`${answer.split('. ')[0]} Compare ${a} vs ${b} with an interactive 1:1 silhouette slider, US/UK/EU equivalents, and see when to try ${other}.`,
    `<p>${answer}</p>${interactiveSliderBlock(a,b)}${bandDrawing(a,b)}${chart(a,b,other)}<p>These are chart matches, not garment measurements. Review our ${link('/about/#accuracy','sizing methodology &amp; limits')} or check the brand&rsquo;s ${link('/article/us-vs-uk-bra-sizes/','cup sequence')} before ordering.</p>
    <h2>${topic}</h2><p>${note}</p><p>${engineeringNote}</p><h2>When to try ${other}</h2><p>${alternative}</p>
    <p>Compare the same style, fabric and hook setting. ${link('/article/'+help[0]+'/',help[1])} before changing another variable.</p>
    ${tryOnChecklist}
    ${ad}<h2>What else could work instead of ${a}?</h2><ul class="fit-choices">${related.map(p=>`<li>${choices[p.i]}: ${pairLink(p)}</li>`).join('')}</ul>
    <p>${link('/','Calculate from your measurements')}, try our ${link('/a-bra-that-fits-calculator/','6-Measurement Bra Calculator')}, browse the ${link('/bra-size-chart-with-pictures/','Bra Size Chart With Pictures (28AA–44G)')}, or open ${link(`/tools/bra-size-visualizer/#a=${a}&b=${b}`,`1:1 ${a} vs ${b} Visualizer`)}.</p>`);
}
page(directory,'Bra size comparisons by band and cup | Breast Calculator','Compare two bra sizes','Browse US bra size pairs by fit problem. Compare adjacent cups, sister sizes and the same cup letter across bands, with UK and EU labels.',
  `<p>Start with the part that fits. If the band stays level, change the cup. If the cups fit but the band pinches, check a sister size first.</p>
  <h2>How to read a size change</h2>${chart('34D','34DD','36C')}<p>From 34D, choosing 34DD adds cup room. Choosing 36C instead lengthens the band while keeping roughly the same capacity. A 36D changes both. These are US labels; check the ${link('/tools/bra-size-converter/','international converter')} for other systems.</p>
  ${groups.map((name,i)=>`<h2>${name}</h2><ul class="fit-index">${pairs.filter(p=>p.i===i).map(p=>`<li>${pairLink(p)}</li>`).join('')}</ul>${i===1?ad:''}`).join('')}
  <h2>Why does the letter change?</h2><p>In the ${link('/about/#accuracy','calculator chart')}, cup letters follow the difference between bust and band, not a fixed volume. Moving up one band and down one cup is a fitting shortcut, not a prediction of cup depth. Different seams, wires and stretch can change the outcome.</p>
  <h2>What if neither size works?</h2><p>When a cup gaps at the top and cuts in at the sides, moving up or down may trade one problem for another. ${link('/guide/bra-fit-by-shape/','Compare cup shapes')} or ${link('/how-to-measure-bra-size/','check tape position')} before ${link('/','calculating again')}.</p>`);

function sizeChoices(size) {
  const band = Number(size.slice(0,2));
  const index = CUP_SIZES.indexOf(size.slice(2));
  const sisters = getSisterSizes(band,size.slice(2));
  const options = [
    ['Band fits, cups spill',band+CUP_SIZES[index+1]],
    ['Band fits, cups feel roomy',index ? band+CUP_SIZES[index-1] : null],
    ['Band feels tight, cups fit',sisters.find(s=>s.band===band+2)?.label],
    ['Band rides up, cups fit',sisters.find(s=>s.band===band-2)?.label]
  ];
  const used = new Set();
  const rows = [];
  for (const [issue,alternative] of options) {
    if (!alternative || +alternative.slice(0,2)<28 || +alternative.slice(0,2)>44) continue;
    const match = existing.get(key(size,alternative));
    const isIndexedCompare = Boolean(match && (match.route.startsWith('/bra-size-guide/compare/') || match.route.startsWith(directory)));
    const href = `${guide}${alternative.toLowerCase()}/`;
    if (!isIndexedCompare && !fs.existsSync(path.join(root,href,'index.html'))) {
      rows.push(`<li>${issue}: ${link('/tools/bra-size-converter/',`Convert US ${alternative} to UK and EU labels`)}</li>`);
      continue;
    }
    if (isIndexedCompare) used.add(match.route);
    rows.push(`<li>${issue}: ${isIndexedCompare ? link(match.route,`Compare ${size} with ${alternative}`) : link(href,`Check the ${alternative} fit guide`)}</li>`);
  }
  const more = pairs.filter(p=>(p.route.startsWith('/bra-size-guide/compare/') || p.route.startsWith(directory)) && !used.has(p.route) && (p.a===size || p.b===size));
  return `<p>Use US labels and compare the same style. If only one edge gaps, ${link('/guide/bra-fit-by-shape/','check the cup shape')} before changing sizes.</p><ul class="fit-choices">${rows.join('')}</ul>${more.length ? `<p>Other comparisons: ${more.map(pairLink).join(', ')}</p>` : ''}`;
}

function integrate(html,rel) {
  const size = rel.match(/^bra-size-guide\/(\d+[a-z]+)\/index.html$/)?.[1].toUpperCase();
  const calculator = rel === 'index.html';
  const browse = ['bra-size-guide/index.html','bra-size-guide/compare/index.html','article/bra-sister-sizes-explained/index.html','tools/sister-size-calculator/index.html'].includes(rel);
  const matrix = rel.startsWith(directory.slice(1));
  if (!size && !calculator && !browse && !matrix) return html;
  if (size || matrix) {
    html = html.replace('</head>','<link rel="stylesheet" href="/assets/site-engagement.css"><script defer src="/assets/site-engagement.js?v=3"></script></head>');
  }
  if (matrix) return html;
  const links = rel === 'bra-size-guide/compare/index.html'
    ? [link('/bra-size-pairs/','Browse All 60+ Interactive Size-Pair Comparisons'), link('/bra-size-chart-with-pictures/','Bra Size Chart With Pictures (72 Visual Cards)')]
    : [link('/bra-size-guide/compare/','Browse bra size comparisons')];
  const example = calculator ? `<p class="fit-next-kicker">Atelier Try-On Matrix &middot; Reference Example</p>
    <h2>Which size should you try next?</h2>
    <p class="fit-next-lead">Starting from a reference <strong>US 34D</strong>, adjust one fit variable at a time so you can feel exactly what changed.</p>
    <div class="fit-next-cards">
      <a class="fit-next-card" href="/bra-size-guide/34dd/">
        <span class="fit-next-symptom">Band stays level &middot; cups spill</span>
        <strong class="fit-next-size">34DD</strong>
        <span class="fit-next-why">Keep the 34&Prime; anchor &middot; add +1 cup depth</span>
        <span class="fit-next-go">See 34DD guide &rarr;</span>
      </a>
      <a class="fit-next-card" href="/bra-size-guide/36c/">
        <span class="fit-next-symptom">Band feels tight &middot; cups fit</span>
        <strong class="fit-next-size">36C</strong>
        <span class="fit-next-why">Sister size &middot; +2&Prime; band, similar cup vol</span>
        <span class="fit-next-go">See 36C guide &rarr;</span>
      </a>
      <a class="fit-next-card" href="/bra-size-guide/36d/">
        <span class="fit-next-symptom">Both band &amp; cups feel snug</span>
        <strong class="fit-next-size">36D</strong>
        <span class="fit-next-why">Step up +2&Prime; band &amp; +1 cup volume</span>
        <span class="fit-next-go">See 36D guide &rarr;</span>
      </a>
    </div>` : '';
  const block = calculator
    ? `<section class="fit-next fit-next--home">${example}<div class="fit-next-foot">${links.map(l => l.replace('<a ', '<a class="fit-next-pill" ')).join(' ')}</div></section>`
    : `<section class="fit-next"><p class="fit-next-kicker">Atelier Try-On Matrix</p><h2>${size?'Compare '+size+' with nearby sizes':'Which size should you try next?'}</h2>${size ? sizeChoices(size) : ''}<div class="fit-next-foot">${links.map(l => l.replace('<a ', '<a class="fit-next-pill" ')).join(' ')}</div>${size?'<button type="button" data-share-open aria-haspopup="dialog">Share this guide</button>':''}</section>`;
  if (size) return html.replace('</figure>','$&'+block).replace('</main>','$&'+share.replace('Share this comparison','Share this guide'));
  if (calculator) return html.replace('<div class="site-size-card-action">','<div class="fit-result" data-fit-result></div>$&')
    .replace('/assets/site-engagement.js?v=2','/assets/site-engagement.js?v=3').replace('<span>Share</span>','<span>Share tool</span>')
    .replace(/<section\b[^>]*home-journeys[^>]*>|<aside class="bc-placement"/,block+'$&');
  return html.replace('</main>', block+'$&');
}
for (const [route, html] of pages) pages.set(route, metadata(html,route));
module.exports = {pages,integrate};
