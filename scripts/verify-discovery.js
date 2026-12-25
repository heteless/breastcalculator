'use strict';

const fs = require('node:fs');
const path = require('node:path');
const dist = path.resolve(__dirname, '../dist');
const origin = 'https://breastcalculator.com';
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const issues = new Map();
function report(reason, detail) {
  if (!issues.has(reason)) issues.set(reason, new Set());
  issues.get(reason).add(detail);
}

const files = new Set();
function collect(dir) {
  for (const entry of fs.readdirSync(path.join(dist, dir), { withFileTypes: true })) {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) collect(file);
    else if (entry.isFile()) files.add(file);
  }
}
collect('');
const redirects = new Map();
for (const line of read('_redirects').split(/\r?\n/)) {
  const match = line.trim().match(/^(\/\S*)\s+(\S+)\s+3\d\d\b/);
  if (match && !redirects.has(match[1])) redirects.set(match[1], match[2]);
}
const pages = new Set();
for (const file of files) {
  if (!file.endsWith('/index.html')) continue;
  const route = file.slice(0, -'index.html'.length);
  if (redirects.has(route) || /^\/(404|bra-size-card|embed)\//.test(route)) continue;
  const headHtml = read(file.slice(1)).split(/<\/head\s*>/i, 1)[0];
  if (/<meta\b[^>]*name=["']?robots["']?[^>]*content=["'][^"']*\bnoindex\b/i.test(headHtml) ||
      /<meta\b[^>]*content=["'][^"']*\bnoindex\b[^"']*["'][^>]*name=["']?robots["']?/i.test(headHtml)) {
    continue;
  }
  pages.add(route);
}

// Only unprefixed loc elements describe pages; image:loc describes assets.
const sitemap = new Set();
const xml = read('sitemap.xml').replace(/<!--[\s\S]*?-->/g, '');
for (const [, block] of xml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/g)) {
  const entries = [...block.matchAll(/<loc>([^<]*)<\/loc>/g)];
  if (entries.length !== 1) report('Invalid sitemap entry', block.trim().slice(0, 100));
  for (const [, value] of entries) {
    const loc = value.trim();
    const route = loc.slice(origin.length);
    if (!loc.startsWith(origin + '/') || !pages.has(route)) report('Non-public or missing sitemap target', loc);
    else if (sitemap.has(route)) report('Duplicate sitemap URL', route);
    else sitemap.add(route);
  }
}
if (!pages.has('/')) report('Missing homepage', '/');

// Check the generic crawler group and explicit search-engine overrides.
const groups = [];
let group;
let advertised = false;
for (const line of read('robots.txt').split(/\r?\n/)) {
  const match = line.split('#')[0].trim().match(/^([\w-]+)\s*:\s*(.*)$/);
  if (!match) continue;
  const key = match[1].toLowerCase();
  const value = match[2];
  if (key === 'sitemap' && value === origin + '/sitemap.xml') advertised = true;
  if (key === 'user-agent') {
    if (!group || group.rules.length) groups.push(group = { agents: [], rules: [] });
    group.agents.push(value.toLowerCase());
  } else if (group && (key === 'allow' || key === 'disallow')) {
    const pattern = value.replace(/\$$/, '').replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    group.rules.push({ allow: key === 'allow', length: value.length,
      regex: new RegExp('^' + pattern + (value.endsWith('$') ? '$' : '')) });
  }
}
if (!advertised) report('Missing robots.txt sitemap declaration', '/sitemap.xml');
for (const bot of ['*', 'googlebot', 'bingbot', 'yandex']) {
  const rules = groups.filter(g => g.agents.includes(bot)).flatMap(g => g.rules)
    .filter(r => r.length).sort((a, b) => b.length - a.length || b.allow - a.allow);
  for (const route of pages) {
    if (rules.find(r => r.regex.test(route))?.allow === false) report(`Blocked by robots.txt (${bot})`, route);
  }
}

function attributes(tag) {
  const attrs = Object.create(null);
  for (const [, key, double, single, bare] of tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    attrs[key.toLowerCase()] = (double ?? single ?? bare).trim().replace(/&amp;/gi, '&');
  }
  return attrs;
}
function resolveLink(href, route) {
  const seen = new Set();
  let url = new URL(href, origin + route);
  while (url.origin === origin) {
    const target = decodeURI(url.pathname);
    if (seen.has(target)) throw new Error('redirect loop');
    seen.add(target);
    if (!redirects.has(target)) return target.replace(/\/index\.html$/, '/');
    url = new URL(redirects.get(target), url);
  }
}
const graph = new Map();
const metadata = new Map();
function check(route, key, values) {
  if (values.length !== 1 || !values[0]) report(`Missing, empty or multiple ${key}`, route);
  for (const value of values.filter(Boolean)) {
    const normalized = key + ': ' + value.replace(/\s+/g, ' ').toLowerCase();
    if (metadata.has(normalized)) report(`Duplicate ${key}`, `${metadata.get(normalized)} and ${route}`);
    else metadata.set(normalized, route);
  }
}
const card = '/bra-size-card/';
if (files.has(card + 'index.html')) {
  const head = read(card + 'index.html').split(/<\/head\s*>/i, 1)[0];
  const tags = [...head.matchAll(/<meta\b[^>]*>/gi)].map(m => attributes(m[0]));
  if (!tags.some(t => /^robots$/i.test(t.name) && /\b(noindex|none)\b/i.test(t.content))) {
    report('Private card missing noindex', card);
  }
}
for (const route of pages) {
  if (!sitemap.has(route)) report('Missing from sitemap', route);
  const html = read(route + 'index.html').replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const head = html.split(/<\/head\s*>/i, 1)[0];
  const tags = [...head.matchAll(/<(?:link|meta)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)].map(m => attributes(m[0]));
  const canonical = tags.filter(t => /\bcanonical\b/i.test(t.rel)).map(t => t.href);
  check(route, 'canonical', canonical);
  if (canonical.length && canonical[0] !== origin + route) report('Wrong canonical', `${route} -> ${canonical[0]}`);
  check(route, 'title', [...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map(m => m[1].trim()));
  check(route, 'description', tags.filter(t => /^description$/i.test(t.name)).map(t => t.content));
  const robots = tags.filter(t => /^(robots|googlebot|bingbot)$/i.test(t.name)).map(t => t.content).join(',');
  if (/\b(noindex|none)\b/i.test(robots)) report('Public page marked noindex', route);

  const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (headings.length !== 1 || !headings[0][1].replace(/<[^>]*>/g, '').trim()) {
    report('Missing, empty or multiple H1', route);
  }
  if (route==='/') {
    if (!html.includes('data-fit-result') || !html.includes('href="/bra-size-guide/compare/"')) report('Missing calculator recommendations',route);
  }
  if (/^\/bra-size-guide\/\d+[a-z]+\/$/.test(route) && (!html.includes('class="fit-next"') || !html.includes('data-share-dialog'))) report('Missing size guide actions',route);
  if (route.startsWith('/bra-size-pairs/')) {
    const og = key => tags.find(t => t.property === 'og:' + key)?.content;
    if (og('url') !== origin + route || !og('title') || !og('description') || !og('image')) report('Incomplete sharing metadata',route);
    if (!html.includes('data-share-open') || !html.includes('data-share-dialog')) report('Missing share controls',route);
    if (!html.includes('class="table-wrap"')) report('Missing comparison table',route);
  }
  for (const [,href,label] of html.matchAll(/<a[^>]+href="(\/bra-size-guide\/\d+[a-z]+\/)"[^>]*>\s*(\d+[A-Z]+) Guide/g)) {
    if (href !== '/bra-size-guide/'+label.toLowerCase()+'/') report('Wrong guide label',route+' '+label);
  }
  const contents = html.match(/<details class="reading-jumps">([\s\S]*?)<\/details>/)?.[1];
  if (contents) {
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    for (const [,id] of contents.matchAll(/href="#([^"]+)"/g)) {
      if (ids.filter(value=>value===id).length!==1) report('Missing or duplicate reading anchor',route+'#'+id);
    }
  }
  if (/^\/bra-size-guide\/\d+[a-z]+\/$/.test(route)) {
    const choices = html.match(/<ul class="fit-choices">([\s\S]*?)<\/ul>/)?.[1];
    if (!choices || /\b(?:26|46)[A-Z]+\b/.test(choices)) report('Invalid fit choices',route);
  }
  const shareImage = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  if (shareImage) {
    const image = path.join(dist, new URL(shareImage).pathname);
    if (!fs.existsSync(image)) report('Missing share image', shareImage);
    else {
      const bytes = fs.readFileSync(image);
      let offset = 2, size = null;
      while (offset + 9 < bytes.length && bytes[offset] === 0xFF) {
        const marker = bytes[offset + 1];
        if (marker >= 0xC0 && marker <= 0xC3) {
          size = [bytes.readUInt16BE(offset + 7), bytes.readUInt16BE(offset + 5)];
          break;
        }
        offset += 2 + bytes.readUInt16BE(offset + 2);
      }
      if (!size || size[0] !== 1200 || size[1] !== 630) report('Unexpected share image size', shareImage);
    }
  }
  const links = new Set();
  graph.set(route, links);
  for (const [tag] of html.matchAll(/<a\s(?:[^>"']|"[^"]*"|'[^']*')*>/gi)) {
    const { href, rel } = attributes(tag);
    if (!href || href.startsWith('#')) continue;
    let target;
    try { target = resolveLink(href, route); }
    catch { report('Invalid link or redirect loop', `${route} -> ${href}`); continue; }
    if (!target) continue;
    if (pages.has(target)) {
      if (!/\b(nofollow|none)\b/i.test(robots) && !/\bnofollow\b/i.test(rel)) links.add(target);
    } else if (/^\/404(?:\/|\.html$)/.test(target) || (!files.has(target) && !files.has(target + 'index.html'))) {
      report('Broken internal link', `${route} -> ${target}`);
    }
  }
}

// Set iteration visits newly added entries too, including links several hops deep.
const reachable = new Set(['/']);
for (const route of reachable) {
  for (const target of graph.get(route) || []) reachable.add(target);
}
for (const route of pages) {
  if (!reachable.has(route)) report('Unreachable from homepage', route);
  if (route.startsWith('/bra-size-pairs/') && route!=='/bra-size-pairs/') {
    if (!graph.get('/bra-size-pairs/')?.has(route)) report('Missing pair from directory',route);
    for (const size of route.split('/')[2].split('-vs-')) {
      if (!graph.get(`/bra-size-guide/${size}/`)?.has(route)) report('Missing pair from size guide',size+' -> '+route);
    }
  }
}
console.log(`Discovery: ${pages.size} public pages, ${sitemap.size} listed, ${reachable.size} reachable, ${[...pages].filter(p => p.includes('/compare/') || p.startsWith('/bra-size-pairs/')).length} comparison routes.`);
for (const [reason, details] of issues) {
  console.error(`${reason} (${details.size}):\n  ${[...details].join('\n  ')}`);
}
if (issues.size) process.exitCode = 1;
