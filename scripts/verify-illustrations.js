const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const {pairs,data} = require('./build-illustrations');
const {model,comparison} = require('../assets/cup-visualizer');
const cube = require('../assets/volume-cube');
const dist = path.join(__dirname,'..','dist');
const read = file => fs.readFileSync(path.join(dist,file),'utf8');
const sitemap = read('sitemap.xml');
const base = 'https://breastcalculator.com';
let pages = 0, diagrams = 0, sizes = 0;
const files = new Set();
for (const match of sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const route = new URL(match[1].match(/<loc>(.*?)<\/loc>/)[1]).pathname;
  const html = read(route+'index.html');
  const images = [...html.matchAll(/<img\b[^>]*src="(?:https:\/\/[^/"\s]+)?(\/assets\/images\/editorial\/[^"]+\.svg)"[^>]*>/g)];
  if (/^\/bra-size-guide\/\d+[a-z]+\/$/.test(route)) {
    assert(html.includes(route.split('/')[2]+'-bra-size-chart.svg'),route);
    sizes++;
  }
  if (html.includes('data-export="')) assert(images.length,route+' missing public chart');
  if (!images.length) continue;
  assert(html.includes('max-image-preview:large'),route+' missing preview directive');
  const json = html.match(/<script[^>]*id="fit-images"[^>]*>(.*?)<\/script>/s);
  assert(json,route);
  const graph = JSON.parse(json[1])['@graph'];
  pages++;
  for (const [tag,src] of images) {
    const svg = read(src);
    assert(/alt="[^"]+"/.test(tag),route+src);
    for (const attr of ['width','height']) {
      const expected = svg.match(new RegExp(attr+'="[0-9]+"'))[0];
      assert(tag.includes(expected),route+' '+expected);
    }
    assert(svg.includes('viewBox=') && svg.includes('<title') && svg.includes('<desc'),src);
    assert(!/<(?:image|script|foreignObject)\b|NaN|Infinity/.test(svg),src);
    const url = new URL(tag.match(/src="([^"]+)"/)[1],base).href;
    assert(graph.some(item=>item['@type']==='ImageObject' && item.contentUrl===url),src);
    assert(match[1].includes(`<image:loc>${url}</image:loc>`),route+src);
    diagrams++;
    files.add(src);
  }
}
for (const key of Object.keys(pairs)) {
  const html = read(`bra-size-guide/compare/${key}/index.html`);
  assert(html.includes(key+'-size-chart.svg') && html.includes('data-cup-chart='),key);
  if (html.includes('data-ad-slot=')) {
    assert(html.indexOf('data-cup-chart=') < html.indexOf('data-ad-slot='),key);
  }
  assert(comparison(data(key)).includes('1 inch'));
}
for (const band of [28,34,36,44]) for (const cc of [50,400,3000]) {
  const {height,width,depth} = model(cc,band);
  assert(Math.abs(2*Math.PI*height*width*depth/3-cc)<1e-6);
}
assert.match(comparison(data('34dd-vs-36d')),/>0\.00 lb</);
assert.match(comparison(data('b-cup-vs-c-cup')),/>\+0\.21 lb</);
assert.match(cube(1000),/10\.00 cm per edge/);
assert.match(cube(400),/≈ 9\.8/);
for (const kind of ['volume','weight']) {
  const html=read(`tools/breast-${kind}-calculator/index.html`);
  assert(html.includes('insertVolumeCube') && html.includes('/assets/volume-cube.js'),kind);
}
assert(sizes>0 && files.size>=sizes+Object.keys(pairs).length);
console.log(`[illustrations] ${pages} pages, ${sizes} size guides, ${files.size} SVG files, ${diagrams} placements verified.`);
