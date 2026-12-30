// generate-sitemap.js
// 根据项目文件树自动生成 sitemap.xml
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');
const BASE_URL = 'https://breastcalculator.com';
// A scheduled build by itself is not a page update. If Git history isn't
// available, keep the previous dates instead of inventing fresh ones.
function pageDates() {
  const dates = new Map();
  if (fs.existsSync(SITEMAP_PATH)) {
    const xml = fs.readFileSync(SITEMAP_PATH,'utf8');
    for (const [,url,stamp] of xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([0-9-]+)<\/lastmod>/g)) {
      dates.set(new URL(url).pathname.slice(1)+'index.html',stamp);
    }
  }
  if (!fs.existsSync(path.join(ROOT,'.git'))) return dates;
  const git = (...args) => require('node:child_process').execFileSync('git',args,
    {cwd:ROOT, encoding:'utf8',maxBuffer:32*1024*1024}).trim();
  const html = ['--','index.html','**/index.html',':(exclude)dist/**'];
  if (git('rev-parse','--is-shallow-repository') === 'false') {
    const seen = new Set();
    let date;
    for (const row of git('log','--format=%cs','--name-only',...html).split(/\r?\n/)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(row)) date = row;
      else if (date && row && !seen.has(row)) {
        seen.add(row);
        dates.set(row,date);
      }
    }
  }
  for (const file of git('diff','--name-only','HEAD',...html).split(/\r?\n/)) {
    if (file) dates.set(file,new Date().toISOString().slice(0,10));
  }
  return dates;
}
const dates = pageDates();

// 从现有重定向规则排除 3xx 源 URL，保留源目录中的文章文件。
const REDIRECT_SOURCES = new Set(
  fs.readFileSync(path.join(ROOT, '_redirects'), 'utf8')
    .split(/\r?\n/)
    .map(line => line.trim().match(/^(\/\S*)\s+\S+\s+3\d{2}(?:\s|$)/))
    .filter(Boolean)
    .map(match => match[1])
);

// 排除的目录（不进入 sitemap）
const EXCLUDE_DIRS = new Set([
  'node_modules',
  'dist',
  'dist-dryrun',
  'reports',
  'bra-size-card',
  'embed',
  'scripts',
  'config',
  'images',
  '.git',
  '.vscode',
  '404',
  '_dbg',
  'de',
  'es',
  'fr',
  'pt',
  'ja',
  'christmas-bra-recommendations'
]);
const NOINDEX_ROUTES = new Set([
  '/tools/length-converter/',
  '/tools/weight-converter/',
  '/wellness/breast-self-exam/',
  '/article/post-mastectomy-breast-care/',
  // Content Pruning Batch 1 (2026-12-30): 0 clicks in 56d GSC & low/no impressions
  // (Kept 28c, 30c, 30d, 32d, 38a indexed because they anchor /bra-size-pairs/* links)
  '/bra-size-guide/28a/',
  '/bra-size-guide/38aa/',
  '/bra-size-guide/40ddd/',
  '/bra-size-guide/44aa/',
  '/bra-size-guide/28ddd/',
  '/bra-size-guide/34g/',
  '/bra-size-guide/40a/',
  '/bra-size-guide/42ddd/'
]);

// 优先级与更新频率规则（按路径前缀匹配）
const RULES = [
  { test: /^\/$/, priority: '1.0', changefreq: 'weekly' },
  { test: /\/bra-size-calculator\/?$/, priority: '1.0', changefreq: 'weekly' },
  { test: /\/bra-size-guide\/?$/, priority: '0.9', changefreq: 'monthly' },
  { test: /\/bra-size-guide\/\d+[a-z]+\/?$/, priority: '0.7', changefreq: 'monthly' },
  { test: /\/bra-size-guide\/compare\/?$/, priority: '0.9', changefreq: 'monthly' },
  { test: /\/bra-size-guide\/compare\/.+\/?$/, priority: '0.7', changefreq: 'monthly' },
  { test: /\/bra-size-pairs\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/bra-size-pairs\/.+\/?$/, priority: '0.7', changefreq: 'monthly' },
  { test: /\/bra-size-chart-with-pictures\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/country\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/country\/.+\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/breast-volume\/?$/, priority: '1.0', changefreq: 'monthly' },
  { test: /\/tools\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/tools\/.+\/?$/, priority: '0.9', changefreq: 'monthly' },
  { test: /\/article\/.+\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/articles\/?$/, priority: '0.7', changefreq: 'weekly' },
  { test: /\/specials\/?$/, priority: '0.7', changefreq: 'monthly' },
  { test: /\/specials\/.+\/?$/, priority: '0.7', changefreq: 'monthly' },
  { test: /\/research\/.+\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/wellness\/?$/, priority: '0.6', changefreq: 'monthly' },
  { test: /\/wellness\/.+\/?$/, priority: '0.6', changefreq: 'monthly' },
  { test: /\/christmas-bra-recommendations\/?$/, priority: '0.8', changefreq: 'monthly' },
  { test: /\/best-comfort-bras\/?$|\/best-wireless-bras\/?$|\/sports-bra-guide\/?$|\/bra-buying-guide\/?$|\/how-to-measure-bra-size\/?$/, priority: '0.7', changefreq: 'monthly' },
  { test: /\/guide\/.+\/?$/, priority: '0.6', changefreq: 'monthly' },
  { test: /\/about\/?$/, priority: '0.5', changefreq: 'yearly' },
  { test: /\/privacy\/?$/, priority: '0.3', changefreq: 'yearly' },
  { test: /\/terms\/?$/, priority: '0.3', changefreq: 'yearly' }
];

