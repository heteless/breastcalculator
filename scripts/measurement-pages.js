const articles = require('./measurement-journal');
const {image} = require('./build-illustrations');
const cube = require('../assets/volume-cube');
const route = '/tools/breast-volume-to-weight-calculator/';
const tool = {
  title: 'Breast Volume to Weight Calculator',
  description: 'Enter one or two volumes in cc or mL to estimate pounds, ounces, grams and kilograms per side and combined at an assumed density of 0.94 g/cc.',
  body: `<p>1 cc equals 1 mL. Try the 500 cc example or enter your own volume.</p>
    <form id="cc-form">
      <label>Left volume (cc or mL)<input type="number" name="left" min="1" max="10000" step="any" inputmode="decimal" required value="500"></label>
      <label><input type="checkbox" name="equal" checked> Same volume on both sides</label>
      <label hidden>Right volume (cc or mL)<input type="number" name="right" min="1" max="10000" step="any" inputmode="decimal" required value="500" disabled></label>
      <small>Enter 1 to 10,000 mL per side. Results update as you type.</small>
      <div id="cc-results" aria-live="polite"></div>
    </form>
    <script defer src="/assets/volume-to-weight.js"></script>
    <h2>How the estimate works</h2>
    <figure data-export="500 cc example · 470 g" data-note="Illustrative density of 0.94 g/cc">
      ${image('500-cc-volume-cube',cube(500),false)}
      <figcaption>Fixed example for one side at 500 mL. The chart illustrates volume, independent of your inputs.</figcaption>
    </figure>
    <p>We assume 0.94 grams per cubic centimeter on each side. At 500 cc that gives 470 g, about 1.04 lb. Add the unrounded values before rounding the total. Ounces here measure weight. Fluid ounces measure volume.</p>
    <p>Density varies. This example cannot measure tissue composition or predict implant weight or a surgical outcome. Use it to explore the arithmetic. <a href="/tools/breast-weight-calculator/">See the worked examples and unit sources</a>.</p>
    <h2>Quick reference: cc / mL to approximate weight (per side)</h2>
    <div class="table-wrap"><table><thead><tr><th scope="col">Volume (cc / mL)</th><th scope="col">Grams (g)</th><th scope="col">Kilograms (kg)</th><th scope="col">Pounds (lb)</th><th scope="col">Ounces (oz wt)</th></tr></thead><tbody>
      <tr><th scope="row">250 cc</th><td>235 g</td><td>0.235 kg</td><td>0.52 lb</td><td>8.29 oz</td></tr>
      <tr><th scope="row">350 cc</th><td>329 g</td><td>0.329 kg</td><td>0.73 lb</td><td>11.61 oz</td></tr>
      <tr><th scope="row">450 cc</th><td>423 g</td><td>0.423 kg</td><td>0.93 lb</td><td>14.92 oz</td></tr>
      <tr><th scope="row">500 cc</th><td>470 g</td><td>0.470 kg</td><td>1.04 lb</td><td>16.58 oz</td></tr>
      <tr><th scope="row">650 cc</th><td>611 g</td><td>0.611 kg</td><td>1.35 lb</td><td>21.55 oz</td></tr>
      <tr><th scope="row">850 cc</th><td>799 g</td><td>0.799 kg</td><td>1.76 lb</td><td>28.18 oz</td></tr>
    </tbody></table></div>
    <h2>Working with uneven sides or tissue density differences</h2>
    <p>Natural asymmetry is common. Uncheck &ldquo;Same volume on both sides&rdquo; above to enter separate left and right estimates&mdash;the calculator sums exact unrounded gram figures before displaying kilograms, pounds, and ounces so rounding drift stays minimal. Predominantly adipose tissue typically sits near 0.90&ndash;0.95 g/cm&sup3;, whereas denser fibroglandular tissue can approach 1.02&ndash;1.04 g/cm&sup3;; 0.94 g/cc serves only as an educational midpoint.</p>
    <h2>Which measurements do you have?</h2>
    <p>For bust and underbust, <a href="/tools/breast-volume-calculator/">estimate volume</a> (also includes a matching Direct Geometry R &amp; H tab). With base radius and projection, use the <a href="/tools/breast-weight-calculator/">geometric weight model</a>. Each uses clear assumptions. You can also <a href="/article/breast-volume-guide/">compare cup volumes and weights</a>.</p>`
};

