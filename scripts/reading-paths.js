'use strict';

const { getSisterSizeConversion } = require('../assets/bra-calculator');

// 同一问题的解释页和操作页相互连接，不为同义词另建页面。
const actions = [
  [/^article\/us-vs-uk/, 'Shopping across countries?', 'tools/bra-size-converter', 'Convert your tag to US, UK and EU sizes'],
  [/^tools\/bra-size-converter/, 'Not sure which letter comes after DD?', 'article/us-vs-uk-bra-sizes', 'Compare US and UK cup sequences'],
  [/^tools\/bra-fit-checker/, 'The size looks right but the cup still gaps?', 'guide/bra-fit-by-shape', 'Match the fit problem to a cup shape'],
  [/^tools\/bra-comparison/, 'Deciding between two size labels?', 'bra-size-pairs', 'Compare band length and cup capacity'],
  [/^tools\/sister-size-calculator/, 'Want to understand the trade-off?', 'article/bra-sister-sizes-explained', 'See why cup letters change with the band'],
  [/^tools\/breast-volume-calculator/, 'Interpreting a volume estimate?', 'article/breast-volume-guide', 'Read what the estimate can and cannot tell you'],
  [/^tools\/breast-shape-calculator/, 'Choosing a different cut?', 'guide/bra-fit-by-shape', 'Compare shape and wire placement'],
  [/^tools\/breast-weight-calculator/, 'Have bust and underbust measurements instead?', 'tools/breast-volume-calculator', 'Estimate volume in cc and mL'],
  [/^tools\/sports-bra-size-calculator/, 'Comparing compression vs. encapsulation support?', 'sports-bra-guide', 'Read the full sports bra engineering guide'],
  [/^tools\/plus-size-bra-calculator/, 'Looking for full-bust support engineering?', 'specials/why-d-cup-support', 'Read why band tension carries full-bust support'],
  [/^breast-volume$/, 'Have a base width and projection?', 'tools/breast-weight-calculator', 'Estimate weight in pounds and grams'],
  [/^tools\/length-converter/, 'Measuring for a bra?', 'how-to-measure-bra-size', 'Check where to place the tape'],
  [/^article\/breast-volume-guide/, 'Have your measurements ready?', 'tools/breast-volume-calculator', 'Estimate volume and review the limits'],
  [/^article\/(bra-sister|band-bra)|^guide\/half-cup/, 'Cups fit but the band feels wrong?', 'tools/sister-size-calculator', 'Find a nearby band with similar cup room'],
  [/^article\/(cups-bra|bra-cup-gaps|underwire)/, 'Still getting gaps or pinching?', 'guide/bra-fit-by-shape', 'Compare cup depth and wire shapes'],
  [/^article\/(buying-a-bra|sports-bra)|^sports-bra-guide|^best-/, 'Trying two bras in the same size?', 'tools/bra-comparison', 'Record the differences side by side'],
  [/^article\/measure-heavy|^how-to-measure/, 'Have both measurements?', 'bra-size-calculator', 'Calculate a starting bra size'],
  [/^article\/(d-plus|large-bust)|^specials\/why-d-cup/, 'Checking a larger cup label?', 'tools/plus-size-bra-calculator', 'Open the Plus-Size & Full-Bust Bra Calculator'],
  [/^article\/(straps|special-bra|how-to-tell|why-80)|^guide\/(no-underwire|comfortable|bra-fit)|^bra-buying-guide/, 'Something still feels off?', 'tools/bra-fit-checker', 'Check the band, cups and straps separately'],
  [/^bra-size-guide\/compare\/.+\-vs-/, 'Have both bras with you?', 'tools/bra-comparison', 'Compare the fit of the two bras you own']
];

