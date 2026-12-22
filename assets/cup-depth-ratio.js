/* Cup Depth Ratio Calculator — modeled on Bratabase's structural cup metric.
 * Formula: Depth Ratio = Cup Depth / Cup Width (both measured in the same unit).
 * Educational garment-geometry comparison only; no measurements leave the browser.
 */
(() => {
  'use strict';
  const root = document.querySelector('[data-depth-ratio-tool]');
  if (!root) return;

  const unitSel = root.querySelector('[name="dr_unit"]');
  const widthInput = root.querySelector('[name="dr_width"]');
  const depthInput = root.querySelector('[name="dr_depth"]');
  const bandInput = root.querySelector('[name="dr_band"]');
  const outRatio = root.querySelector('[data-dr-ratio]');
  const outClass = root.querySelector('[data-dr-class]');
  const outMarker = root.querySelector('[data-dr-marker]');
  const outFormula = document.querySelector('[data-dr-formula]');
  const outAdvice = root.querySelector('[data-dr-advice]');
  const outCuts = root.querySelector('[data-dr-cuts]');
  const outBandRatio = root.querySelector('[data-dr-band-ratio]');

  let lastUnit = unitSel.value;

  function classify(ratio) {
    if (ratio < 1.30) {
      return {
        label: 'Shallow Cup Profile',
        pct: Math.max(4, Math.min(28, ((ratio - 1.0) / 0.30) * 25)),
        advice: 'This cup spreads its capacity across a wider, flatter arc relative to its wire width. Ideal for tissue distributed broadly across the chest wall with minimal forward projection.',
        cuts: 'Vertical-seamed demi · Open-top balconette · Shallow molded T-shirt silhouette'
      };
    }
    if (ratio <= 1.50) {
      return {
        label: 'Balanced / Moderate Profile',
        pct: 25 + ((ratio - 1.30) / 0.20) * 25,
        advice: 'This cup balances wire width and internal depth evenly—a versatile starting geometry for average projection and even fullness.',
        cuts: 'Unlined 3-part balconette · Plunge with flexible upper edge · Soft contour spacer cup'
      };
    }
    if (ratio <= 1.75) {
      return {
        label: 'Projected / Deep Cup Profile',
        pct: 50 + ((ratio - 1.50) / 0.25) * 25,
        advice: 'This cup offers generous forward depth relative to its wire span. Helpful when shallow cups slide below the fold or leave space at the wire channel.',
        cuts: 'Multi-part seamed balconette · Side-support full cup · Deeper stretch-lace cup'
      };
    }
    return {
      label: 'Very Deep / Highly Projected Profile',
      pct: Math.min(96, 75 + ((ratio - 1.75) / 0.35) * 21),
      advice: 'This cup concentrates significant volume forward over a comparatively narrow wire base—typical of projected Polish and deep-seamed specialty cuts.',
      cuts: 'Narrow-wire 3- or 4-part seamed cup · Deep plunge with firm lower cradle · Unlined projected balconette'
    };
  }

  function convertUnits() {
    const next = unitSel.value;
    if (next === lastUnit) return;
    const factor = next === 'cm' ? 2.54 : 1 / 2.54;
    for (const el of [widthInput, depthInput]) {
      const v = Number(el.value);
      if (Number.isFinite(v) && v > 0) el.value = String(Number((v * factor).toFixed(2)));
    }
    lastUnit = next;
    update();
  }

  function update() {
    const u = unitSel.value;
    const w = Number(widthInput.value);
    const d = Number(depthInput.value);
    if (!Number.isFinite(w) || !Number.isFinite(d) || w <= 0 || d <= 0) {
      outRatio.textContent = '—';
      outClass.textContent = 'Enter positive width & depth';
      outFormula.textContent = 'Depth Ratio = Cup Depth ÷ Cup Width';
      outAdvice.textContent = 'Measure both inside wire span (straight line) and inside cup depth (along the fullest curve) in the same unit.';
      outCuts.textContent = '—';
      if (outBandRatio) outBandRatio.textContent = '';
      return;
    }

    const ratio = d / w;
    const info = classify(ratio);
    outRatio.textContent = ratio.toFixed(2);
    outClass.textContent = info.label;
    outFormula.textContent = `${d.toFixed(2)} ${u} ÷ ${w.toFixed(2)} ${u} = ${ratio.toFixed(3)} ≈ ${ratio.toFixed(2)}`;
    outAdvice.textContent = info.advice;
    outCuts.textContent = info.cuts;
    if (outMarker) outMarker.style.left = info.pct.toFixed(1) + '%';

    if (outBandRatio) {
      const bandIn = Number(bandInput?.value);
      const wIn = u === 'cm' ? w / 2.54 : w;
      if (Number.isFinite(bandIn) && bandIn > 0) {
        const wireToBand = (wIn / bandIn) * 100;
        outBandRatio.textContent = `Wire width is ${wireToBand.toFixed(1)}% of a ${bandIn}-inch nominal band (reference: narrower wires sit lower; wider wires wrap further toward the underarm).`;
      } else {
        outBandRatio.textContent = '';
      }
    }
  }

  root.querySelectorAll('[data-dr-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [wIn, dIn] = btn.dataset.drPreset.split(',').map(Number);
      const factor = unitSel.value === 'cm' ? 2.54 : 1;
      widthInput.value = String(Number((wIn * factor).toFixed(2)));
      depthInput.value = String(Number((dIn * factor).toFixed(2)));
      root.querySelectorAll('[data-dr-preset]').forEach(b => b.classList.toggle('is-active', b === btn));
      update();
    });
  });

  unitSel.addEventListener('change', convertUnits);
  [widthInput, depthInput, bandInput].forEach(el => {
    if (el) el.addEventListener('input', update);
  });
  update();
})();