module.exports = function measurementPages({pages, prefix, navbar, footer, origin}) {
  const fs = require('node:fs');
  const path = require('node:path');
  const homeHtml = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
  const shareDialog = homeHtml.match(/<dialog class="site-share-sheet"[\s\S]*?<\/dialog>/)[0]
    .replace('Share this calculator', 'Share this guide')
    .replace('Only the page link is shared. Your measurements and results stay private.', 'Only the page link is shared. Your measurements and reading stay private.');
  const engPanel = `<div class="site-engagement" data-site-engagement style="margin:2rem auto">
  <div class="site-engagement-row">
    <button type="button" data-heart aria-label="Add a site heart" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2 7.6 7.6 7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg><span data-heart-count>&mdash;</span></button>
    <button type="button" data-share-open aria-haspopup="dialog" aria-controls="site-share-sheet"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2"/></svg><span>Share</span></button>
  </div>
  <span class="site-heart-note">Was this helpful?</span>
  <span class="site-heart-status" role="status" data-heart-status></span>
</div>`;
  function render(path, item, isArticle) {
    const {title, description, body} = item;
    const url = origin + path;
    const parent = isArticle ? '/articles/' : '/tools/';
    const label = isArticle ? 'The Fit Journal' : 'All calculators';
    const author = {'@type':'Organization', name:'Breast Calculator', url:origin+'/about/'};
    const illustration = origin + body.match(/<img src="([^"]+)"/)[1];
    const ogSlug = path.replace(/^\/+|\/+$/g, '').replace(/\//g, '-');
    const ogImg = `${origin}/images/og/${ogSlug}.jpg`;
    const breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: label, item: origin + parent },
        { '@type': 'ListItem', position: 3, name: title, item: url }
      ]
    };
    const schema = isArticle
      ? {'@context':'https://schema.org', '@graph':[
          {'@type':'BlogPosting', headline:title, description, url, author, image:illustration, mainEntityOfPage:url, inLanguage:'en-US'},
          breadcrumb
        ]}
      : {'@context':'https://schema.org', '@graph':[
          {'@type':'WebPage', headline:title, description, url, author, image:illustration, mainEntityOfPage:url, inLanguage:'en-US'},
          {'@type':'WebApplication', name:title, url, description, applicationCategory:'HealthApplication', operatingSystem:'All', browserRequirements:'Requires JavaScript', inLanguage:'en-US', offers:{'@type':'Offer', price:'0', priceCurrency:'USD'}},
          breadcrumb
        ]};
    const byline = isArticle ? '<p class="journal-credit">By <a href="/about/">Breast Calculator</a> · Editorial review pending</p>' : '';
    pages.set(path, `${prefix}<title>${title}</title>
      <meta name="description" content="${description}"><link rel="canonical" href="${url}">
      <link rel="alternate" hreflang="en" href="${url}"><link rel="alternate" hreflang="x-default" href="${url}">
      <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
      <meta property="og:image" content="${ogImg}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
      <meta property="og:url" content="${url}"><meta property="og:type" content="${isArticle?'article':'website'}">
      <meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ogImg}">
      <link rel="stylesheet" href="/assets/site-engagement.css">
      <script src="/assets/site-engagement.js?v=3" defer></script>
      <script type="application/ld+json">${JSON.stringify(schema)}</script>
      <meta name="google-adsense-account" content="ca-pub-7388117485013143">
      <script src="/assets/placements.js" defer></script>
      <script src="/common.js" defer></script></head>${navbar}
      <main id="main-content" class="fit-reference"><article>
        <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="${parent}">${label}</a></nav>
        <h1>${title}</h1>${byline}${body}<aside class="bc-placement" aria-label="Advertisement" data-ad-slot="4196453734" data-layout="display" data-placement="after-tools" hidden><span aria-hidden="true">Advertisement</span></aside>${engPanel}
      </article></main>${footer.includes('id="site-share-sheet"') ? '' : shareDialog}${footer}`);
  }
  render(route, tool, false);
  for (const article of articles) render('/articles/'+article.slug+'/', article, true);
};
