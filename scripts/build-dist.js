// Copy deployable assets to dist, keeping build inputs and local artifacts out.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const adMode = process.env.AD_MODE || 'production';
if (!['production','preview','off'].includes(adMode)) throw Error('Invalid AD_MODE');
const EXCLUDE_DIRS = new Set([
  'node_modules', '.git', '.github', '.vscode', '.idea', 'dist',
  'dist-dryrun', 'scripts', 'test', 'tests', '__tests__', '.wrangler',
  '.cache', '_dbg', 'reports', 'worker',
]);
const EXCLUDE_FILES = new Set([
  'package.json', 'package-lock.json', 'wrangler.toml', 'wrangler.jsonc',
  'purgecss.config.cjs', 'tailwind.config.js', 'tailwind-input.css',
  'script.js', 'style.css', 'tailwind-built.css', 'dev-server.js',
  '_tmp.css', 'temp_section29_30.css', 'assets/bra-calculator.css',
  'assets/classic-system.css', 'assets/global-layout.css', 'assets/tool-layout.css',
  'bing_index_status.json', 'skills-lock.json', 'footer.html', 'header-wellness-popup.html',
  'assets/bra-calculator-enhance.js', 'assets/section27.css', 'diagram-demo.svg',
  'assets/fit-figures.css', 'assets/reading.css', 'assets/comparisons.css', 'tools/breast-volume-calculator/breast-volume-enhance.js',
  // Legacy duplicate routes already 301-redirected in _redirects (old HTML bypassed placements.js)
  'article/how-to-measure-bra-size-at-home/index.html',
  'specials/buying-guide/index.html',
  'specials/sports-bra-science/index.html',
]);
const LOCAL_FILE_PATTERNS = [
  /\.(bak|log|tmp|temp)$/i, /~$/, /^test-output\./i,
  /^(Thumbs\.db|desktop\.ini|LICENSE|README)$/i,
];

function shouldSkipFile(name, rel) {
  if (EXCLUDE_FILES.has(rel)) return true;
  // Only publish the current IndexNow verification file from the project root.
  if (/^[a-f0-9]{32}\.txt$/i.test(rel) && rel !== '6e4df1e94e534a2698f3ebd64390768f.txt') return true;
  if (LOCAL_FILE_PATTERNS.some(re => re.test(name))) return true;
  // Agent discovery bundles may intentionally expose documentation and scripts.
  if (rel.startsWith('.well-known/')) return false;
  return /\.(md|ps1|sh|bat|cmd)$/i.test(name);
}

function walk(srcDir, relBase = '') {
  const out = [];
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') && entry.name !== '.well-known') continue;
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    // The local-only discovery helpers include DNS exports and deployment scripts.
    if (rel === '.well-known/agent-skills') continue;
    if (entry.isDirectory()) {
      if (EXCLUDE_DIRS.has(entry.name)) continue;
      out.push(...walk(path.join(srcDir, entry.name), rel));
    } else if (entry.isFile() && !shouldSkipFile(entry.name, rel)) {
      out.push({ src: path.join(srcDir, entry.name), rel });
    }
  }
  return out;
}

