/* Shared by Node during the static build and by the optional comparison controls. */
(function () {
  'use strict';
  const cups = ['AA','A','B','C','D','DD','DDD','G','H'];
  const n = x => Number(x.toFixed(3));
  const text = (x, y, size, value, bold = false) =>
    `<text x="${x}" y="${y}" font-size="${size}"${bold ? ' font-weight="700"' : ''}>${value}</text>`;

  // V = 2*pi*heightRadius*widthRadius*depth/3. Wider example cuts
  // trade depth for width, leaving the requested volume unchanged.
  function model(cc, band) {
    const radius = Math.cbrt(3 * cc / (2 * Math.PI * 1.12 * .76));
    return { height: radius, width: radius * 1.12 * band / 34, depth: radius * .76 * 34 / band };
  }

  function profile(center, dims, scale, name, cc) {
    const h = n(dims.height * scale), w = n(dims.width * scale), d = n(dims.depth * scale);
    const x = center + 2, y = 225 - h;
    const edge = `M0 ${-h}A${d} ${h} 0 0 1 0 ${h}`;
    return `<g stroke="#282826" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" fill="none">
      <g transform="translate(${x} ${y})">
        <path d="M-93 ${h-61} Q-25 ${h-65} 0 ${-h} V${h} L-93 ${h-12}Z" fill="url(#stitch)"/>
        <path d="M-93 ${h-54} Q-20 ${h-55} 0 ${-h+10} M-93 ${h-19}L0 ${h-7}" stroke-width="1.5"/>
        <path d="M-70 ${h-63}L-69 ${h-10} M-64 ${h-64}L-63 ${h-9}" stroke-width="1.3"/>
        <path d="M0 ${-h}l-9 -28h-9l9 35" fill="#efeeea"/>
        <path d="${edge}Z" fill="#eeeFEB" aria-label="${name} side profile, ${cc} cc"/>
        <path d="M0 ${h*.17} Q${d*.44} ${h*.09} ${d} 0 M${d*.48} ${h*.09} Q${d*.68} ${h*.64} 0 ${h}" stroke-width="1.7"/>
        <path d="${edge}" transform="scale(.92 .93)" stroke-dasharray="3 4" stroke-width="1.4"/>
        <path d="M-5 ${-h+4}V${h-2} M-10 ${-h+17}V${h-3}" stroke-width="1.5"/>
      </g>
      <g transform="translate(${center} 365)">
        <ellipse rx="${w}" ry="${h}" fill="#eeefeb" aria-label="${name} top view, cup resting on its base"/>
        <ellipse rx="${w*.925}" ry="${h*.925}" stroke-dasharray="3 4" stroke-width="1.4"/>
        <path d="M${-w} 0 Q0 ${h*.29} ${w} 0 M0 ${h*.145} Q${w*.22} ${h*.6} 0 ${h}" stroke-width="1.8"/>
        <path d="M${-w-9} 0 H${w+9} M0 ${-h-7} V${h+7}" stroke="#6b6a64" stroke-width="1.2" stroke-dasharray="9 5 2 5"/>
      </g>
    </g>${text(center, 42, 35, name, true)}${text(center, 261, 28, cc+' cc', true)}`;
  }

  function comparison({cupLeft, cupRight, volumeCcLeft: a, volumeCcRight: b, bandSize, bandRight = bandSize}) {
    if (![cupLeft,cupRight].every(c => cups.includes(c)) ||
        ![a,b,bandSize,bandRight].every(Number.isInteger) || Math.min(a,b)<50 || Math.max(a,b)>3000 ||
        Math.min(bandSize,bandRight)<28 || Math.max(bandSize,bandRight)>44) throw Error('Invalid comparison');
    const left = bandSize + cupLeft, right = bandRight + cupRight;
    const l = model(a,bandSize), r = model(b,bandRight);
    const scale = Math.min(72 / Math.max(l.height,r.height), 93 / Math.max(l.width,r.width));
    const inch = n(scale * 2.54);
    const delta = b-a, pounds = delta * .94 / 453.59237;
    const sign = delta>0 ? '+' : '';
    const bust = bandRight + cups.indexOf(cupRight) - bandSize - cups.indexOf(cupLeft);
    const title = `${left} vs ${right} cup size comparison chart`;
    const desc = `Example per cup: ${left} at ${a} cc and ${right} at ${b} cc. Right minus left: ${delta} cc, ${pounds.toFixed(2)} lb at 0.94 g/cc. Chart bust difference: ${bust} in. Side and top views share a scale. Volumes are illustrative.`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="458" viewBox="0 0 640 458" role="img" aria-labelledby="chart-title chart-info">
      <title id="chart-title">${title}</title><desc id="chart-info">${desc}</desc>
      <defs><pattern id="stitch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#b3b3ad" stroke-width="1.2"/></pattern></defs>
      <rect width="640" height="458" fill="#fdfcf9"/>
      <g fill="#2c2c29" font-family="Arial,sans-serif" text-anchor="middle">
        <path d="M23 225H209M431 225H617M24 279H616" stroke="#b6b5af" stroke-width="1.4"/>
        ${profile(116,l,scale,left,a)}${profile(524,r,scale,right,b)}
        ${text(320,40,24,'Example',true)}
        ${text(320,74,23,'Side view')}
        ${text(320,118,23,'Δ Volume')}${text(320,150,30,sign+delta+' cc',true)}
        ${text(320,187,23,'Δ Weight')}${text(320,218,29,sign+pounds.toFixed(2)+' lb',true)}
        ${text(320,258,23,'Bust '+(bust>0?'+':'')+bust+' in')}
        ${text(320,342,23,'Top view')}
        <path d="M${320-inch/2} 388v-14m0 7h${inch}m0 -7v14" stroke="#282826" stroke-width="2.5" aria-label="One inch at model scale"/>
        ${text(320,419,23,'1 inch')}
      </g></svg>`;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { comparison, model, cups };
    return;
  }
  document.querySelectorAll('[data-cup-chart]').forEach(root => {
    const controls = root.querySelector('form');
    const img = root.querySelector('img');
    const defaultImage = img.cloneNode();
    const panel = root.querySelector('[data-drawing]');
    const pair = controls.elements.pair;
    const read = () => JSON.parse(pair ? pair.value : root.dataset.cupChart);
    const output = root.querySelector('output');
    const {left, right} = controls.elements;
    function update() {
      const data = read();
      if (!left.validity.valid || !right.validity.valid) {
        output.textContent = 'Enter whole numbers from 50 to 3,000 cc to update the chart.';
        return;
      }
      data.volumeCcLeft = left.valueAsNumber;
      data.volumeCcRight = right.valueAsNumber;
      panel.innerHTML = comparison(data);
      output.textContent = panel.querySelector('desc').textContent;
    }
    function selectPair() {
      const data = read();
      left.value = data.volumeCcLeft;
      right.value = data.volumeCcRight;
      root.querySelector('[data-left]').textContent = data.bandSize + data.cupLeft;
      root.querySelector('[data-right]').textContent = (data.bandRight || data.bandSize) + data.cupRight;
      if (pair) root.querySelector('[data-guide]').href = pair.selectedOptions[0].dataset.href;
    }
    controls.addEventListener('input', event => {
      if (event.target === pair) selectPair();
      update();
    });
    controls.addEventListener('submit', event => { event.preventDefault(); update(); });
    controls.addEventListener('reset', () => {
      if (pair) pair.selectedIndex = 0;
      selectPair();
      panel.replaceChildren(defaultImage.cloneNode());
      output.textContent = '';
    });
    controls.hidden = false;
    if (pair) root.querySelector('[data-guide]').hidden = false;
  });
})();
