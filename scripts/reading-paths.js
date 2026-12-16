'use strict';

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
  [/^breast-volume$/, 'Have a base width and projection?', 'tools/breast-weight-calculator', 'Estimate weight in pounds and grams'],
  [/^tools\/length-converter/, 'Measuring for a bra?', 'how-to-measure-bra-size', 'Check where to place the tape'],
  [/^article\/breast-volume-guide/, 'Have your measurements ready?', 'tools/breast-volume-calculator', 'Estimate volume and review the limits'],
  [/^article\/(bra-sister|band-bra)|^guide\/half-cup/, 'Cups fit but the band feels wrong?', 'tools/sister-size-calculator', 'Find a nearby band with similar cup room'],
  [/^article\/(cups-bra|bra-cup-gaps|underwire)/, 'Still getting gaps or pinching?', 'guide/bra-fit-by-shape', 'Compare cup depth and wire shapes'],
  [/^article\/(buying-a-bra|sports-bra)|^sports-bra-guide|^best-/, 'Trying two bras in the same size?', 'tools/bra-comparison', 'Record the differences side by side'],
  [/^article\/measure-heavy|^how-to-measure/, 'Have both measurements?', 'bra-size-calculator', 'Calculate a starting bra size'],
  [/^article\/(d-plus|large-bust)|^specials\/why-d-cup/, 'Checking a larger cup label?', 'tools/bra-size-converter', 'Compare the label in three sizing systems'],
  [/^article\/(straps|special-bra|how-to-tell|why-80)|^guide\/(no-underwire|comfortable|bra-fit)|^bra-buying-guide/, 'Something still feels off?', 'tools/bra-fit-checker', 'Check the band, cups and straps separately'],
  [/^bra-size-guide\/compare\/.+\-vs-/, 'Have both bras with you?', 'tools/bra-comparison', 'Compare the fit of the two bras you own']
];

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
  const action = actions.find(([pattern])=>pattern.test(slug));
  if (!action) return html;
  const [,question,route,label] = action;
  const next = `<div class="reading-path">${question} <a href="/${route}/">${label}</a></div>`;
  return html.replace('</main>', next+'</main>');
};