function getRule(urlPath) {
  for (const rule of RULES) {
    if (rule.test.test(urlPath)) return rule;
  }
  return { priority: '0.5', changefreq: 'monthly' };
}

// 收集所有 index.html 路径
function collectPages(dir, relParts = []) {
  const pages = [];
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (e) {
    return pages;
  }
  for (const entry of entries) {
    if (EXCLUDE_DIRS.has(entry.name)) continue;
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const indexFile = path.join(full, 'index.html');
      if (fs.existsSync(indexFile)) {
        const urlPath = '/' + [...relParts, entry.name, ''].join('/');
        if (!NOINDEX_ROUTES.has(urlPath)) pages.push(urlPath);
      }
      pages.push(...collectPages(full, [...relParts, entry.name]));
    }
  }
  return pages;
}

const {pages: comparisons} = require('./comparisons');
const allPages = collectPages(ROOT);
// Include generated measurement pages in sitemap.xml; exclude bulk /bra-size-pairs/* (noindex, follow) to protect crawl budget.
for (const route of comparisons.keys()) {
  if (REDIRECT_SOURCES.has(route)) continue;
  if (route.startsWith('/bra-size-pairs/')) continue;
  if (allPages.includes(route)) throw Error('Comparison route conflict: '+route);
  allPages.push(route);
}

const pages = [];
const rootIndex = path.join(ROOT, 'index.html');
if (fs.existsSync(rootIndex)) {
  pages.push('/');
}
pages.push(...allPages);

const unique = [...new Set(pages)].filter(p => !REDIRECT_SOURCES.has(p)).sort();

console.log(`Found ${unique.length} pages`);

const lines = [];
lines.push('<?xml version="1.0" encoding="UTF-8"?>');
lines.push('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">');

for (const p of unique) {
  const url = BASE_URL + p;
  const rule = getRule(p);
  lines.push('  <url>');
  lines.push(`    <loc>${url}</loc>`);
  const modified = dates.get(p.slice(1)+'index.html');
  if (modified) lines.push(`    <lastmod>${modified}</lastmod>`);
  lines.push(`    <changefreq>${rule.changefreq}</changefreq>`);
  lines.push(`    <priority>${rule.priority}</priority>`);
  const html = comparisons.get(p) || fs.readFileSync(path.join(ROOT, p, 'index.html'), 'utf8');
  const seenImgs = new Set();
  const ogMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["'](https:\/\/breastcalculator\.com\/images\/[^"']+)["']/i);
  if (ogMatch) {
    const ogUrl = ogMatch[1];
    const ogRel = ogUrl.replace(BASE_URL, '');
    if (fs.existsSync(path.join(ROOT, ogRel))) seenImgs.add(ogRel);
  }
  for (const m of html.matchAll(/<img\b[^>]*\ssrc=["'](\/assets\/images\/(?:editorial\/)?[\w.-]+\.(?:jpg|webp|svg))["']/gi)) {
    const imgRel = m[1];
    if (fs.existsSync(path.join(ROOT, imgRel))) seenImgs.add(imgRel);
  }
  for (const image of seenImgs) {
    lines.push(`    <image:image><image:loc>${BASE_URL}${image}</image:loc></image:image>`);
  }
  lines.push('  </url>');
}

lines.push('</urlset>');
lines.push('');

const xml = lines.join('\n');
fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
console.log(`Written: ${SITEMAP_PATH}`);
console.log(`Total URLs: ${unique.length}`);
