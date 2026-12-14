const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', 'bra-size-guide');
// 与主计算器的美码档位一致，AA 是最低档，不推算固定体积。
const cups = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H'];
const views = {
  front: ['Front view of a three-piece bra cup with adjustable straps and mesh wings', 'Follow the seams from the lower cup to the strap. A seam that cuts in while the rest of the cup wrinkles can indicate a shape mismatch.'],
  side: ['Side view of a bra showing the cup edge, mesh wing and wire channel', 'Check the wire channel at the base of the cup. If the band stays level but the wire slides down, try a deeper cup in the same size.']
};
function applyFitGuide(html, band, cup) {
  const i = cups.indexOf(cup);
  const size = `${band}${cup}`;
  const snug = `${band-2}${cups[i+1]}`;
  const loose = i ? `${band+2}${cups[i-1]}` : null;
  const link = s => fs.existsSync(path.join(root, s.toLowerCase(), 'index.html')) ? `<a href="/bra-size-guide/${s.toLowerCase()}/">${s}</a>` : s;
  const options = [[snug, 'Snugger band'], ...(loose ? [[loose, 'Looser band']] : [])];
  const rows = options.map(([s,label]) => `<tr><th scope="row">${link(s)}</th><td>${label}</td></tr>`).join('\n                  ');
  const step = i ? `${i} in (${Number((i*2.54).toFixed(2))} cm)` : 'Below the A cup step';
  const intro = i ? `In this US chart, ${size} pairs a ${band} band with a reference bust of ${band+i} inches. The ${i}-inch difference is measured around the body, not outward from the chest.` : `${size} is the smallest cup step on a ${band} band in this chart. Check the brand’s AA range before ordering, as cutoffs vary.`;
  const fit = `If the ${size} band rides up, try ${snug}. ` + (loose ? `If it feels tight but the cups fit, try ${loose}.` : 'For a looser band, check the brand’s smaller cup options.') + ' Sister sizes approximate cup capacity, not an identical fit.';
  const shape = `Two ${size} bras can fit differently. A wide, shallow cup spreads its capacity across a broader base than a narrow, deep cup. Neither projection nor tissue volume can be read from the label.`;
  const title = size === '32DD' ? '32DD Bra Size: Measurements &amp; Sister Sizes 30DDD and 34D' : `${size} Bra Size: Measurements, ${loose ? 'Sister Sizes &amp; Fit' : 'Fit &amp; Sizing Tips'}`;
  const desc = loose ? `What does ${size} mean? Compare a ${band}-inch band and ${band+i}-inch reference bust, then see when to try ${snug} or ${loose} and how to check cup fit.` : `Compare ${size} with ${band}A, check the band and cup edges, and see when a snugger ${snug} may fit better. AA sizing varies by brand.`;
  const view = i >= 4 ? 'side' : 'front';
  const [alt,tip] = views[view];
  let out = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta (?:property|name)="(?:og:|twitter:)?(title|description)" content=")[^"]*/g, (_,tag,k) => tag+(k==='title'?title:desc))
    .replace(/(<section class="size-guide-header">\s*<h1[^>]*>)[\s\S]*?(<\/h1>[\s\S]*?<p>)[\s\S]*?<\/p>/, (_,head,middle) => `${head}${title}${middle}${intro}</p>`)
    .replace(/(at a Glance\s*<\/h2>\s*)<p>[\s\S]*?<\/p>/, `$1<p>${fit}</p>`)
    .replace(/<div class="guide-grid">[\s\S]*?(?=\s*<\/section>)/, `<div class="guide-grid">
            <div class="guide-card">
              <h4>US chart reference</h4>
              <div class="table-wrap"><table class="data-table"><tbody>
                <tr><th scope="row">Fitted band</th><td>${band} in (${Math.round(band*2.54)} cm)</td></tr>
                ${i ? `<tr><th scope="row">Reference bust</th><td>${band+i} in (${Math.round((band+i)*2.54)} cm)</td></tr>` : '<tr><th scope="row">Reference bust</th><td>Check brand chart</td></tr>'}
                <tr><th scope="row">Cup step</th><td>${step}</td></tr>
              </tbody></table></div>
            </div>
            <div class="guide-card">
              <h4>Sister sizes</h4>
              <div class="table-wrap"><table class="data-table"><tbody>
                  ${rows}
              </tbody></table></div>
              <a href="/article/bra-sister-sizes-explained/">How sister sizing works</a>
            </div>
          </div>`)
    .replace(/(<h2>\s*What Does a [^<]+ Look Like\?\s*<\/h2>)[\s\S]*?(?=<\/section>)/i, `$1
          <p>${shape}</p>
          <figure class="editorial-figure">
            <img src="/assets/images/editorial/fit-${view}.svg" width="900" height="660" loading="lazy" decoding="async" alt="${alt}">
            <figcaption>${tip} Illustration only, not a scale model of ${size}.</figcaption>
          </figure>
          <p>${i ? `With a stable band, try ${link(`${band}${cups[i-1]}`)} for excess space or ${link(`${band}${cups[i+1]}`)} for overflow.` : `If the cup cuts in, compare ${link(`${band}A`)} before changing bands.`} If both sizes feel off, check <a href="/tools/breast-shape-calculator/">how shape affects cup fit</a>.</p>
        `);
  const answers = [shape,fit];
  let n = 0;
  out = out.replace(/("acceptedAnswer":\s*\{\s*"@type":\s*"Answer",\s*"text":\s*)"(?:[^"\\]|\\.)*"/g,(m,tag)=>n<2?tag+JSON.stringify(answers[n++]):m);
  n = 0;
  out = out.replace(/<div class="faq-answer">[\s\S]*?<\/div>/g,m=>n<2?`<div class="faq-answer">${answers[n++]}</div>`:m);
  if (!out.includes(`fit-${view}.svg`) || out.includes('projects approximately') || (out.match(/data-ad-slot/g)||[]).length !== (html.match(/data-ad-slot/g)||[]).length) throw Error(size);
  return out;
}
module.exports = applyFitGuide;
if (require.main === module) {
  for (const dir of fs.readdirSync(root)) {
    const match = /^(\d+)(aa|a|b|c|d|dd|ddd|g)$/.exec(dir);
    if (!match) continue;
    const file = path.join(root,dir,'index.html');
    const html = fs.readFileSync(file,'utf8');
    const updated = applyFitGuide(html, Number(match[1]), match[2].toUpperCase());
    if (updated !== html) fs.writeFileSync(file,updated);
  }
}
