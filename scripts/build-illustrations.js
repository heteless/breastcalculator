const fs = require('fs');
const path = require('path');
const {comparison, cups} = require('../assets/cup-visualizer');
const cube = require('../assets/volume-cube');
const drawings = require('./fit-drawings');
const root = path.resolve(__dirname,'..');
const base = 'https://breastcalculator.com';
const prefix = '/assets/images/editorial/';
const guide = '/bra-size-guide/compare/';

// Starting examples, not a conversion table. Matching volumes isolate cut
// and band changes in the four sister-size pairs.
const pairs = {
  'b-cup-vs-c-cup': ['34B','34C',300,400],
  'c-cup-vs-d-cup': ['34C','34D',400,500],
  'd-cup-vs-dd-cup': ['34D','34DD',500,600],
  'dd-cup-vs-ddd-cup': ['34DD','34DDD',600,700],
  '32d-vs-34c': ['32D','34C',400,400],
  '34b-vs-36c': ['34B','36C',300,450],
  '34dd-vs-36d': ['34DD','36D',600,600],
  '36b-vs-34c': ['36B','34C',400,400],
  '38c-vs-40b': ['38C','40B',500,500]
};
function data(key) {
  const [left,right,volumeCcLeft,volumeCcRight] = pairs[key];
  return {cupLeft:left.slice(2),cupRight:right.slice(2),bandSize:parseInt(left),bandRight:parseInt(right),volumeCcLeft,volumeCcRight};
}
const encode = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const write = (file, body) => {
  if (!fs.existsSync(file) || fs.readFileSync(file,'utf8') !== body) fs.writeFileSync(file,body);
};
function image(name,svg,eager) {
  const src = prefix + name + '.svg';
  write(path.join(root,src),svg+'\n');
  const dimensions = svg.match(/width="\d+" height="\d+"/)[0];
  const alt = svg.match(/<desc[^>]*>([^<]+)/)[1];
  return `<img src="${src}" ${dimensions} alt="${alt}" loading="${eager?'eager':'lazy'}" decoding="async">`;
}
function comparisonFigure(key, hub) {
  const [a,b,left,right] = pairs[key];
  const props = data(key);
  const input = (name,size,value) => `<label><span data-${name}>${size}</span> (cc)
    <input name="${name}" type="number" inputmode="numeric" required min="50" max="3000" step="1" value="${value}"></label>`;
  const options = hub ? `<label class="fit-pair">Compare sizes
    <select name="pair">${Object.entries(pairs).map(([slug,[a,b]])=>`<option data-href="${guide}${slug}/" value="${encode(JSON.stringify(data(slug)))}">${a} vs ${b}</option>`).join('')}</select></label>` : '';
  return `<div class="fit-compare" data-cup-chart="${encode(JSON.stringify(props))}">
    <figure class="fit-plate">
      <div data-drawing>${image(key+'-size-chart',comparison(props),true)}</div>
      <figcaption>Example volumes only. The lower view shows each cup resting on its opening. A wider cut can hold the same volume with less depth.</figcaption>
    </figure>
    <form hidden class="fit-controls" aria-label="Adjust example volumes">
      ${options}${input('left',a,left)}${input('right',b,right)}<button type="reset">Reset</button>
      <output aria-live="polite"></output>
    </form>
    <p class="fit-note">Differences are right minus left. Weight assumes 0.94 g/cc. <a href="/articles/32d-vs-34c-sister-sizes/">How sister sizes compare</a> · <a href="/article/breast-volume-guide/">Why cup letters can’t predict cc</a></p>
    ${hub?`<a hidden data-guide href="${guide}${key}/">Read the selected comparison</a>`:`<a href="${guide}">Compare other sizes</a>`}
  </div>
  <script src="/assets/cup-visualizer.js" defer></script>`;
}
function render(kind,slug) {
  const figure = (name,svg,caption,eager=false) =>
    `<figure class="fit-plate">${image(name,svg,eager)}<figcaption>${caption}</figcaption></figure>`;
  switch (kind) {
    case 'comparison': return comparisonFigure(slug,false);
    case 'visualizer': return comparisonFigure('b-cup-vs-c-cup',true);
    case 'size': {
      const band = parseInt(slug), cup = slug.slice(2).toUpperCase();
      if (cups.indexOf(cup)<0 || cup==='H') throw Error('Unknown size '+slug);
      return figure(slug+'-bra-size-chart',drawings.sizeGuide(band,cup),
        `US sizing example. Check tape positions with the <a href="/bra-size-calculator/">bra size calculator</a>, <a href="${guide}">compare cup sizes</a>, or <a href="/guide/bra-fit-by-shape/">compare bra features by shape</a>.`,true);
    }
    case 'measure': return figure('six-bra-measurements',drawings.measuring(),
      `For our two-input calculator, use <strong>2 (snug underbust)</strong> and <strong>4 (standing bust)</strong>. The other four checks are optional. Keep the tape level around your torso without compressing the bust.`);
    case 'steps': return figure('us-cup-size-chart',drawings.steps(),
      `Read down each column. On a 34 band, a 36-inch bust gives 34B and a 37-inch bust gives 34C. <a href="${guide}b-cup-vs-c-cup/">See 34B and 34C side by side</a>.`,slug==='breast-size-chart');
    case 'construction': return figure('wireless-vs-wired-bra',drawings.construction(),
      'Look just below the cup. The wireless example has a wide, flexible underband. The wired bra has a curved channel sewn along the cup edge.',slug==='wireless-vs-wired-bra');
    case 'pocket': return figure('pocketed-bra-lining',drawings.pocket(),
      'Inside view of a side-opening pocket. Follow the stitched lining around the cup to find the opening near the strap.');
    case 'closures': return figure('front-clasp-vs-back-hooks',drawings.closures(),
      'These examples show a single center clasp and a back band with three fastening positions. Closure designs vary by style.');
    case 'dimensions': return figure('base-radius-and-projection',drawings.dimensions(),
      'R is half the base width. H is the distance perpendicular to the base. Use the same unit for both lengths.');
    case 'cube': return figure('400-cc-volume-cube',cube(400),
      'A 400 mL example, independent of bra size. The reference ball is a sphere 42.67 mm across. <a href="/bra-size-guide/compare/">Compare two volumes</a>.');
    default: throw Error('Unknown drawing '+kind);
  }
}