// Keep the provider snippet inert until the visitor enables analytics.
const pvuv = '<template id="bc-pvuv"><script defer src="https://www.pvuv.ai/f.js" data-site="YajZWyJj" data-api="https://in.pvuv.ai"></script></template>';
function addAnalytics(html) {
  if (!html.includes('id="bc-pvuv"')) html = html.replace(/<\/head>/i, pvuv+'\n</head>');
  return html.replace(/\/assets\/consent-banner\.js(?:\?v=[\w-]+)?"/g, '/assets/consent-banner.js?v=geo1"');
}

const readingPaths = require('./reading-paths');
// Reserve the navigation row in the initial HTML. common.js updates its
// destination when there is a same-site referrer.
function prepareHtml(html, rel) {
  // Defer heavy third-party analytics (gtag/js & ahrefs) until first user interaction
  // or idle fallback while keeping window.dataLayer & Consent Mode v2 synchronous in <head>.
  html = html.replace(
    /<script\s+async\s+src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-5SB8FNFYDV"><\/script>/gi,
    '<script>(function(){var d=false;function l(){if(d)return;d=true;var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id=G-5SB8FNFYDV";document.head.appendChild(s);}["pointerdown","keydown","scroll","touchstart","mousemove"].forEach(function(e){window.addEventListener(e,l,{once:true,passive:true});});window.addEventListener("load",function(){setTimeout(l,7500);},{once:true});})();</script>'
  );
  html = html.replace(
    /<script\s+src="https:\/\/analytics\.ahrefs\.com\/analytics\.js"\s+data-key="([^"]+)"\s+async><\/script>/gi,
    '<script>(function(){var d=false;function l(){if(d)return;d=true;var s=document.createElement("script");s.async=true;s.src="https://analytics.ahrefs.com/analytics.js";s.setAttribute("data-key","$1");document.head.appendChild(s);}["pointerdown","keydown","scroll","touchstart","mousemove"].forEach(function(e){window.addEventListener(e,l,{once:true,passive:true});});window.addEventListener("load",function(){setTimeout(l,7500);},{once:true});})();</script>'
  );
  // Strip legacy meta no-store so mobile browsers can use bfcache; _headers controls CDN/browser revalidation.
  html = html.replace(/<meta[^>]*http-equiv=["']Cache-Control["'][^>]*>\s*/gi, '');
  if (/data-cup-chart=|data-export=|volume-cube\.js|id="cc-form"/.test(html)) {
    html = html.replace('</head>', '<link rel="stylesheet" href="/assets/chart-tools.css"></head>');
  }
  if (/data-cup-chart=|data-export=|volume-cube\.js/.test(html)) {
    html = html.replace('</head>', '<script src="/assets/chart-save.js" defer></script></head>');
  }
  if (/<select\b|<details\b|bc-journey-strip|data-journey-share/i.test(html) ||
      /^(article|articles|wellness|specials|guide|brands|tools|bra-size-guide|bra-size-pairs)\//.test(rel)) {
    if (!rel.startsWith('embed/') && rel !== 'bra-size-card/index.html' && !html.includes('/assets/atelier-controls.js')) {
      html = html.replace('</head>', '<script src="/assets/atelier-controls.js" defer></script></head>');
    }
  }
  // Auto-add inputmode="decimal" to numeric inputs missing it so mobile shows the decimal keypad.
  html = html.replace(/<input\b([^>]*\btype=["']number["'][^>]*)>/gi, (tag, attrs) => {
    if (/\binputmode=/i.test(attrs)) return tag;
    return `<input${attrs} inputmode="decimal">`;
  });
  // Deduplicate repeated hreflang="en" alternate tags in <head>.
  const seenHreflang = new Set();
  html = html.replace(/<link\b[^>]*\bhreflang=["']([^"']+)["'][^>]*>\s*/gi, (m, code) => {
    const key = code.toLowerCase();
    if (seenHreflang.has(key)) return '';
    seenHreflang.add(key);
    return m;
  });
  // Guarantee accessible skip-to-content link & #main-content target on public pages.
  if (!rel.startsWith('embed/') && rel !== 'bra-size-card/index.html' && !rel.startsWith('404')) {
    if (/<main\b(?![^>]*\bid=)/i.test(html)) {
      html = html.replace(/<main\b/i, '<main id="main-content"');
    }
    const mainIdM = html.match(/<main\b[^>]*\bid=["']([^"']+)["']/i);
    const skipTarget = mainIdM ? mainIdM[1] : 'main-content';
    if (!/skip-to-content|skip-link|skip to main content/i.test(html) && /<body\b[^>]*>/i.test(html)) {
      html = html.replace(/<body\b[^>]*>/i, tag => `${tag}\n<a class="skip-to-content" href="#${skipTarget}">Skip to main content</a>`);
    }
  }
  html = html.replace('/assets/volume-cube.js"', '/assets/volume-cube.js?v=save1"');
  if (!/noindex|noimageindex|nosnippet/i.test(html.split('</head>')[0])) {
    if (!/max-image-preview:/i.test(html.split('</head>')[0])) {
      html = html.replace('</head>', '<meta name="robots" content="max-image-preview:large"></head>');
    }
    const ogM = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["'](https:\/\/breastcalculator\.com\/images\/[^"']+)["']/i);
    const titleM = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || html.match(/<title>([\s\S]*?)<\/title>/i);
    const cleanTitle = titleM ? titleM[1].replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) : 'Breast Calculator';
    if (ogM) {
      const ogUrl = ogM[1];
      if (!/property=["']og:image:alt["']/i.test(html)) {
        const safeAlt = cleanTitle.replace(/"/g, '&quot;');
        html = html.replace('</head>', `<meta property="og:image:alt" content="${safeAlt} — Breast Calculator"></head>`);
      }
      if (!/primaryImageOfPage/i.test(html) && !html.includes('id="bc-primary-image"')) {
        const pageUrlM = html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
        const pageUrl = pageUrlM ? pageUrlM[1] : 'https://breastcalculator.com/';
        const pImgLd = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          url: pageUrl,
          thumbnailUrl: ogUrl,
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: ogUrl,
            width: 1200,
            height: 630,
            caption: cleanTitle
          }
        });
        html = html.replace('</head>', `<script type="application/ld+json" id="bc-primary-image">${pImgLd}</script></head>`);
      }
    }
  }
  html = readingPaths(html,rel);
  // Load atelier-controls.js if readingPaths injected a journey strip / share trigger after the initial pass.
  if (!rel.startsWith('embed/') && rel !== 'bra-size-card/index.html' &&
      /bc-journey-strip|data-journey-share/.test(html) && !html.includes('/assets/atelier-controls.js')) {
    html = html.replace('</head>', '<script src="/assets/atelier-controls.js" defer></script></head>');
  }
  if (html.includes('/assets/placements.js')) {
    html = html.replace(/<html\b/i, `<html data-ad-mode="${adMode}"`)
      .replace(/\/assets\/placements\.js(?:\?v=[\w-]+)?/g,'/assets/placements.js?v=static6');
    // Production mode: define Google Funding Choices controlledMessagingFunction BEFORE
    // async adsbygoogle.js so visitors holding a local Supporter Pass (or on /support/)
    // never see repeat adblock-recovery prompts, with zero ad-serving delay.
    if (adMode === 'production' && !/googlefc\.controlledMessagingFunction/i.test(html)) {
      html = html.replace('</head>', '<script>window.googlefc=window.googlefc||{};window.googlefc.controlledMessagingFunction=function(m){try{var u=Number(localStorage.getItem("bc_supporter_pass_until")||0);if(u>Date.now()||location.pathname.indexOf("/support/")===0){m.proceed(false);return;}}catch(e){}m.proceed(true);};</script></head>');
    }
    if (adMode === 'production' && !/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i.test(html)) {
      html = html.replace('</head>', '<script>(function(){var d=false;function l(){if(d)return;d=true;if(document.querySelector(\'script[src*="adsbygoogle.js"]\'))return;var s=document.createElement("script");s.async=true;s.crossOrigin="anonymous";s.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7388117485013143";document.head.appendChild(s);}window.__bcLoadAdLib=l;["pointerdown","keydown","scroll","touchstart","mousemove"].forEach(function(e){window.addEventListener(e,l,{once:true,passive:true});});window.addEventListener("load",function(){setTimeout(l,7500);},{once:true});})();</script></head>');
    }
    if (html.includes('</main>') && !html.includes('data-placement="side-rail"')) {
      const rail = '<aside class="bc-placement bc-rail" aria-label="Advertisement" data-ad-slot="2864677225" data-layout="rail" data-placement="side-rail" hidden><div class="bc-rail-head"><span aria-hidden="true">Ad</span><button type="button" class="bc-rail-close" data-ad-close aria-label="Dismiss advertisement">&times;</button></div></aside>';
      html = html.replace(/<\/main>/i, rail + '\n</main>');
    }
  }
  if (process.env.CF_PAGES === '1' && html.includes('data-site-engagement')) {
    html = html.replace(/<html\b/i, '<html data-static-site');
  }
  // Load below-the-fold secondary stylesheets non-blocking so they never delay FCP/LCP on slow 4G.
  html = html.replace(
    /<link\s+rel="stylesheet"\s+href="(\/assets\/(?:fit-shapes|site-engagement|size-card|chart-tools)\.css(?:\?[^"]*)?)"\s*\/?>/gi,
    '<link rel="stylesheet" href="$1" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" href="$1"></noscript>'
  );
  // Load post-click calculator result/compass CSS on first interaction or idle after load (never competes with FCP/LCP).
  if ((rel === 'index.html' || rel === 'bra-size-calculator/index.html') && !html.includes('/assets/calculator-results.css')) {
    html = html.replace('</head>', '<script>(function(){var d=false;function l(){if(d)return;d=true;var k=document.createElement("link");k.rel="stylesheet";k.href="/assets/calculator-results.css?v=1";document.head.appendChild(k);}["pointerdown","focusin","keydown","touchstart","scroll"].forEach(function(e){window.addEventListener(e,l,{once:true,passive:true});});window.addEventListener("load",function(){setTimeout(l,2500);},{once:true});})();</script></head>');
  }
  html = html.replace('<a href="/about/">About</a>',
    '$&\n            <a href="/about/#accuracy">Methods and limits</a>\n            <a href="/support/">Support</a>');
  html = html.replace(/(<img\b[^>]*\bsrc=")\/favicon\.ico"/gi, '$1/favicon-96x96.png"');
  // Upgrade editorial raster images and navbar favicon-96x96.png to <picture> with WebP <source> automatically when a sibling .webp exists.
  html = html.replace(/<img\b([^>]*\bsrc="(\/assets\/images\/[a-zA-Z0-9_-]+\.(?:jpe?g|png)|\/favicon-96x96\.png)"[^>]*)>/gi, (full, attrs, imgUrl, offset, str) => {
    const before = str.slice(Math.max(0, offset - 500), offset);
    if (/<picture\b[^>]*>(?:(?!(?:<\/picture>)).)*$/i.test(before)) return full;
    const webpUrl = imgUrl.replace(/\.(?:jpe?g|png)$/i, '.webp');
    if (!fs.existsSync(path.join(ROOT, webpUrl.slice(1)))) return full;
    return `<picture><source srcset="${webpUrl}" type="image/webp">${full}</picture>`;
  });
  if (rel === 'index.html' || !html.includes('/common.js') || html.includes('class="back-bar"')) return html;
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (!h1) return html;
  const title = h1[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const bar = '<div class="back-bar"><a class="back-btn" href="/">Back</a>' +
    '<span class="back-spacer"></span><span class="back-title">' + title + '</span></div>';
  return html.replace(/<main\b[^>]*>/i, tag => tag + bar);
}

console.log('[build-dist] Cleaning dist/ …');
fs.rmSync(DIST, { recursive: true, force: true, maxRetries: 6, retryDelay: 150 });
fs.mkdirSync(DIST, { recursive: true });
const {pages, integrate} = require('./comparisons');
const files = walk(ROOT);
for (const [route,source] of pages) files.push({rel:route.slice(1)+'index.html',source});
let totalBytes = 0;
for (const { src, rel, source: generated } of files) {
  const dest = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (rel.endsWith('.html')) {
    const source = integrate(generated ?? fs.readFileSync(src,'utf8'),rel);
    const html = rel.replaceAll('\\','/') === 'bra-size-card/index.html' ? source : addAnalytics(source);
    fs.writeFileSync(dest, rel.endsWith('index.html') ? prepareHtml(html,rel) : html);
  }
  else if (rel === 'robots.txt') {
    const policy = fs.readFileSync(src,'utf8').replace(/^Sitemap:.*$/gmi,'').trimEnd();
    fs.writeFileSync(dest, policy+'\n\nSitemap: https://breastcalculator.com/sitemap.xml\n');
  } else fs.copyFileSync(src, dest);
  totalBytes += fs.statSync(dest).size;
}
// The card loads this pinned QR encoder locally and only on demand.
const qrTarget = path.join(DIST, 'assets', 'vendor', 'qrcode-generator-2.0.4.js');
fs.mkdirSync(path.dirname(qrTarget), {recursive:true});
const qrSource = fs.readFileSync(require.resolve('qrcode-generator'), 'utf8');
fs.writeFileSync(qrTarget, qrSource.replace(/[ \t]+$/gm, '').trimEnd()+'\n');
console.log(`[build-dist] Copied ${files.length} files (${(totalBytes / 1024).toFixed(1)} KB) to dist/`);
console.log('[build-dist] Done.');
