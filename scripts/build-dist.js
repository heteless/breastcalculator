// Copy deployable assets to dist, keeping build inputs and local artifacts out.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
// Reversible AdSense master switch (defaults ON per site owner; set ENABLE_ADSENSE=false to pause).
const ENABLE_ADSENSE = process.env.ENABLE_ADSENSE !== 'false';
const adMode = ENABLE_ADSENSE ? (process.env.AD_MODE || 'production') : 'off';
if (!['production','preview','off'].includes(adMode)) throw Error('Invalid AD_MODE');
const PERMANENT_AD_FREE = new Set([
  'tools/embed-widget/index.html',
  'embed/bra-size-widget/index.html',
  'bra-size-card/index.html',
  'support/index.html',
]);
const GONE_ROUTES = new Set([
  'tools/breast-expansion-calculator',
  'specials/expansion-evidence',
]);
const EXCLUDE_DIRS = new Set([
  'node_modules', '.git', '.github', '.vscode', '.idea', 'dist',
  'dist-dryrun', 'scripts', 'config', 'test', 'tests', '__tests__', '.wrangler',
  '.cache', '_dbg', 'reports', 'worker', 'marketing',
]);
const REDIRECTED_DIRS = new Set([
  'bra-size-calculator',
  'breast-volume',
  'articles/32d-vs-34c-sister-sizes',
  'articles/how-much-do-breasts-weigh',
  'articles/what-does-500-cc-look-like',
  'best-wireless-bras',
  'guide/no-underwire-bras',
  'wellness/prosthetic-bras-guide',
  'wellness/mastectomy-bra-guide',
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
      if (EXCLUDE_DIRS.has(entry.name) || GONE_ROUTES.has(rel) || REDIRECTED_DIRS.has(rel)) continue;
      out.push(...walk(path.join(srcDir, entry.name), rel));
    } else if (entry.isFile() && !shouldSkipFile(entry.name, rel)) {
      out.push({ src: path.join(srcDir, entry.name), rel });
    }
  }
  return out;
}

