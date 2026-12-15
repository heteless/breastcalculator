'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { CUP_SIZES, getSisterSizeConversion, getSisterSizes } = require('../assets/bra-calculator');
const scenarios = require('./comparison-data');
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
function page(route,title,heading,description,content) {
  const url = origin+route;
  const crumbs = [['/','Home'],[directory,'Bra size comparisons']];
  if (route!==directory) crumbs.push([route,heading]);
  const schema = {'@context':'https://schema.org','@graph':[
    {'@type':route===directory?'CollectionPage':'WebPage',url,name:title,description,breadcrumb:{'@id':url+'#trail'}},
    {'@type':'BreadcrumbList','@id':url+'#trail',itemListElement:crumbs.map(([href,name],i)=>({'@type':'ListItem',position:i+1,name,item:origin+href}))}
  ]};
  pages.set(route,`${prefix}<title>${title}</title>
    <meta name="description" content="${description}"><link rel="canonical" href="${url}">
    <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
    <meta property="og:type" content="website"><meta property="og:url" content="${url}">
    <meta property="og:image" content="${origin}/images/og-default.jpg"><meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>
    <script src="/common.js" defer></script>${placements}</head>${navbar}
    <main id="main-content" class="fit-reference"><article>
    <nav aria-label="Breadcrumb">${crumbs.slice(0,-1).map(([href,name])=>link(href,name)).join(' / ')}</nav>
    <h1>${heading}</h1>${content}
    <p class="fit-share"><button type="button" data-share-open aria-haspopup="dialog">Share with a friend</button></p>
    </article></main>${share}${footer}`);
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
  const related = pairs.filter(p=>p.route!==route && (p.a===a || p.a===b || p.b===a || p.b===b)).slice(0,4);
  const help = [['cups-bra-fit-problems','Check cup fit'],['bra-sister-sizes-explained','How sister sizing works'],['band-bra-fit-problems','Check band tension']][i];
  page(route,`${title}: ${['Which cup fits?','Are they sister sizes?','Does the cup change?'][i]}`,`${title} bra size`,`${title} in US sizing. ${topic}? Compare UK and EU labels and find out when to try ${other}.`,
    `<p>${answer}</p>${chart(a,b,other)}<p>These are chart matches, not garment measurements. Check the brand’s ${link('/article/us-vs-uk-bra-sizes/','cup sequence')} before ordering.</p>
    <h2>${topic}</h2><p>${note}</p><h2>When to try ${other}</h2><p>${alternative}</p>
    <p>Compare the same style, fabric and hook setting. ${link('/article/'+help[0]+'/',help[1])} before changing another variable.</p>
    ${ad}<h2>Compare another fit</h2><ul>${related.map(p=>`<li>${pairLink(p)}</li>`).join('')}</ul>
    <p>${link('/bra-size-calculator/','Calculate from your measurements')} or ${link('/tools/bra-comparison/','record a side-by-side try-on')}.</p>`);
}
page(directory,'Bra size comparisons by band and cup | Breast Calculator','Compare two bra sizes','Browse US bra size pairs by fit problem. Compare adjacent cups, sister sizes and the same cup letter across bands, with UK and EU labels.',
  `<p>Start with the part that fits. If the band stays level, change the cup. If the cups fit but the band pinches, check a sister size first.</p>
  <h2>How to read a size change</h2>${chart('34D','34DD','36C')}<p>From 34D, choosing 34DD adds cup room. Choosing 36C instead lengthens the band while keeping roughly the same capacity. A 36D changes both. These are US labels; check the ${link('/tools/bra-size-converter/','international converter')} for other systems.</p>
  ${groups.map((name,i)=>`<h2>${name}</h2><ul class="fit-index">${pairs.filter(p=>p.i===i).map(p=>`<li>${pairLink(p)}</li>`).join('')}</ul>${i===1?ad:''}`).join('')}
  <h2>Why does the letter change?</h2><p>In the ${link('/about/#accuracy','calculator chart')}, cup letters follow the difference between bust and band, not a fixed volume. Moving up one band and down one cup is a fitting shortcut, not a prediction of cup depth. Different seams, wires and stretch can change the outcome.</p>
  <h2>What if neither size works?</h2><p>When a cup gaps at the top and cuts in at the sides, moving up or down may trade one problem for another. ${link('/guide/bra-fit-by-shape/','Compare cup shapes')} or ${link('/how-to-measure-bra-size/','check tape position')} before ${link('/','calculating again')}.</p>`);

function integrate(html,rel) {
  const size = rel.match(/^bra-size-guide\/(\d+[a-z]+)\/index.html$/)?.[1].toUpperCase();
  const calculator = ['index.html','bra-size-calculator/index.html'].includes(rel);
  const browse = ['bra-size-guide/index.html','bra-size-guide/compare/index.html','article/bra-sister-sizes-explained/index.html','tools/sister-size-calculator/index.html'].includes(rel);
  const matrix = rel.startsWith(directory.slice(1));
  if (!size && !calculator && !browse && !matrix) return html;
  if (size || matrix) {
    html = html.replace('</head>','<link rel="stylesheet" href="/assets/site-engagement.css"><script defer src="/assets/site-engagement.js?v=3"></script></head>');
  }
  if (matrix) return html;
  const nearby = pairs.filter(p=>p.a===size || p.b===size);
  const links = nearby.map(pairLink);
  links.push(link(directory,'Browse all size pairs'));
  if (size && !nearby.length) links.unshift(link('/tools/sister-size-calculator/','Find sister sizes'), link('/tools/bra-size-converter/','Convert '+size));
  const example = calculator ? `<p>Starting from US 34D, change one thing at a time. These examples do not use your measurements.</p>
    <div class="table-wrap"><table><thead><tr><th scope="col">What you notice</th><th scope="col">Try next</th></tr></thead><tbody>
    <tr><td>Band fits, cups spill</td><td>${link(directory+'34d-vs-34dd/','34DD')}</td></tr>
    <tr><td>Band tight, cups fit</td><td>${link(directory+'34d-vs-36c/','36C')}</td></tr>
    <tr><td>Both feel tight</td><td>${link(directory+'34d-vs-36d/','36D')}</td></tr>
    </tbody></table></div>` : '';
  const block = `<section class="fit-next"><h2>${size?'Compare '+size+' with nearby sizes':'Which size should you try next?'}</h2>${example}<p>${links.join(' ')}</p>${size?'<button type="button" data-share-open aria-haspopup="dialog">Share this guide</button>':''}</section>`;
  if (size) return html.replace('</figure>','$&'+block).replace('</main>','$&'+share.replace('Share this comparison','Share this guide'));
  if (calculator) return html.replace('<div class="site-size-card-action">','<div class="fit-result" data-fit-result></div>$&')
    .replace('/assets/site-engagement.js?v=2','/assets/site-engagement.js?v=3').replace('<span>Share</span>','<span>Share tool</span>')
    .replace(/<section\b[^>]*home-journeys[^>]*>|<aside class="bc-placement"/,block+'$&');
  return html.replace('</main>', block+'$&');
}
module.exports = {pages,integrate};