function metadata(html,url) {
  const sources = new Set(Array.from(html.matchAll(/<img\b[^>]*\ssrc="(\/assets\/images\/editorial\/[\w.-]+\.svg)"/g), m=>m[1]));
  if (!sources.size) return html;
  const graph = Array.from(sources,src=>{
    const svg = fs.readFileSync(path.join(root,src),'utf8');
    const get = tag => svg.match(new RegExp(`<${tag}[^>]*>([^<]+)`))[1].replaceAll('&amp;', '&');
    return {'@type':'ImageObject','@id':base+src,contentUrl:base+src,encodingFormat:'image/svg+xml',
      name:get('title'),description:get('desc'),isPartOf:{'@id':base+url}};
  });
  const json = JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  const tag = `<script type="application/ld+json" id="fit-images">${json}</script>`;
  const old = /<script type="application\/ld\+json" id="fit-images">[\s\S]*?<\/script>/;
  return old.test(html) ? html.replace(old,tag) : html.replace('</head>',tag+'\n  </head>');
}

function buildPage(url) {
  const file = path.join(root,url,'index.html');
  if (!fs.existsSync(file)) return;
  let html = fs.readFileSync(file,'utf8');
  const slug = url.split('/').at(-2);
  html = html.replace(/<!-- drawing:([\w-]+) -->[\s\S]*?<!-- \/drawing -->/g,
    (_,kind)=>`<!-- drawing:${kind} -->\n${render(kind,slug)}\n<!-- /drawing -->`);
  write(file,metadata(html,url));
}
function walk(dir='/') {
  buildPage(dir);
  for (const entry of fs.readdirSync(path.join(root,dir),{withFileTypes:true})) {
    if (!entry.isDirectory() || !/^[a-z0-9-]+$/.test(entry.name) ||
        ['dist','dist-dryrun','assets','images','scripts','screenshots','reports'].includes(entry.name)) continue;
    walk(dir+entry.name+'/');
  }
}
if (require.main===module) {
  require('./fit-shapes').build();
  walk();
}
module.exports = {pairs, data, image, metadata};
