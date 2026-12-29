/* Shared by Node during the static build and by the optional comparison controls. */
(function () {
  'use strict';
  const cups = ['AA','A','B','C','D','DD','DDD','G','H'];
  const n = x => Number(x.toFixed(3));
  const text = (x, y, size, value, bold = false) =>
    `<text x="${x}" y="${y}" font-size="${size}"${bold ? ' font-weight="700"' : ''}>${value}</text>`;

  // V = 2*pi*heightRadius*widthRadius*depth/3. Wider example cuts
  // trade depth for width, leaving the requested volume unchanged.
  function model(cc, band, projection = 0.5) {
    const p = Math.max(0.30, Math.min(0.72, Number(projection) || 0.5));
    const depthFactor = 0.76 * (p / 0.5);
    const widthFactor = 1.12 * Math.sqrt(0.5 / p);
    const radius = Math.cbrt(3 * cc / (2 * Math.PI * widthFactor * depthFactor));
    return { height: radius, width: radius * widthFactor * band / 34, depth: radius * depthFactor * 34 / band };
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

  function comparison({cupLeft, cupRight, volumeCcLeft: a, volumeCcRight: b, bandSize, bandRight = bandSize, projection = 0.5}) {
    if (![cupLeft,cupRight].every(c => cups.includes(c)) ||
        ![a,b,bandSize,bandRight].every(Number.isInteger) || Math.min(a,b)<50 || Math.max(a,b)>3000 ||
        Math.min(bandSize,bandRight)<28 || Math.max(bandSize,bandRight)>44) throw Error('Invalid comparison');
    const left = bandSize + cupLeft, right = bandRight + cupRight;
    const l = model(a,bandSize,projection), r = model(b,bandRight,projection);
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
  function everydayDelta(deltaCc) {
    const abs = Math.abs(deltaCc);
    if (abs < 25) return 'Nearly identical cup volume (true sister-size match)';
    if (abs < 75) return '≈ 1 medium egg (~55 mL) per side';
    if (abs < 125) return '≈ 1 small tangerine (~100 mL) per side';
    if (abs < 185) return '≈ 1 small apple (~150 mL) per side';
    if (abs < 260) return '≈ 1 large orange (~220 mL) per side';
    if (abs < 380) return '≈ 1 full soda can (~330 mL) per side';
    return '≈ ' + (abs / 240).toFixed(1) + ' US measuring cups per side';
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

    // Inject interactive 1:1 Projection Slider + Band Shift + Visualizer/Poll links
    const sliderBar = document.createElement('div');
    sliderBar.className = 'bc-cv-sliders';
    sliderBar.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.75rem;margin:.75rem 0 .4rem;padding:.85rem 1rem;border:1px solid #e6d6c8;border-radius:12px;background:#fffaf5;text-align:left';
    const baseData = read();
    const baseBand = baseData.bandSize;
    sliderBar.innerHTML =
      '<label style="display:flex;flex-direction:column;gap:4px;font-size:.82rem;font-weight:600;color:#3d2b24">' +
        '<span>Shape Projection: <strong data-proj-label style="color:#8f4a53">Balanced (0.50)</strong></span>' +
        '<input type="range" name="projection" min="0.32" max="0.70" step="0.02" value="0.50" aria-label="Adjust cup projection depth" style="accent-color:#8f4a53;min-height:28px;cursor:pointer"/>' +
        '<span style="display:flex;justify-content:space-between;font-size:.72rem;font-weight:400;color:#735b4f"><span>Shallow / Wide</span><span>Projected / Deep</span></span>' +
      '</label>' +
      '<label style="display:flex;flex-direction:column;gap:4px;font-size:.82rem;font-weight:600;color:#3d2b24">' +
        '<span>Band Scale Shift: <strong data-band-label style="color:#8f4a53">' + baseBand + ' band</strong></span>' +
        '<input type="range" name="bandShift" min="-4" max="6" step="2" value="0" aria-label="Shift band size proportionally" style="accent-color:#8f4a53;min-height:28px;cursor:pointer"/>' +
        '<span style="display:flex;justify-content:space-between;font-size:.72rem;font-weight:400;color:#735b4f"><span>Petite band</span><span>Fuller band</span></span>' +
      '</label>' +
      '<div style="grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.5rem;padding-top:.45rem;border-top:1px dashed #e2cfc1;font-size:.82rem;color:#5a453b">' +
        '<span data-equiv-note>Drag sliders to compare shallow vs. projected silhouettes live at 1:1 scale.</span>' +
        '<span style="display:inline-flex;flex-wrap:wrap;gap:.65rem">' +
          '<a data-viz-deep href="/tools/bra-size-visualizer/" style="color:#8f4a53;font-weight:700;text-decoration:underline">Open Full 1:1 Visualizer &rarr;</a>' +
          '<a data-poll-deep href="/tools/bra-size-visualizer/?create_poll=1" style="color:#5e3e36;font-weight:600;text-decoration:underline">Ask Friends (Fit Poll)</a>' +
        '</span>' +
      '</div>';
    controls.insertBefore(sliderBar, controls.firstChild);

    const projInput = sliderBar.querySelector('input[name="projection"]');
    const bandInput = sliderBar.querySelector('input[name="bandShift"]');
    const projLabel = sliderBar.querySelector('[data-proj-label]');
    const bandLabel = sliderBar.querySelector('[data-band-label]');
    const equivNote = sliderBar.querySelector('[data-equiv-note]');
    const vizDeep = sliderBar.querySelector('[data-viz-deep]');
    const pollDeep = sliderBar.querySelector('[data-poll-deep]');

    function syncDeepLinks(lCode, rCode, deltaCc) {
      const hash = '#a=' + encodeURIComponent(lCode) + '&b=' + encodeURIComponent(rCode);
      if (vizDeep) vizDeep.href = '/tools/bra-size-visualizer/' + hash;
      if (pollDeep) pollDeep.href = '/tools/bra-size-visualizer/?create_poll=1&a=' + encodeURIComponent(lCode) + '&b=' + encodeURIComponent(rCode) + hash;
      if (equivNote) equivNote.textContent = 'Visual Delta (' + lCode + ' vs ' + rCode + '): ' + everydayDelta(deltaCc);
    }

    function update() {
      const data = read();
      if (!left.validity.valid || !right.validity.valid) {
        output.textContent = 'Enter whole numbers from 50 to 3,000 cc to update the chart.';
        return;
      }
      const shift = Number(bandInput ? bandInput.value : 0) || 0;
      const bLeft = Math.max(28, Math.min(44, data.bandSize + shift));
      const bRight = Math.max(28, Math.min(44, (data.bandRight || data.bandSize) + shift));
      const proj = Number(projInput ? projInput.value : 0.5) || 0.5;
      const volScale = Math.pow(1.13, (bLeft - data.bandSize) / 2);
      const ccLeft = Math.max(50, Math.min(3000, Math.round(left.valueAsNumber * volScale)));
      const ccRight = Math.max(50, Math.min(3000, Math.round(right.valueAsNumber * volScale)));
      data.bandSize = bLeft;
      data.bandRight = bRight;
      data.volumeCcLeft = ccLeft;
      data.volumeCcRight = ccRight;
      data.projection = proj;
      const pTag = proj < 0.42 ? 'Shallow' : (proj > 0.58 ? 'Projected' : 'Balanced');
      if (projLabel) projLabel.textContent = pTag + ' (' + proj.toFixed(2) + ')';
      if (bandLabel) bandLabel.textContent = bLeft + (bRight !== bLeft ? ' / ' + bRight : '') + ' band';
      root.querySelector('[data-left]').textContent = bLeft + data.cupLeft;
      root.querySelector('[data-right]').textContent = bRight + data.cupRight;
      panel.innerHTML = comparison(data);
      output.textContent = panel.querySelector('desc').textContent;
      syncDeepLinks(bLeft + data.cupLeft, bRight + data.cupRight, ccRight - ccLeft);
    }
    function selectPair() {
      const data = read();
      left.value = data.volumeCcLeft;
      right.value = data.volumeCcRight;
      if (bandInput) bandInput.value = 0;
      if (projInput) projInput.value = 0.50;
      if (projLabel) projLabel.textContent = 'Balanced (0.50)';
      if (bandLabel) bandLabel.textContent = data.bandSize + (data.bandRight && data.bandRight !== data.bandSize ? ' / ' + data.bandRight : '') + ' band';
      const lCode = data.bandSize + data.cupLeft;
      const rCode = (data.bandRight || data.bandSize) + data.cupRight;
      root.querySelector('[data-left]').textContent = lCode;
      root.querySelector('[data-right]').textContent = rCode;
      syncDeepLinks(lCode, rCode, data.volumeCcRight - data.volumeCcLeft);
      if (pair) root.querySelector('[data-guide]').href = pair.selectedOptions[0].dataset.href;
    }
    syncDeepLinks(baseData.bandSize + baseData.cupLeft, (baseData.bandRight || baseData.bandSize) + baseData.cupRight, baseData.volumeCcRight - baseData.volumeCcLeft);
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
