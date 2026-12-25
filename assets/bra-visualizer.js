/* Interactive Side-by-Side Breast Size & cc Volume Comparison Visualizer.
 * Pure client-side Inline SVG + vanilla JS. Aligned with sister-size curve (0.94 g/cc).
 */
(() => {
  'use strict';
  const root = document.querySelector('[data-bra-visualizer]');
  if (!root || !window.BraCalculator) return;

  const api = window.BraCalculator;
  const CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J'];
  const JP_CUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K'];
  const BANDS = [28, 30, 32, 34, 36, 38, 40, 42, 44];
  const ANCHORS = [
    [0, 70], [1, 100], [2, 140], [3, 185], [4, 240], [5, 310], [6, 390],
    [7, 480], [8, 590], [9, 710], [10, 850], [11, 1000], [12, 1170],
    [13, 1360], [14, 1560]
  ];
  const DENSITY = 0.94;
  const G_PER_LB = 453.59237;

  function estimateCc(band, cupIdx) {
    const s = (band - 28) / 2 + cupIdx;
    if (s <= ANCHORS[0][0]) return Math.max(40, Math.round(ANCHORS[0][1] + (s - ANCHORS[0][0]) * 30));
    for (let i = 0; i < ANCHORS.length - 1; i++) {
      const [x0, y0] = ANCHORS[i], [x1, y1] = ANCHORS[i + 1];
      if (s <= x1) return Math.round(y0 + ((s - x0) / (x1 - x0)) * (y1 - y0));
    }
    const [xl, yl] = ANCHORS[ANCHORS.length - 1];
    return Math.round(yl + (s - xl) * 210);
  }

  function cupDims(cc, ratio) {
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
    aCc: root.querySelector('[data-viz-a-cc]'),
    bCc: root.querySelector('[data-viz-b-cc]'),
    sizePanels: root.querySelector('[data-viz-size-panels]'),
    ccPanels: root.querySelector('[data-viz-cc-panels]'),
    modeSize: root.querySelector('[data-viz-mode="size"]'),
    modeCc: root.querySelector('[data-viz-mode="cc"]'),
    proj: root.querySelector('[data-viz-proj]'),
    svg: root.querySelector('[data-viz-svg]'),
    summary: root.querySelector('[data-viz-summary]'),
    aTag: root.querySelector('[data-viz-a-label]'),
    bTag: root.querySelector('[data-viz-b-label]'),
    aCcTag: root.querySelector('[data-viz-a-cc-label]'),
    bCcTag: root.querySelector('[data-viz-b-cc-label]'),
    projTag: root.querySelector('[data-viz-proj-label]'),
    relation: root.querySelector('[data-viz-relation]'),
    previewNote: root.querySelector('[data-viz-preview-note]'),
    copyBtn: root.querySelector('[data-viz-copy]'),
    copyMsg: root.querySelector('[data-viz-copy-msg]')
  };

  let mode = 'size';
  let userTouched = false;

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

  function setMode(next) {
    mode = next === 'cc' ? 'cc' : 'size';
    if (els.sizePanels) els.sizePanels.hidden = mode === 'cc';
    if (els.ccPanels) els.ccPanels.hidden = mode !== 'cc';
    if (els.modeSize) {
      els.modeSize.setAttribute('aria-pressed', String(mode === 'size'));
      els.modeSize.style.background = mode === 'size' ? '#8f4a53' : 'transparent';
      els.modeSize.style.color = mode === 'size' ? '#fff' : '#4f3a31';
    }
    if (els.modeCc) {
      els.modeCc.setAttribute('aria-pressed', String(mode === 'cc'));
      els.modeCc.style.background = mode === 'cc' ? '#8f4a53' : 'transparent';
      els.modeCc.style.color = mode === 'cc' ? '#fff' : '#4f3a31';
    }
  }

  function applyHash() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h.includes('=')) return;
    const p = new URLSearchParams(h);
    if (p.get('mode') === 'cc' && els.aCc && els.bCc) {
      setMode('cc');
      const ca = Number(p.get('cca')), cb = Number(p.get('ccb'));
      if (Number.isFinite(ca) && ca >= 100 && ca <= 1200) els.aCc.value = String(ca);
      if (Number.isFinite(cb) && cb >= 100 && cb <= 1200) els.bCc.value = String(cb);
    } else {
      const a = parseSizeToken(p.get('a'));
      const b = parseSizeToken(p.get('b'));
      if (a && a.bandIdx >= 0 && a.cupIdx >= 0) {
        els.aBand.value = String(a.bandIdx);
        els.aCup.value = String(a.cupIdx);
      }
      if (b && b.bandIdx >= 0 && b.cupIdx >= 0) {
        els.bBand.value = String(b.bandIdx);
        els.bCup.value = String(b.cupIdx);
      }
    }
    const pr = Number(p.get('p'));
    if (Number.isFinite(pr) && pr >= 0.35 && pr <= 0.65) els.proj.value = pr.toFixed(2);
  }

  function render(syncHash) {
    const ratio = Number(els.proj.value) || 0.5;
    els.projTag.textContent = `${ratio.toFixed(2)} (${ratio < 0.44 ? 'Shallow' : ratio > 0.56 ? 'Projected' : 'Balanced'})`;
    if (els.previewNote) {
      els.previewNote.textContent = userTouched
        ? 'Live 1:1 scale comparison — 100% in-browser math'
        : 'Preview example (32B vs 32DD) — adjust values or choose a preset above';
    }

    let ccA, ccB, nameA, nameB, bA = 32, cA = 2, bB = 32, cB = 5, lA = null, lB = null;
    if (mode === 'cc' && els.aCc && els.bCc) {
      ccA = Number(els.aCc.value) || 300;
      ccB = Number(els.bCc.value) || 450;
      nameA = `${ccA} cc`;
      nameB = `${ccB} cc`;
      if (els.aCcTag) els.aCcTag.textContent = `${ccA} cc / mL`;
      if (els.bCcTag) els.bCcTag.textContent = `${ccB} cc / mL`;
      if (syncHash && typeof history.replaceState === 'function') {
        try { history.replaceState(null, '', `#mode=cc&cca=${ccA}&ccb=${ccB}&p=${ratio.toFixed(2)}`); } catch {}
      }
    } else {
      bA = BANDS[Number(els.aBand.value)] || 32;
      cA = Number(els.aCup.value) || 0;
      bB = BANDS[Number(els.bBand.value)] || 32;
      cB = Number(els.bCup.value) || 0;
      ccA = estimateCc(bA, cA);
      ccB = estimateCc(bB, cB);
      lA = labelsFor(bA, cA);
      lB = labelsFor(bB, cB);
      nameA = lA.us;
      nameB = lB.us;
      els.aTag.textContent = `${lA.us} (UK ${lA.uk} · EU ${lA.eu} · JP ${lA.jp})`;
      els.bTag.textContent = `${lB.us} (UK ${lB.uk} · EU ${lB.eu} · JP ${lB.jp})`;
      if (syncHash && typeof history.replaceState === 'function') {
        try { history.replaceState(null, '', `#a=${bA}${CUPS[cA]}&b=${bB}${CUPS[cB]}&p=${ratio.toFixed(2)}`); } catch {}
      }
    }

    const dA = cupDims(ccA, ratio);
    const dB = cupDims(ccB, ratio);
    const gA = Math.round(ccA * DENSITY);
    const gB = Math.round(ccB * DENSITY);
    const lbA = (ccA * DENSITY) / G_PER_LB;
    const lbB = (ccB * DENSITY) / G_PER_LB;
    const dCc = ccB - ccA;
    const dG = gB - gA;
    const dLbPair = ((ccB - ccA) * 2 * DENSITY) / G_PER_LB;
    const dKgPair = ((ccB - ccA) * 2 * DENSITY) / 1000;

    if (els.relation) {
      if (mode === 'cc') {
        els.relation.innerHTML = `<strong>Direct Volume Comparison:</strong> ${nameB} holds <strong>${dCc >= 0 ? '+' : ''}${dCc} cc (${dCc >= 0 ? '+' : ''}${dCc} mL)</strong> per side vs ${nameA} &mdash; pair weight delta <strong>${dLbPair >= 0 ? '+' : ''}${dLbPair.toFixed(2)} lb (${dKgPair >= 0 ? '+' : ''}${dKgPair.toFixed(2)} kg)</strong>.`;
      } else {
        const sA = (bA - 28) / 2 + cA;
        const sB = (bB - 28) / 2 + cB;
        const stepDiff = sB - sA;
        if (bA === bB && cA === cB) {
          els.relation.innerHTML = `<strong>Identical Size:</strong> ${nameA} and ${nameB} have the same band, cup volume (~${ccA} cc/side), and estimated weight.`;
        } else if (stepDiff === 0) {
          els.relation.innerHTML = `<strong>Sister Sizes!</strong> ${nameA} and ${nameB} share the same approximate cup capacity (~${ccA} cc/side), while band circumference shifts by <strong>${bB - bA > 0 ? '+' : ''}${bB - bA} in</strong>.`;
        } else {
          els.relation.innerHTML = `<strong>Cup Capacity Delta:</strong> ${nameB} is <strong>${stepDiff > 0 ? '+' : ''}${stepDiff} cup volume step${Math.abs(stepDiff) === 1 ? '' : 's'}</strong> (${dCc >= 0 ? '+' : ''}${dCc} cc/side, pair weight <strong>${dLbPair >= 0 ? '+' : ''}${dLbPair.toFixed(2)} lb / ${dKgPair >= 0 ? '+' : ''}${dKgPair.toFixed(2)} kg</strong>) relative to ${nameA}.`;
        }
      }
    }

    // Draw 1:1 proportional Inline SVG
    const svg = els.svg;
    svg.replaceChildren();
    const W = 680, H = 290;
    const pxPerCm = 11.2;

    svg.appendChild(elSvg('rect', { x: 0, y: 0, width: W, height: H, rx: 14, fill: '#fffaf5', stroke: '#eadad0' }));
    const baseLineX = 95, midY = 148;
    svg.appendChild(elSvg('text', { x: 34, y: 30, fill: '#8f4a53', 'font-size': 11, 'font-weight': 700, 'letter-spacing': '0.1em' })).textContent = '1:1 SIDE PROJECTION OVERLAY';
    svg.appendChild(elSvg('line', { x1: baseLineX, y1: 52, x2: baseLineX, y2: 245, stroke: '#b99f90', 'stroke-width': 2 }));
    svg.appendChild(elSvg('text', { x: baseLineX - 8, y: 262, fill: '#755b4d', 'font-size': 10, 'text-anchor': 'end' })).textContent = 'Chest wall';

    function drawSideArc(dims, stroke, fill, dash) {
      const rx = Math.min(200, dims.depthCm * pxPerCm);
      const ry = Math.min(92, (dims.widthCm * pxPerCm) * 0.52);
      svg.appendChild(elSvg('path', {
        d: `M ${baseLineX} ${midY - ry} C ${baseLineX + rx * 0.92} ${midY - ry * 0.65}, ${baseLineX + rx * 1.15} ${midY + ry * 0.35}, ${baseLineX} ${midY + ry}`,
        fill, stroke, 'stroke-width': 2.6,
        ...(dash ? { 'stroke-dasharray': dash } : {})
      }));
    }
    drawSideArc(dB, '#c49a73', 'rgba(196,154,115,0.22)', '6 4');
    drawSideArc(dA, '#8f4a53', 'rgba(143,74,83,0.18)', '');

    svg.appendChild(elSvg('rect', { x: 34, y: 266, width: 12, height: 10, rx: 2, fill: 'rgba(143,74,83,0.45)', stroke: '#8f4a53' }));
    svg.appendChild(elSvg('text', { x: 52, y: 275, fill: '#32241e', 'font-size': 11, 'font-weight': 600 })).textContent = `A: ${nameA} (~${ccA} cc)`;
    svg.appendChild(elSvg('rect', { x: 185, y: 266, width: 12, height: 10, rx: 2, fill: 'rgba(196,154,115,0.45)', stroke: '#c49a73' }));
    svg.appendChild(elSvg('text', { x: 203, y: 275, fill: '#5d463a', 'font-size': 11, 'font-weight': 600 })).textContent = `B: ${nameB} (~${ccB} cc)`;

    svg.appendChild(elSvg('line', { x1: 350, y1: 24, x2: 350, y2: 266, stroke: '#eadad0', 'stroke-dasharray': '4 4' }));

    const barMaxW = 225;
    if (mode === 'cc') {
      svg.appendChild(elSvg('text', { x: 374, y: 30, fill: '#8f4a53', 'font-size': 11, 'font-weight': 700, 'letter-spacing': '0.1em' })).textContent = 'VOLUME (cc) & PAIR WEIGHT (lb)';
      const maxCc = Math.max(600, ccA, ccB);
      const rows = [
        { y: 66, lbl: 'Option A', val: ccA, unit: 'cc', color: '#8f4a53' },
        { y: 112, lbl: 'Option B', val: ccB, unit: 'cc', color: '#c49a73' },
        { y: 170, lbl: 'A Pair Wt', val: Number((lbA * 2).toFixed(2)), max: maxCc * 2 * DENSITY / G_PER_LB, unit: 'lb', color: '#b8717a' },
        { y: 212, lbl: 'B Pair Wt', val: Number((lbB * 2).toFixed(2)), max: maxCc * 2 * DENSITY / G_PER_LB, unit: 'lb', color: '#d8b796' }
      ];
      for (const r of rows) {
        const denom = r.max || maxCc;
        svg.appendChild(elSvg('text', { x: 374, y: r.y + 15, fill: '#4f3a31', 'font-size': 11, 'font-weight': 600 })).textContent = r.lbl;
        svg.appendChild(elSvg('rect', { x: 446, y: r.y, width: barMaxW, height: 22, rx: 6, fill: '#f3e7de' }));
        const w = Math.min(barMaxW, (r.val / denom) * barMaxW);
        svg.appendChild(elSvg('rect', { x: 446, y: r.y, width: w, height: 22, rx: 6, fill: r.color }));
        svg.appendChild(elSvg('text', { x: 452 + Math.min(barMaxW - 44, w), y: r.y + 15, fill: '#32241e', 'font-size': 11, 'font-weight': 700 })).textContent = `${r.val} ${r.unit}`;
      }
    } else {
      svg.appendChild(elSvg('text', { x: 374, y: 30, fill: '#8f4a53', 'font-size': 11, 'font-weight': 700, 'letter-spacing': '0.1em' })).textContent = 'BAND & NOMINAL BUST (INCHES)';
      const bustA = bA + cA, bustB = bB + cB;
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
    }
    svg.appendChild(elSvg('text', { x: 374, y: 256, fill: '#6b564c', 'font-size': 10.5 })).textContent = `0.94 g/cc illustrative density · Depth ratio: ${ratio.toFixed(2)}`;

    // Summary Table
    els.summary.replaceChildren();
    const table = document.createElement('table');
    table.className = 'data-table';
    const dLbOne = lbB - lbA;
    table.innerHTML =
      `<thead><tr><th scope="col">Metric</th><th scope="col">Option A (${nameA})</th><th scope="col">Option B (${nameB})</th><th scope="col">Difference (B &minus; A)</th></tr></thead>` +
      `<tbody>` +
      `<tr><th scope="row">Volume / Side</th><td>~${ccA} cc (${ccA} mL)</td><td>~${ccB} cc (${ccB} mL)</td><td><strong>${dCc >= 0 ? '+' : ''}${dCc} cc</strong></td></tr>` +
      `<tr><th scope="row">Single Breast Weight</th><td>${gA} g (${lbA.toFixed(2)} lb)</td><td>${gB} g (${lbB.toFixed(2)} lb)</td><td>${dG >= 0 ? '+' : ''}${dG} g (${dLbOne >= 0 ? '+' : ''}${dLbOne.toFixed(2)} lb)</td></tr>` +
      `<tr><th scope="row">Total Pair Weight</th><td>${(gA * 2).toLocaleString('en-US')} g (${(lbA * 2).toFixed(2)} lb / ${(gA * 2 / 1000).toFixed(2)} kg)</td><td>${(gB * 2).toLocaleString('en-US')} g (${(lbB * 2).toFixed(2)} lb / ${(gB * 2 / 1000).toFixed(2)} kg)</td><td><strong>${dLbPair >= 0 ? '+' : ''}${dLbPair.toFixed(2)} lb (${dKgPair >= 0 ? '+' : ''}${dKgPair.toFixed(2)} kg)</strong></td></tr>` +
      (lA && lB ? `<tr><th scope="row">UK / EU / JP</th><td>${lA.uk} &middot; ${lA.eu} &middot; ${lA.jp}</td><td>${lB.uk} &middot; ${lB.eu} &middot; ${lB.jp}</td><td>Band ${bB - bA >= 0 ? '+' : ''}${bB - bA} in</td></tr>` : '') +
      `</tbody>`;
    els.summary.append(table);
  }

  // Wire presets
  root.querySelectorAll('[data-viz-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      userTouched = true;
      const preset = btn.getAttribute('data-viz-preset');
      if (preset === '300cc-450cc') {
        setMode('cc');
        if (els.aCc) els.aCc.value = '300';
        if (els.bCc) els.bCc.value = '450';
      } else {
        setMode('size');
        const [pa, pb] = preset.split('-');
        const a = parseSizeToken(pa), b = parseSizeToken(pb);
        if (a) { els.aBand.value = String(a.bandIdx); els.aCup.value = String(a.cupIdx); }
        if (b) { els.bBand.value = String(b.bandIdx); els.bCup.value = String(b.cupIdx); }
      }
      render(true);
    });
  });

  els.modeSize?.addEventListener('click', () => { userTouched = true; setMode('size'); render(true); });
  els.modeCc?.addEventListener('click', () => { userTouched = true; setMode('cc'); render(true); });

  applyHash();
  for (const el of [els.aBand, els.aCup, els.bBand, els.bCup, els.aCc, els.bCc, els.proj]) {
    el?.addEventListener('input', () => { userTouched = true; render(true); });
  }
  els.copyBtn?.addEventListener('click', async () => {
    const ratio = Number(els.proj.value) || 0.5;
    const text = mode === 'cc'
      ? `Breast Volume Comparison (${els.aCc.value}cc vs ${els.bCc.value}cc): ${location.href}`
      : `Bra Size Comparison (${BANDS[els.aBand.value]}${CUPS[els.aCup.value]} vs ${BANDS[els.bBand.value]}${CUPS[els.bCup.value]}): ${location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      if (els.copyMsg) els.copyMsg.textContent = 'Comparison link copied!';
    } catch {
      if (els.copyMsg) els.copyMsg.textContent = 'Copy the URL from your address bar.';
    }
  });

  setMode(mode);
  render(false);
})();
