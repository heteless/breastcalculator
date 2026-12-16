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
    <p>Density varies. This example cannot measure tissue composition or predict implant weight or a surgical outcome. Use it to explore the arithmetic. <a href="/articles/how-much-do-breasts-weigh/">See the worked examples and unit sources</a>.</p>
    <h2>Which measurements do you have?</h2>
    <p>For bust and underbust, <a href="/tools/breast-volume-calculator/">estimate volume</a>. With base radius and projection, use the <a href="/tools/breast-weight-calculator/">geometric weight model</a>. Each uses different assumptions. You can also <a href="/articles/what-does-500-cc-look-like/">picture a half liter</a>.</p>`
};

module.exports = function measurementPages({pages, prefix, navbar, footer, origin}) {
  function render(path, item, isArticle) {
    const {title, description, body} = item;
    const url = origin + path;
    const parent = isArticle ? '/articles/' : '/tools/';
    const label = isArticle ? 'The Fit Journal' : 'All calculators';
    const author = {'@type':'Organization', name:'Breast Calculator', url:origin+'/about/'};
    const illustration = origin + body.match(/<img src="([^"]+)"/)[1];
    const schema = {
      '@context':'https://schema.org', '@type':isArticle ? 'BlogPosting' : 'WebPage',
      headline:title, description, url, author, image:illustration, mainEntityOfPage:url, inLanguage:'en-US'
    };
    const byline = isArticle ? '<p class="journal-credit">By <a href="/about/">Breast Calculator</a> · Editorial review pending</p>' : '';
    pages.set(path, `${prefix}<title>${title}</title>
      <meta name="description" content="${description}"><link rel="canonical" href="${url}">
      <meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
      <meta property="og:image" content="${origin}/images/og-default.jpg"><meta property="og:url" content="${url}"><meta property="og:type" content="${isArticle?'article':'website'}">
      <script type="application/ld+json">${JSON.stringify(schema)}</script>
      <script src="/common.js" defer></script></head>${navbar}
      <main id="main-content" class="fit-reference"><article>
        <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="${parent}">${label}</a></nav>
        <h1>${title}</h1>${byline}${body}
      </article></main>${footer}`);
  }
  render(route, tool, false);
  for (const article of articles) render('/articles/'+article.slug+'/', article, true);
};