// Keep the provider snippet inert until the visitor enables analytics.
const pvuv = '<template id="bc-pvuv"><script defer src="https://www.pvuv.ai/f.js" data-site="YajZWyJj" data-api="https://in.pvuv.ai"></script></template>';
const growScript = '<script data-grow-initializer="">!(function(){window.growMe||((window.growMe=function(e){window.growMe._.push(e);}),(window.growMe._=[]));var e=document.createElement("script");(e.type="text/javascript"),(e.src="https://faves.grow.me/main.js"),(e.defer=!0),e.setAttribute("data-grow-faves-site-id","U2l0ZTo1MTM2NWZiNC1kYTYxLTRjMjMtYWFhMy01NjY0ZDc5Y2Q5ZWM=");var t=document.getElementsByTagName("script")[0];t.parentNode.insertBefore(e,t);})();</script>';
function addAnalytics(html) {
  if (!html.includes('id="bc-pvuv"')) html = html.replace(/<\/head>/i, pvuv+'\n</head>');
  if (!html.includes('data-grow-initializer')) html = html.replace(/<\/head>/i, growScript+'\n</head>');
  html = html.replace(/(<a\b[^>]*class="cf-email"[^>]*href="mailto:)contact@breastcalculator\.com(">)contact@breastcalculator\.com(<\/a>)/gi, '$1support@breastcalculator.com$2support@breastcalculator.com$3');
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
  // Cross-tool in-browser localStorage parameter handoff on core calculator pages.
  if (['index.html','tools/breast-weight-calculator/index.html','tools/breast-volume-calculator/index.html','tools/breast-shape-calculator/index.html','tools/bra-size-visualizer/index.html','tools/east-west-splayed-breast-calculator/index.html','tools/sports-bra-impact-calculator/index.html'].includes(rel) && !html.includes('/assets/tool-sync.js')) {
    html = html.replace('</head>', '<script src="/assets/tool-sync.js" defer></script></head>');
  }
  // Pain-point ergonomic style & affiliate recommendation cards on high-intent tool, home, brand, and buyer-guide pages.
  const isPainPointTarget =
    rel === 'index.html' ||
    ['tools/breast-weight-calculator/index.html','tools/breast-shape-calculator/index.html','tools/breast-shape-personality-quiz/index.html','tools/east-west-splayed-breast-calculator/index.html','tools/sports-bra-impact-calculator/index.html','tools/breast-pump-flange-size-calculator/index.html','tools/asymmetrical-breast-size-calculator/index.html','tools/breast-lift-tape-backless-bra-calculator/index.html','tools/weight-loss-bra-size-calculator/index.html','tools/shapewear-bodysuit-size-calculator/index.html','tools/minimizer-bra-size-calculator/index.html','tools/flared-ribs-wide-ribcage-bra-calculator/index.html','tools/pilates-yoga-sports-bra-calculator/index.html','tools/bra-size-visualizer/index.html'].includes(rel) ||
    /^brands\/[^/]+\/index\.html$/.test(rel) ||
    /^guide\/(?:best-|luxury-|breast-shape-personality)/.test(rel);
  if (isPainPointTarget && !html.includes('/assets/pain-point-cards.js')) {
    html = html.replace('</head>', '<script src="/assets/pain-point-cards.js" defer></script></head>');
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
  const stripAds = !ENABLE_ADSENSE || PERMANENT_AD_FREE.has(rel);
  if (stripAds) {
    html = html
      .replace(/<script\b[^>]*\bsrc="\/assets\/placements\.js[^"]*"[^>]*><\/script>\s*/gi, '')
      .replace(/<script\b[^>]*pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js[^>]*><\/script>\s*/gi, '')
      .replace(/<aside\b[^>]*\bdata-ad-slot="\d+"[^>]*>[\s\S]*?<\/aside>\s*/gi, '');
  } else if (html.includes('/assets/placements.js')) {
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
  // Homepage ultra-fast critical path: inline ONLY above-the-fold navbar + hero + calculator
  // (~3.5 KB raw / ~1.3 KB Brotli) and defer main.css + home.css + webfonts + JS until
  // first user interaction or idle after load.
  if (rel === 'index.html' && !html.includes('id="bc-critical"')) {
    const criticalCss = [
      '@font-face{font-family:"Cormorant Fallback";src:local("Georgia"),local("Times New Roman");size-adjust:95%;ascent-override:96%;descent-override:24%}',
      '@font-face{font-family:"DM Sans Fallback";src:local("Arial"),local("Helvetica Neue"),local("Segoe UI");size-adjust:100%;ascent-override:94%;descent-override:24%}',
      ':root{--font-serif:"Cormorant Garamond","Cormorant Fallback",Georgia,serif;--font-sans:"DM Sans","DM Sans Fallback",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}',
      '*,*::before,*::after{box-sizing:border-box}',
      'html,body{margin:0;padding:0;background:#fff9f5;color:#32241e;font-family:var(--font-sans);-webkit-text-size-adjust:100%;overflow-x:clip}',
      '[hidden],.drawer,.drawer-overlay,.dropdown-menu,.skip-to-content{display:none}',
      'picture{display:contents}',
      '.classic-navbar{position:sticky;top:0;z-index:100;background:rgba(255,250,245,.96);border-bottom:1px solid #eadcd0;height:60px}',
      '.classic-navbar .nav-inner{max-width:1180px;height:60px;margin:0 auto;padding:0 20px;display:flex;align-items:center;justify-content:space-between;gap:16px}',
      '.classic-navbar .nav-top{display:flex;align-items:center;justify-content:space-between;flex:0 0 auto}',
      '.classic-navbar .nav-logo{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:#32241e;font:600 1.05rem/1 var(--font-serif);letter-spacing:.06em;white-space:nowrap}',
      '.classic-navbar .nav-logo-img{width:28px;height:28px;border-radius:6px;display:block}',
      '.classic-navbar .nav-categories{display:flex;list-style:none;margin:0;padding:0;gap:18px;align-items:center;flex:1 1 0;justify-content:center}',
      '.classic-navbar .nav-label{font:500 .81rem/1 var(--font-sans);letter-spacing:.08em;color:#4f3a31;cursor:pointer;white-space:nowrap}',
      '.classic-navbar .nav-toggle{display:none;width:44px;height:44px;border:1px solid #e5d5c8;border-radius:12px;background:#fffdf9;align-items:center;justify-content:center;flex-direction:column;gap:5px;padding:0;cursor:pointer}',
      '.classic-navbar .nav-toggle span{display:block;width:18px;height:1.5px;background:#32241e;border-radius:2px}',
      '@media(max-width:1023.98px){.classic-navbar .nav-inner{padding:0 14px;gap:8px}.classic-navbar .nav-top{width:100%}.classic-navbar .nav-categories{display:none}.classic-navbar .nav-toggle{display:inline-flex}}',
      'body.home-page #main-content{--home-paper:#f6ece3;--home-ink:#32241e;--home-muted:#684e41;--home-line:#dbc7b8;--home-green:#8f4a53;max-width:1180px;width:min(100%,1180px);padding-inline:clamp(16px,3.5vw,44px);margin-inline:auto}',
      '.home-page #main-content .home-hero{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.91fr);align-items:center;gap:16px clamp(24px,5vw,68px);width:100%;margin:16px auto 0;padding:clamp(24px,4vw,48px);background:radial-gradient(ellipse at 15% 90%,#f1e2d4,transparent 64%),var(--home-paper);border:1px solid var(--home-line);border-radius:20px;color:var(--home-ink);text-align:left}',
      '.home-page .home-hero .home-lead{min-width:0}',
      '.home-page #main-content .home-kicker{display:inline-flex;gap:.57rem;align-items:center;color:var(--home-muted);letter-spacing:.115em;text-transform:uppercase;font:650 .74rem/1.35 var(--font-sans)}',
      '.home-page #main-content .home-lead h1{max-width:9.3em;color:var(--home-ink);font:600 clamp(2.55rem,5.5vw,4.35rem)/.99 var(--font-serif);margin:.65rem 0 1rem;letter-spacing:-.045em;text-align:left}',
      '.home-page .home-lead h1 em{color:var(--home-green);font-weight:500;font-style:italic}',
      '.home-page #main-content .home-lead p{font-size:1.05rem;line-height:1.53;margin:0 0 12px;max-width:34ch;color:var(--home-muted);text-align:left}',
      '.home-page #main-content .home-guide-link{font-weight:650;color:#8f4a53;text-decoration:underline;text-underline-offset:4px;font-size:.94rem}',
      '.home-page img.home-atelier{display:block;width:100%;height:auto;aspect-ratio:16/9;max-width:440px;margin:6px 0 -11px}',
      '.home-page .home-journeys,.home-page .home-feature,.home-page .home-estimates,.home-page .section,.classic-footer{content-visibility:auto;contain-intrinsic-size:auto 1600px}',
      '.home-page #main-content .home-calc{background:#fffdf9;color:var(--home-ink);min-width:0;width:100%;padding:clamp(19px,3vw,32px);border:1px solid var(--home-line);border-radius:15px;box-shadow:0 8px 28px #4b2a1a0d}',
      '.home-page .home-calc-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:15px}',
      '.home-page .home-calc-heading-copy>span{display:block;text-transform:uppercase;font:650 .71rem/1.4 var(--font-sans);letter-spacing:.105em;color:var(--home-muted);margin-bottom:3px}',
      '.home-page #main-content .home-calc h2{text-align:left;font:600 clamp(1.46rem,2.65vw,2.16rem)/1.09 var(--font-serif);letter-spacing:-.022em;color:var(--home-ink);margin:0}',
      '.home-page #main-content .home-calc .calc-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 10px}',
      '.home-page #main-content .home-calc .calc-field>label{display:block;font-weight:650;margin:0 0 3px;text-align:left;font-size:.86rem}',
      '.home-page .home-calc .home-unit{order:-1;grid-column:1/-1;display:flex;align-items:center;gap:10px}',
      '.home-page #main-content .home-calc .input-with-tip{display:flex;gap:4px;width:100%}',
      '.home-page #main-content .home-calc :is(input,select){font-size:16px;min-height:44px;width:100%;padding-inline:8px;margin:0;border:1px solid #c8ad9b;border-radius:7px;background:#fffaf5;color:var(--home-ink)}',
      '.home-page #main-content .home-calc .measure-tip{flex:none;align-self:center;width:32px;height:36px;border:1px solid #d7c3b2;border-radius:7px;background:#fffaf5;color:#684e41}',
      '.home-page #main-content .home-calc .field-hint{font-size:.77rem;line-height:1.35;margin:5px 0 0;color:var(--home-muted)}',
      '.home-page .home-calc .home-brand{grid-column:1/-1;padding:0}',
      '.home-page .home-calc .home-brand summary{font-size:.9rem;font-weight:650;min-height:42px;color:var(--home-green);cursor:pointer}',
      '.home-page #main-content .home-calc .calc-actions{margin-top:10px;display:grid;gap:.6rem}',
      '.home-page #main-content #calc-submit-btn{min-height:46px;width:100%;background:var(--home-green);color:#fff;border:1px solid var(--home-green);border-radius:8px;padding:8px 9px;font-weight:600;font-size:.95rem;cursor:pointer}',
      '.home-page #main-content .home-privacy{font-size:.77rem;line-height:1.5;text-align:left;margin:12px 0 0;color:var(--home-muted)}',
      '.bc-unit-switch{display:inline-flex;align-items:center;background:#f3e7de;border:1px solid #dcc7b7;border-radius:999px;padding:3px;gap:2px}',
      '.bc-unit-switch button{border:0;background:transparent;color:#5a4438;font:600 .8rem/1 var(--font-sans);padding:6px 12px;border-radius:999px;cursor:pointer}',
      '.bc-unit-switch button[aria-pressed="true"]{background:#8f4a53;color:#fff}',
      '@media(max-width:760px){.home-page #main-content .home-hero{grid-template-columns:minmax(0,1fr);gap:15px;margin-top:6px;padding:16px;border-radius:14px}.home-page #main-content .home-lead h1{max-width:none;font-size:clamp(2.22rem,9vw,3.65rem);margin:.38rem 0 .55rem}.home-page #main-content .home-lead p{font-size:.96rem;margin-bottom:4px;max-width:45ch}.home-page img.home-atelier{display:none!important}.home-page #main-content .home-calc{padding:15px}}',
      '@media(max-width:530px){body.home-page #main-content{padding-inline:12px}.home-page #main-content .home-hero{padding:14px;gap:13px}.home-page #main-content .home-calc{padding:13px}.home-page #main-content .home-lead h1{font-size:clamp(2rem,8.75vw,2.85rem)}.home-page .home-calc-heading{margin-bottom:10px}.home-page #main-content .home-calc .calc-fields{gap:8px}}'
    ].join('');
    const deferredCss = [];
    html = html.replace(
      /<link\s+rel="stylesheet"\s+href="(\/main\.css(?:\?[^"]*)?)"\s*\/?>/i,
      (_, href) => {
        deferredCss.push(href);
        return `<style id="bc-critical">img,svg{max-width:100%;height:auto}${criticalCss}</style><noscript><link rel="stylesheet" href="${href}"></noscript>`;
      }
    );
    html = html.replace(
      /<link\s+rel="stylesheet"\s+href="(\/assets\/home\.css(?:\?[^"]*)?)"\s*\/?>/i,
      (_, href) => {
        deferredCss.push(href);
        return `<noscript><link rel="stylesheet" href="${href}"></noscript>`;
      }
    );
    html = html.replace(
      /<link\s+rel="stylesheet"\s+href="(\/assets\/(?:fit-shapes|site-engagement|size-card|chart-tools)\.css(?:\?[^"]*)?)"\s*\/?>/gi,
      (_, href) => {
        deferredCss.push(href);
        return `<noscript><link rel="stylesheet" href="${href}"></noscript>`;
      }
    );
    // Ensure every below-the-fold image on homepage is lazy-loaded with low priority.
    html = html.replace(/<img\b([^>]*)>/gi, (tag, attrs) => {
      if (/nav-logo-img|home-atelier/i.test(attrs)) return tag;
      let next = attrs.replace(/\s*loading=["'][^"']*["']/i, '').replace(/\s*fetchpriority=["'][^"']*["']/i, '');
      return `<img${next} loading="lazy" fetchpriority="low"${/decoding=/i.test(next) ? '' : ' decoding="async"'}>`;
    });
    // Defer interactive & enhancement JS bundles on homepage until first interaction or 4.5s idle
    // (placements.js & site-engagement.js stay as lightweight defer tags and self-defer to idle/interaction).
    const deferredScripts = [];
    const deferRe = /<script\s+src="((?:\/common\.js|\/assets\/(?:bra-calculator|bra-calculator-main|bra-calculator-actions|bra-calculator-tip|precision-mode|fit-shapes|size-card|atelier-controls|tool-sync|consent-banner|classic-ui)\.js)(?:\?[^"]*)?)"\s+defer><\/script>\s*/gi;
    html = html.replace(deferRe, (_, src) => {
      deferredScripts.push(src);
      return '';
    });
    if (deferredCss.length || deferredScripts.length) {
      if (!deferredCss.includes('/assets/calculator-results.css?v=1')) {
        deferredCss.push('/assets/calculator-results.css?v=1');
      }
      const loader = `<script>(function(){var d=false,pm=false,c=${JSON.stringify(deferredCss)},q=${JSON.stringify(deferredScripts)};document.addEventListener("click",function(ev){if(!window.__bcDrawerBound&&ev.target&&ev.target.closest&&ev.target.closest("#menuToggle,.nav-toggle")){pm=true;l();}},true);function l(){if(d)return;d=true;c.forEach(function(u){var k=document.createElement("link");k.rel="stylesheet";k.href=u;document.head.appendChild(k);});q.forEach(function(u){var s=document.createElement("script");s.src=u;s.async=false;if(u.indexOf("common.js")>0){s.onload=function(){if(pm){pm=false;var t=document.getElementById("menuToggle")||document.querySelector(".nav-toggle");if(t)t.click();}};}document.body.appendChild(s);});}["pointerdown","focusin","keydown","touchstart","scroll","mousemove"].forEach(function(e){window.addEventListener(e,l,{once:true,passive:true});});window.addEventListener("load",function(){setTimeout(l,4500);},{once:true});})();</script>`;
      html = html.replace('</body>', loader + '\n</body>');
    }
    // Remove unused GTM preconnect on homepage (gtag is interaction/idle deferred)
    html = html.replace(/<link\s+rel="preconnect"\s+href="https:\/\/www\.googletagmanager\.com"[^>]*>\s*/gi, '');
    // Stream optimization: minify & move JSON-LD blocks (fully supported in <body> by Google) and
    // position:fixed mobile drawer markup after </main> so <h1 id="home-title"> arrives
    // inside TCP initcwnd (~14 KB) in 1 RTT on Slow 4G.
    const ldBlocks = [];
    html = html.replace(/<script\s+type="application\/ld\+json"([^>]*)>([\s\S]*?)<\/script>\s*/gi, (m, attrs, body) => {
      try {
        ldBlocks.push(`<script type="application/ld+json"${attrs}>${JSON.stringify(JSON.parse(body))}</script>`);
      } catch {
        ldBlocks.push(m.trim());
      }
      return '';
    });
    if (ldBlocks.length) {
      html = html.replace('</body>', ldBlocks.join('\n') + '\n</body>');
    }
    const drawerM = html.match(/<div\s+class="drawer-overlay"[^>]*><\/div>\s*<div\s+class="drawer"\s+id="drawer"[\s\S]*?<\/div>\s*(?=<main\b)/i);
    if (drawerM) {
      html = html.replace(drawerM[0], '');
      html = html.replace('</body>', drawerM[0] + '\n</body>');
    }
    // Move all remaining executable <head> scripts to just before </body> on index.html
    // (preserving exact order: dataLayer/consent, gtag/ahrefs loaders, googlefc before adsbygoogle,
    // placements & site-engagement; leaving inert <template id="bc-pvuv"> intact in <head>)
    // so <head> has zero parser-blocking scripts before <h1 id="home-title"> paints.
    const headEnd = html.indexOf('</head>');
    if (headEnd > 0) {
      let headPart = html.slice(0, headEnd);
      const bodyPart = html.slice(headEnd);
      const movedScripts = [];
      headPart = headPart.replace(/<script\b[^>]*>[\s\S]*?<\/script>\s*/gi, (m) => {
        if (m.includes('pvuv.ai/f.js') || m.includes('data-grow-initializer')) return m;
        let s = m.trim();
        if (/src="\/assets\/(?:placements|site-engagement)\.js/i.test(s) && !/fetchpriority=/i.test(s)) {
          s = s.replace('<script ', '<script fetchpriority="low" ');
        }
        movedScripts.push(s);
        return '';
      });
      if (movedScripts.length) {
        html = headPart + bodyPart.replace('</body>', movedScripts.join('\n') + '\n</body>');
      }
    }
  }
  // Load below-the-fold secondary stylesheets non-blocking so they never delay FCP/LCP on slow 4G.
  html = html.replace(
    /<link\s+rel="stylesheet"\s+href="(\/assets\/(?:fit-shapes|site-engagement|size-card|chart-tools)\.css(?:\?[^"]*)?)"\s*\/?>/gi,
    '<link rel="stylesheet" href="$1" media="print" onload="this.media=\'all\'"><noscript><link rel="stylesheet" href="$1"></noscript>'
  );
  // Ensure all share/card/comparison inputs have explicit aria-label (runs after readingPaths & dynamic templates).
  html = html.replace(/<input\b([^>]*\bdata-(?:share|card)-link\b[^>]*)>/gi, (tag, attrs) => {
    if (/\baria-label=/i.test(attrs)) return tag;
    return `<input${attrs} aria-label="Shareable page link">`;
  });
  html = html.replace(/<input\b([^>]*\bname=["']?(left|right)["']?[^>]*)>/gi, (tag, attrs, side) => {
    if (/\baria-label=/i.test(attrs)) return tag;
    return `<input${attrs} aria-label="${side === 'left' ? 'Left' : 'Right'} volume in cc">`;
  });
  // Load post-click calculator result/compass CSS on first interaction or idle after load (never competes with FCP/LCP).
  if (rel === 'bra-size-calculator/index.html' && !html.includes('/assets/calculator-results.css')) {
    html = html.replace('</head>', '<script>(function(){var d=false;function l(){if(d)return;d=true;var k=document.createElement("link");k.rel="stylesheet";k.href="/assets/calculator-results.css?v=1";document.head.appendChild(k);}["pointerdown","focusin","keydown","touchstart","scroll"].forEach(function(e){window.addEventListener(e,l,{once:true,passive:true});});window.addEventListener("load",function(){setTimeout(l,2500);},{once:true});})();</script></head>');
  }
  html = html.replace('<a href="/about/">About</a>',
    '$&\n            <a href="/about/#accuracy">Methods and limits</a>\n            <a href="/support/">Support</a>');
  html = html.replace(/(<img\b[^>]*\bsrc=")\/favicon\.ico"/gi, '$1/favicon-96x96.png"');
  // Unlock large visual SERP thumbnails & Google Discover eligibility on all indexable pages.
  html = html.replace(
    /<meta\s+name=["']robots["']\s+content=["']index,\s*follow["']\s*\/?>/gi,
    '<meta name="robots" content="index, follow, max-image-preview:large"/>'
  );
  // Upgrade editorial raster images (including subdirectories like shape-cards/) and navbar favicon-96x96.png to <picture> with WebP <source> automatically when a sibling .webp exists.
  html = html.replace(/<img\b([^>]*\bsrc="(\/assets\/images\/[a-zA-Z0-9_/-]+\.(?:jpe?g|png)|\/favicon-96x96\.png)"[^>]*)>/gi, (full, attrs, imgUrl, offset, str) => {
    const before = str.slice(Math.max(0, offset - 500), offset);
    if (/<picture\b[^>]*>(?:(?!(?:<\/picture>)).)*$/i.test(before)) return full;
    const webpUrl = imgUrl.replace(/\.(?:jpe?g|png)$/i, '.webp');
    if (!fs.existsSync(path.join(ROOT, webpUrl.slice(1)))) return full;
    return `<picture><source srcset="${webpUrl}" type="image/webp">${full}</picture>`;
  });
  // Promote the first primary content image inside <main> on inner pages to eager + fetchpriority="high" for faster LCP.
  if (rel !== 'index.html') {
    const mainIdx = html.search(/<main\b/i);
    if (mainIdx !== -1) {
      let promoted = false;
      const headAndNav = html.slice(0, mainIdx);
      const mainAndRest = html.slice(mainIdx).replace(/<img\b([^>]*)>/gi, (full, attrs) => {
        if (/nav-logo-img|favicon|icon/i.test(attrs)) return full;
        if (!promoted) {
          promoted = true;
          let next = attrs
            .replace(/\s*\bloading=["'][^"']*["']/gi, '')
            .replace(/\s*\bfetchpriority=["'][^"']*["']/gi, '');
          return `<img${next} loading="eager" fetchpriority="high">`;
        }
        let next = attrs;
        if (!/\bloading=/i.test(next)) next += ' loading="lazy"';
        if (!/\bdecoding=/i.test(next)) next += ' decoding="async"';
        return `<img${next}>`;
      });
      html = headAndNav + mainAndRest;
    }
  }
  if (rel === 'index.html' || !html.includes('/common.js') || html.includes('class="back-bar"')) return html;
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (!h1) return html;
  const title = h1[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const bar = '<div class="back-bar"><a class="back-btn" href="/">Back</a>' +
    '<span class="back-spacer"></span><span class="back-title">' + title + '</span></div>';
  return html.replace(/<main\b[^>]*>/i, tag => tag + bar);
}

console.log('[build-dist] Cleaning dist/ …');
try {
  fs.rmSync(DIST, { recursive: true, force: true, maxRetries: 6, retryDelay: 150 });
} catch (err) {
  if (fs.existsSync(DIST)) {
    for (const entry of fs.readdirSync(DIST)) {
      fs.rmSync(path.join(DIST, entry), { recursive: true, force: true, maxRetries: 6, retryDelay: 150 });
    }
  } else {
    throw err;
  }
}
fs.mkdirSync(DIST, { recursive: true });
const {pages, integrate} = require('./comparisons');
const files = walk(ROOT);
for (const [route,source] of pages) {
  const dirKey = route.replace(/^\/|\/$/g, '');
  if (REDIRECTED_DIRS.has(dirKey)) continue;
  files.push({rel:route.slice(1)+'index.html',source});
}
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
  } else if (rel.replaceAll('\\','/') === 'assets/pain-point-cards.js') {
    const { sanitizeForBuild } = require('../config/affiliate-links');
    const cfgScript = 'window.__BC_PAIN_CARDS_CFG=' + JSON.stringify(sanitizeForBuild()) + ';\n';
    fs.writeFileSync(dest, cfgScript + fs.readFileSync(src, 'utf8'));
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