function injectSizeGuideEnhancements(html, slug) {
  const m = slug.match(/^bra-size-guide\/(\d{2})([a-z]{1,3})$/);
  if (!m) return html;
  const band = Number(m[1]);
  const cup = m[2].toUpperCase();
  if (band < 28 || band > 44 || band % 2 !== 0) return html;
  const conv = getSisterSizeConversion(band, cup);
  if (!conv) return html;
  const sizeLabel = band + cup;
  if (html.includes('<div class="guide-grid">') && !html.includes('bc-intl-card')) {
    const intlCard =
      '<div class="guide-card bc-intl-card">' +
      '<h4>International labels &amp; tools</h4>' +
      '<div class="table-wrap"><table class="data-table"><tbody>' +
      `<tr><th scope="row">UK / EU</th><td>UK ${conv.uk} · EU ${conv.eu}</td></tr>` +
      `<tr><th scope="row">FR / AU</th><td>FR ${conv.fr} · AU ${conv.au}</td></tr>` +
      `<tr><th scope="row">Volume &amp; Weight</th><td><a href="/tools/breast-volume-calculator/">Estimate cc</a> · <a href="/tools/breast-weight-calculator/">Estimate lbs/g</a></td></tr>` +
      '</tbody></table></div>' +
      `<a href="/tools/bra-fit-checker/#${sizeLabel}">Check ${sizeLabel} fit issues &rarr;</a>` +
      '</div>';
    html = html.replace(
      /(<div class="guide-grid">[\s\S]*?<a href="\/article\/bra-sister-sizes-explained\/">How sister sizing works<\/a>\s*<\/div>\s*)(<\/div>)/,
      '$1' + intlCard + '$2'
    );
  }
  if (!html.includes('bc-journey-strip')) {
    const strip =
      `<section class="bc-journey-strip" aria-label="Continue your ${sizeLabel} fit check">` +
      `<p class="bc-journey-kicker">Continue Your ${sizeLabel} Fit Check</p>` +
      '<div class="bc-journey-links">' +
      `<a href="/bra-size-calculator/"><strong>Recalculate Your Size &rarr;</strong><span>Verify ${sizeLabel} from fresh tape measurements</span></a>` +
      `<a href="/tools/breast-volume-calculator/"><strong>Volume (cc) &amp; Weight &rarr;</strong><span>Visualize cubic centimeters &amp; estimate weight in lbs/g</span></a>` +
      `<a href="/tools/bra-fit-checker/#${sizeLabel}"><strong>Diagnose ${sizeLabel} Fit Issues &rarr;</strong><span>Fix band ride-up, gaping cups, or upper-cup bulge</span></a>` +
      '</div></section>';
    html = html.replace('</main>', strip + '</main>');
  }
  return html;
}

function injectComparisonJourney(html, slug) {
  if (!/^bra-size-guide\/compare\/.+/.test(slug) || html.includes('bc-journey-strip')) return html;
  const strip =
    '<section class="bc-journey-strip" aria-label="Next fitting tools">' +
    '<p class="bc-journey-kicker">Explore More Sizing Tools</p>' +
    '<div class="bc-journey-links">' +
    '<a href="/bra-size-calculator/"><strong>Bra Size Calculator &rarr;</strong><span>Find your starting band &amp; cup in US, UK, EU, FR &amp; AU</span></a>' +
    '<a href="/tools/breast-weight-calculator/"><strong>Breast Weight Calculator &rarr;</strong><span>Estimate weight in pounds, ounces, grams &amp; kg</span></a>' +
    '<a href="/tools/breast-volume-calculator/"><strong>Breast Volume Visualizer &rarr;</strong><span>Compare cubic centimeters (cc) and mL visually</span></a>' +
    '</div></section>';
  return html.replace('</main>', strip + '</main>');
}

module.exports = function readingPaths(html,rel) {
  const slug = rel.replace(/\/index\.html$/, '');
  if (/^(article|wellness|specials)\//.test(slug) && !/aria-label="Table of contents"/i.test(html)) {
    const items = [];
    const updated = html.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi,(heading,attrs,body)=>{
      const text = body.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim().replace(/^\d+\.\d+\s+/,'').replace(/\s*\(#\d+\)$/,'');
      if (!text || /^(related|sources|references|recommended|more articles)/i.test(text)) return heading;
      const id = attrs.match(/\bid="([^"]+)"/)?.[1];
      const anchor = id || 'read-section-'+(items.length+1);
      items.push(`<li><a href="#${anchor}">${text}</a></li>`);
      return id ? heading : `<h2 id="${anchor}"${attrs}>${body}</h2>`;
    });
    if (items.length>=4) html = updated.replace(/<\/h1>\s*?(?:<!--[\s\S]*?-->\s*)?<p\b[^>]*>[\s\S]*?<\/p>/i,
      `$&<details class="reading-jumps"><summary>On this page (${items.length} sections)</summary><ol>${items.join('')}</ol></details>`);
  }
  html = injectSizeGuideEnhancements(html, slug);
  html = injectComparisonJourney(html, slug);
  const action = actions.find(([pattern])=>pattern.test(slug));
  if (!action) return html;
  const [,question,route,label] = action;
  const next = `<div class="reading-path">${question} <a href="/${route}/">${label}</a></div>`;
  return html.replace('</main>', next+'</main>');
};
