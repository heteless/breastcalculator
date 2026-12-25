/* Interactive Side-by-Side Bra Size & Cup Projection Slider Visualizer.
 * Pure client-side SVG + vanilla JS. Illustrative geometric approximations only.
 */
(() => {
  'use strict';
  const root = document.querySelector('[data-bra-visualizer]');
  if (!root || !window.BraCalculator) return;

  const api = window.BraCalculator;
  const CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J'];
  const JP_CUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
  const BANDS = [28, 30, 32, 34, 36, 38, 40, 42, 44];

  // Illustrative per-cup volume approximation (cc) scaled by band & cup step
  function estimateCc(band, cupIdx) {
    const baseAt32 = [130, 180, 240, 310, 390, 480, 590, 710, 850, 1000, 1170];
    const base = baseAt32[Math.max(0, Math.min(CUPS.length - 1, cupIdx))] || 390;
    const bandShift = Math.pow(1.13, (band - 32) / 2);
    return Math.round(base * bandShift / 10) * 10;
  }

  // Approximate cup profile dimensions (cm) from volume cc & projection ratio (0.35 shallow .. 0.65 deep)
  function cupDims(cc, ratio) {
    // Half-ellipsoid proxy: V ≈ (2/3) * pi * (w/2)^2 * d, with d = ratio * w
    const w = Math.cbrt((6 * cc) / (Math.PI * Math.max(0.25, ratio)));
    const d = ratio * w;
    return { widthCm: w, depthCm: d };
  }

  function labelsFor(band, cupIdx) {
    const usCup = CUPS[cupIdx] || 'D';
    const conv = api.getSisterSizeConversion(band, usCup);
    const euBand = Number(String(conv.eu).replace(/\D+/g, '')) || Math.round(band * 2.54 / 5) * 5;
    const jpCup = JP_CUPS[cupIdx] || usCup;
    return { us: conv.us, uk: conv.uk, eu: conv.eu, fr: conv.fr, au: conv.au, jp: euBand + jpCup };
  }

  const els = {
    aBand: root.querySelector('[data-viz-a-band]'),
    aCup: root.querySelector('[data-viz-a-cup]'),
    bBand: root.querySelector('[data-viz-b-band]'),
    bCup: root.querySelector('[data-viz-b-cup]'),
    proj: root.querySelector('[data-viz-proj]'),
    svg: root.querySelector('[data-viz-svg]'),
    summary: root.querySelector('[data-viz-summary]'),
    aTag: root.querySelector('[data-viz-a-label]'),
    bTag: root.querySelector('[data-viz-b-label]'),
    projTag: root.querySelector('[data-viz-proj-label]'),
    copyBtn: root.querySelector('[data-viz-copy]'),
    copyMsg: root.querySelector('[data-viz-copy-msg]')
  };

  function elSvg(tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  }

  function parseSizeToken(tok) {
    const m = String(tok || '').trim().toUpperCase().match(/^(28|3[02468]|4[024])(AA|A|B|C|D|DD|DDD|G|H|I|J)$/);
    if (!m) return null;
    return { bandIdx: BANDS.indexOf(Number(m[1])), cupIdx: CUPS.indexOf(m[2]) };
  }

  function applyHash() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h.includes('=')) return;
    const p = new URLSearchParams(h);
    const a = parseSizeToken(p.get('a'));
    const b = parseSizeToken(p.get('b'));
    const pr = Number(p.get('p'));
    if (a && a.bandIdx >= 0 && a.cupIdx >= 0) {
      els.aBand.value = String(a.bandIdx);
      els.aCup.value = String(a.cupIdx);
    }
    if (b && b.bandIdx >= 0 && b.cupIdx >= 0) {
      els.bBand.value = String(b.bandIdx);
      els.bCup.value = String(b.cupIdx);
    }
    if (Number.isFinite(pr) && pr >= 0.35 && pr <= 0.65) {
      els.proj.value = pr.toFixed(2);
    }
  }

  function buildShareUrl(bA, cA, bB, cB, ratio) {
    return `${location.origin}${location.pathname}#a=${bA}${CUPS[cA]}&b=${bB}${CUPS[cB]}&p=${ratio.toFixed(2)}`;
  }

  function render(syncHash) {
    const bA = BANDS[Number(els.aBand.value)] || 32;
    const cA = Number(els.aCup.value) || 0;
    const bB = BANDS[Number(els.bBand.value)] || 34;
    const cB = Number(els.bCup.value) || 0;
    const ratio = Number(els.proj.value) || 0.5;
    if (syncHash && typeof history.replaceState === 'function') {
      try { history.replaceState(null, '', `#a=${bA}${CUPS[cA]}&b=${bB}${CUPS[cB]}&p=${ratio.toFixed(2)}`); } catch {}
    }

    const ccA = estimateCc(bA, cA);
    const ccB = estimateCc(bB, cB);
    const dA = cupDims(ccA, ratio);
    const dB = cupDims(ccB, ratio);
    const lA = labelsFor(bA, cA);
    const lB = labelsFor(bB, cB);
    const wAoz = (ccA * 0.94) / 28.3495;
    const wBoz = (ccB * 0.94) / 28.3495;

    els.aTag.textContent = `${lA.us} (UK ${lA.uk} · EU ${lA.eu} · JP ${lA.jp})`;
    els.bTag.textContent = `${lB.us} (UK ${lB.uk} · EU ${lB.eu} · JP ${lB.jp})`;
    els.projTag.textContent = `${ratio.toFixed(2)} (${ratio < 0.44 ? 'Shallow' : ratio > 0.56 ? 'Projected' : 'Balanced'})`;

    // Clear and draw crisp dual-panel SVG (Side Profile Overlay + Top Width/Depth)
    const svg = els.svg;
    svg.replaceChildren();
    const W = 680, H = 290;
    const pxPerCm = 11.2;

    // Background plate
    svg.appendChild(elSvg('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: '#fffaf5', stroke: '#eadad0' }));

    // Left panel: Side Projection Overlay
    const baseLineX = 95, midY = 148;
    svg.appendChild(elSvg('text', { x: 34, y: 30, fill: '#8f4a53', 'font-size': 11, 'font-weight': 700, 'letter-spacing': '0.1em' })).textContent = 'SIDE PROJECTION OVERLAY (SAME SCALE)';
    svg.appendChild(elSvg('line', { x1: baseLineX, y1: 52, x2: baseLineX, y2: 245, stroke: '#b99f90', 'stroke-width': 2 }));
    svg.appendChild(elSvg('text', { x: baseLineX - 8, y: 262, fill: '#755b4d', 'font-size': 10, 'text-anchor': 'end' })).textContent = 'Chest wall';

    function drawSideArc(dims, stroke, fill, dash) {
      const rx = Math.min(200, dims.depthCm * pxPerCm);
      const ry = Math.min(92, (dims.widthCm * pxPerCm) * 0.52);
      const p = elSvg('path', {
        d: `M ${baseLineX} ${midY - ry} C ${baseLineX + rx * 0.92} ${midY - ry * 0.65}, ${baseLineX + rx * 1.15} ${midY + ry * 0.35}, ${baseLineX} ${midY + ry}`,
        fill, stroke, 'stroke-width': 2.6,
        ...(dash ? { 'stroke-dasharray': dash } : {})
      });
      svg.appendChild(p);
    }
    drawSideArc(dB, '#c49a73', 'rgba(196,154,115,0.20)', '6 4');
    drawSideArc(dA, '#8f4a53', 'rgba(143,74,83,0.18)', '');

    // Legend
    svg.appendChild(elSvg('rect', { x: 34, y: 266, width: 12, height: 10, rx: 2, fill: 'rgba(143,74,83,0.45)', stroke: '#8f4a53' }));
    svg.appendChild(elSvg('text', { x: 52, y: 275, fill: '#32241e', 'font-size': 11, 'font-weight': 600 })).textContent = `A: ${lA.us} (~${ccA} cc)`;
    svg.appendChild(elSvg('rect', { x: 185, y: 266, width: 12, height: 10, rx: 2, fill: 'rgba(196,154,115,0.45)', stroke: '#c49a73' }));
    svg.appendChild(elSvg('text', { x: 203, y: 275, fill: '#5d463a', 'font-size': 11, 'font-weight': 600 })).textContent = `B: ${lB.us} (~${ccB} cc)`;

    // Divider
    svg.appendChild(elSvg('line', { x1: 350, y1: 24, x2: 350, y2: 266, stroke: '#eadad0', 'stroke-dasharray': '4 4' }));

    // Right panel: Band Circumference & Cup Footprint Bars
    svg.appendChild(elSvg('text', { x: 374, y: 30, fill: '#8f4a53', 'font-size': 11, 'font-weight': 700, 'letter-spacing': '0.1em' })).textContent = 'BAND & NOMINAL BUST (INCHES)';
    const bustA = bA + cA;
    const bustB = bB + cB;
    const barMaxW = 240;
    const scaleIn = barMaxW / 56;
    const rows = [
      { y: 66, lbl: `${lA.us} Band`, val: bA, color: '#8f4a53' },
      { y: 104, lbl: `${lA.us} Bust`, val: bustA, color: '#b8717a' },
      { y: 162, lbl: `${lB.us} Band`, val: bB, color: '#c49a73' },
      { y: 200, lbl: `${lB.us} Bust`, val: bustB, color: '#d8b796' }
    ];
    for (const r of rows) {
      svg.appendChild(elSvg('text', { x: 374, y: r.y + 15, fill: '#4f3a31', 'font-size': 11, 'font-weight': 600 })).textContent = r.lbl;
      svg.appendChild(elSvg('rect', { x: 452, y: r.y, width: barMaxW, height: 22, rx: 6, fill: '#f3e7de' }));
      svg.appendChild(elSvg('rect', { x: 452, y: r.y, width: Math.min(barMaxW, r.val * scaleIn), height: 22, rx: 6, fill: r.color }));
      svg.appendChild(elSvg('text', { x: 458 + Math.min(barMaxW - 36, r.val * scaleIn), y: r.y + 15, fill: '#32241e', 'font-size': 11, 'font-weight': 700 })).textContent = `${r.val}"`;
    }
    svg.appendChild(elSvg('text', { x: 374, y: 256, fill: '#6b564c', 'font-size': 10.5 })).textContent = `Illustrative volume: 0.94 g/cc density · Depth ratio: ${ratio.toFixed(2)}`;

    // Summary Table
    const dCc = ccB - ccA;
    const dOz = wBoz - wAoz;
    const dBand = bB - bA;
    const dBust = bustB - bustA;
    els.summary.replaceChildren();
    const table = document.createElement('table');
    table.className = 'data-table';
    table.innerHTML =
      `<thead><tr><th scope="col">Metric</th><th scope="col">Size A (${lA.us})</th><th scope="col">Size B (${lB.us})</th><th scope="col">Difference (B &minus; A)</th></tr></thead>` +
      `<tbody>` +
      `<tr><th scope="row">Band Label</th><td>${bA} in (${(bA * 2.54).toFixed(1)} cm)</td><td>${bB} in (${(bB * 2.54).toFixed(1)} cm)</td><td>${dBand >= 0 ? '+' : ''}${dBand} in</td></tr>` +
      `<tr><th scope="row">Nominal Bust</th><td>${bustA} in</td><td>${bustB} in</td><td>${dBust >= 0 ? '+' : ''}${dBust} in</td></tr>` +
      `<tr><th scope="row">Est. Cup Volume</th><td>~${ccA} cc</td><td>~${ccB} cc</td><td>${dCc >= 0 ? '+' : ''}${dCc} cc</td></tr>` +
      `<tr><th scope="row">Est. Weight / Side</th><td>~${wAoz.toFixed(1)} oz (${Math.round(ccA * 0.94)} g)</td><td>~${wBoz.toFixed(1)} oz (${Math.round(ccB * 0.94)} g)</td><td>${dOz >= 0 ? '+' : ''}${dOz.toFixed(1)} oz</td></tr>` +
      `<tr><th scope="row">UK / EU / JP</th><td>${lA.uk} · ${lA.eu} · ${lA.jp}</td><td>${lB.uk} · ${lB.eu} · ${lB.jp}</td><td>Depth ratio ${ratio.toFixed(2)}</td></tr>` +
      `</tbody>`;
    els.summary.append(table);
  }

  applyHash();
  for (const el of [els.aBand, els.aCup, els.bBand, els.bCup, els.proj]) {
    el.addEventListener('input', () => render(true));
  }
  els.copyBtn?.addEventListener('click', async () => {
    const bA = BANDS[Number(els.aBand.value)], cA = Number(els.aCup.value);
    const bB = BANDS[Number(els.bBand.value)], cB = Number(els.bCup.value);
    const ratio = Number(els.proj.value) || 0.5;
    const url = buildShareUrl(bA, cA, bB, cB, ratio);
    const text = `Bra Size Comparison (${bA}${CUPS[cA]} ~${estimateCc(bA, cA)}cc vs ${bB}${CUPS[cB]} ~${estimateCc(bB, cB)}cc): ${url}`;
    try {
      await navigator.clipboard.writeText(text);
      els.copyMsg.textContent = 'Comparison link copied ✓';
      setTimeout(() => { els.copyMsg.textContent = ''; }, 2200);
    } catch {
      els.copyMsg.textContent = url;
    }
  });
  render(false);
})();
