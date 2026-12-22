/* Interactive CM-to-Bra, Maternity/Nursing, and Bralette/Wireless Calculators. */
(() => {
  'use strict';

  const US_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J', 'K', 'L'];
  const UK_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG', 'H', 'HH'];
  const EU_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function calcFromInches(ubIn, bustIn) {
    const usBand = clamp(Math.round(ubIn / 2) * 2, 28, 50);
    const diffIn = Math.max(0, bustIn - usBand);
    const cupIdx = clamp(Math.round(diffIn), 0, US_CUPS.length - 1);
    const euBand = Math.round((usBand - 28) * 2.5 + 60);
    const frBand = euBand + 15;
    const auBand = Math.max(6, usBand - 22);
    return {
      usBand,
      cupIdx,
      diffIn,
      us: usBand + US_CUPS[cupIdx],
      uk: usBand + UK_CUPS[cupIdx],
      eu: euBand + EU_CUPS[cupIdx],
      fr: frBand + EU_CUPS[cupIdx],
      au: auBand + UK_CUPS[cupIdx]
    };
  }

  /* 1. CM to Bra Size Calculator */
  function initCmTool(root) {
    const ubEl = root.querySelector('input[name="ub_cm"]');
    const bustEl = root.querySelector('input[name="bust_cm"]');
    const euOut = root.querySelector('[data-cm-eu]');
    const usOut = root.querySelector('[data-cm-us]');
    const intlOut = root.querySelector('[data-cm-intl]');
    const formulaOut = root.querySelector('[data-cm-formula]');
    const noteOut = root.querySelector('[data-cm-note]');

    function update() {
      const ubCm = parseFloat(ubEl.value);
      const bustCm = parseFloat(bustEl.value);
      if (!Number.isFinite(ubCm) || !Number.isFinite(bustCm) || ubCm < 55 || bustCm < 60) return;

      const diffCm = Math.max(0, bustCm - ubCm);
      const ubIn = ubCm / 2.54;
      const bustIn = bustCm / 2.54;
      const res = calcFromInches(ubIn, bustIn);

      if (euOut) euOut.textContent = 'EU ' + res.eu;
      if (usOut) usOut.textContent = 'US ' + res.us + ' / UK ' + res.uk;
      if (intlOut) intlOut.textContent = 'FR ' + res.fr + ' · AU ' + res.au + ' · Underbust ' + ubIn.toFixed(1) + '" · Bust ' + bustIn.toFixed(1) + '"';
      if (formulaOut) {
        formulaOut.textContent = ubCm.toFixed(1) + ' cm ÷ 2.54 = ' + ubIn.toFixed(1) + '" band | Δ = ' + diffCm.toFixed(1) + ' cm (' + (diffCm / 2.54).toFixed(1) + '") → EU ' + res.eu + ' / US ' + res.us;
      }
      if (noteOut) {
        noteOut.textContent = 'European band numbers step in 5 cm increments (65, 70, 75, 80, 85), while French bands always add +15 to the EU number (EU ' + res.eu + ' = FR ' + res.fr + ').';
      }
    }

    [ubEl, bustEl].forEach(el => el && el.addEventListener('input', update));
    update();
  }

  /* 2. Maternity & Nursing Bra Calculator */
  function initMaternityTool(root) {
    const ubEl = root.querySelector('input[name="underbust"]');
    const bustEl = root.querySelector('input[name="bust"]');
    const unitEl = root.querySelector('select[name="unit"]');
    const stageEl = root.querySelector('select[name="stage"]');

    const sizeOut = root.querySelector('[data-mat-size]');
    const flexOut = root.querySelector('[data-mat-flex]');
    const intlOut = root.querySelector('[data-mat-intl]');
    const noteOut = root.querySelector('[data-mat-note]');

    function update() {
      const unit = unitEl ? unitEl.value : 'in';
      const rawUb = parseFloat(ubEl.value);
      const rawBust = parseFloat(bustEl.value);
      if (!Number.isFinite(rawUb) || !Number.isFinite(rawBust) || rawUb <= 0 || rawBust <= 0) return;

      const ubIn = unit === 'cm' ? rawUb / 2.54 : rawUb;
      const bustIn = unit === 'cm' ? rawBust / 2.54 : rawBust;
      const stage = stageEl ? stageEl.value : 'nursing';

      const base = calcFromInches(ubIn, bustIn);
      let advice = '';
      let flexLabel = '';

      if (stage === 'early') {
        const nextBand = Math.min(50, base.usBand + 2);
        flexLabel = 'Fit on tightest hook now (or keep a 2-hook band extender handy)';
        advice = 'In early and mid-pregnancy, ribcage width often expands gradually while breast tenderness peaks. Choose soft wireless modal or flexible-wire styles that fit comfortably on the inner-to-middle hooks so you have room to let the band out over the coming months.';
      } else if (stage === 'late') {
        const fullerCupIdx = Math.min(US_CUPS.length - 1, base.cupIdx + 1);
        flexLabel = 'Allow 1 cup step of stretch (' + base.us + '–' + base.usBand + US_CUPS[fullerCupIdx] + ')';
        advice = 'In the third trimester, ribcage expansion is near its peak, while milk coming in after birth typically adds 1–2 cup volumes. Pick a drop-cup nursing bra with a 4-to-6 column back clasp and stretch-cup fabric so the band can tighten again postpartum.';
      } else {
        const fullerCupIdx = Math.min(US_CUPS.length - 1, base.cupIdx + 1);
        flexLabel = 'US ' + base.us + ' (stretch allowance to ' + base.usBand + US_CUPS[fullerCupIdx] + ')';
        advice = 'During active nursing, breast volume fluctuates between feeds. Measure roughly halfway between feeds (neither engorged nor completely empty), avoid rigid narrow wires that press on milk ducts, and favor soft drop-down clasps with gentle, wide underbands.';
      }

      if (sizeOut) sizeOut.textContent = 'US ' + base.us;
      if (flexOut) flexOut.textContent = flexLabel;
      if (intlOut) intlOut.textContent = 'UK ' + base.uk + ' · EU ' + base.eu + ' · FR ' + base.fr + ' · AU ' + base.au;
      if (noteOut) noteOut.textContent = advice;
    }

    if (unitEl) {
      unitEl.addEventListener('change', () => {
        const rawUb = parseFloat(ubEl.value);
        const rawBust = parseFloat(bustEl.value);
        if (unitEl.value === 'cm') {
          if (Number.isFinite(rawUb) && rawUb < 60) ubEl.value = (rawUb * 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust < 70) bustEl.value = (rawBust * 2.54).toFixed(1);
        } else {
          if (Number.isFinite(rawUb) && rawUb >= 55) ubEl.value = (rawUb / 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust >= 60) bustEl.value = (rawBust / 2.54).toFixed(1);
        }
        update();
      });
    }

    [ubEl, bustEl, stageEl].forEach(el => el && el.addEventListener('input', update));
    if (stageEl) stageEl.addEventListener('change', update);
    update();
  }

  /* 3. Bralette & Wireless Size Calculator */
  function initBraletteTool(root) {
    const ubEl = root.querySelector('input[name="underbust"]');
    const bustEl = root.querySelector('input[name="bust"]');
    const unitEl = root.querySelector('select[name="unit"]');

    const alphaOut = root.querySelector('[data-bralette-alpha]');
    const curvyOut = root.querySelector('[data-bralette-curvy]');
    const braOut = root.querySelector('[data-bralette-bra]');
    const noteOut = root.querySelector('[data-bralette-note]');

    function update() {
      const unit = unitEl ? unitEl.value : 'in';
      const rawUb = parseFloat(ubEl.value);
      const rawBust = parseFloat(bustEl.value);
      if (!Number.isFinite(rawUb) || !Number.isFinite(rawBust) || rawUb <= 0 || rawBust <= 0) return;

      const ubIn = unit === 'cm' ? rawUb / 2.54 : rawUb;
      const bustIn = unit === 'cm' ? rawBust / 2.54 : rawBust;
      const res = calcFromInches(ubIn, bustIn);

      let alpha = 'M';
      if (res.usBand <= 30) alpha = 'XS';
      else if (res.usBand === 32) alpha = 'S';
      else if (res.usBand === 34) alpha = 'M';
      else if (res.usBand === 36) alpha = 'L';
      else if (res.usBand === 38) alpha = 'XL';
      else if (res.usBand <= 42) alpha = '2XL';
      else alpha = '3XL';

      const isCurvy = res.cupIdx >= 5; // DD+
      const curvyLabel = isCurvy ? alpha + '-DD / Curvy ' + alpha : 'Standard ' + alpha;

      if (alphaOut) alphaOut.textContent = alpha;
      if (curvyOut) curvyOut.textContent = curvyLabel;
      if (braOut) braOut.textContent = 'US ' + res.us + ' · UK ' + res.uk + ' · EU ' + res.eu;
      if (noteOut) {
        noteOut.textContent = isCurvy
          ? 'Because your cup volume is ' + res.us + ' (DD+), standard S/M/L pullover bralettes often force a choice between a loose band or compressed cups. Look for Curvy / Fuller-Bust alpha sizing (' + curvyLabel + ') or a wireless bra with a hook-and-eye back closure.'
          : 'For ' + res.us + ', standard ' + alpha + ' wireless bralettes typically align well with both ribcage and cup depth. Prefer adjustable straps and a wide soft underband elastic so the neckline stays flat when you move.';
      }
    }

    if (unitEl) {
      unitEl.addEventListener('change', () => {
        const rawUb = parseFloat(ubEl.value);
        const rawBust = parseFloat(bustEl.value);
        if (unitEl.value === 'cm') {
          if (Number.isFinite(rawUb) && rawUb < 60) ubEl.value = (rawUb * 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust < 70) bustEl.value = (rawBust * 2.54).toFixed(1);
        } else {
          if (Number.isFinite(rawUb) && rawUb >= 55) ubEl.value = (rawUb / 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust >= 60) bustEl.value = (rawBust / 2.54).toFixed(1);
        }
        update();
      });
    }

    [ubEl, bustEl].forEach(el => el && el.addEventListener('input', update));
    update();
  }

  /* 4. Regional Converter (EU / UK / FR to US) */
  function initRegionConverter(root) {
    const mode = root.getAttribute('data-region-conv');
    const bandEl = root.querySelector('select[name="band"]');
    const cupEl = root.querySelector('select[name="cup"]');
    const usOut = root.querySelector('[data-conv-us]');
    const altOut = root.querySelector('[data-conv-alt]');
    const detailOut = root.querySelector('[data-conv-detail]');

    function update() {
      const bandVal = parseInt(bandEl.value, 10);
      const cupIdx = clamp(parseInt(cupEl.value, 10), 0, US_CUPS.length - 1);
      let usBand = bandVal;
      if (mode === 'eu') usBand = Math.round((bandVal - 60) / 2.5 + 28);
      else if (mode === 'fr') usBand = Math.round((bandVal - 75) / 2.5 + 28);
      usBand = clamp(Math.round(usBand / 2) * 2, 28, 48);

      const euBand = Math.round((usBand - 28) * 2.5 + 60);
      const frBand = euBand + 15;
      const auBand = Math.max(6, usBand - 22);

      const usLabel = usBand + US_CUPS[cupIdx];
      const ukLabel = usBand + UK_CUPS[cupIdx];
      const euLabel = euBand + EU_CUPS[cupIdx];
      const frLabel = frBand + EU_CUPS[cupIdx];
      const auLabel = auBand + UK_CUPS[cupIdx];

      if (usOut) usOut.textContent = 'US ' + usLabel;
      if (altOut) {
        altOut.textContent = mode === 'uk'
          ? 'EU ' + euLabel + ' · FR ' + frLabel + ' · AU ' + auLabel
          : mode === 'eu'
            ? 'UK ' + ukLabel + ' · FR ' + frLabel + ' · AU ' + auLabel
            : 'UK ' + ukLabel + ' · EU ' + euLabel + ' · AU ' + auLabel;
      }
      if (detailOut) {
        const srcLabel = mode === 'uk' ? 'UK ' + ukLabel : mode === 'eu' ? 'EU ' + euLabel : 'FR ' + frLabel;
        detailOut.textContent = srcLabel + ' corresponds to US ' + usLabel + ' (UK ' + ukLabel + ', EU ' + euLabel + ', FR ' + frLabel + ', AU ' + auLabel + ').';
      }
    }

    [bandEl, cupEl].forEach(el => el && el.addEventListener('change', update));
    update();
  }

  /* 5. Teen & First Bra Size Calculator */
  function initTeenTool(root) {
    const ubEl = root.querySelector('input[name="underbust"]');
    const bustEl = root.querySelector('input[name="bust"]');
    const unitEl = root.querySelector('select[name="unit"]');
    const sizeOut = root.querySelector('[data-teen-size]');
    const alphaOut = root.querySelector('[data-teen-alpha]');
    const noteOut = root.querySelector('[data-teen-note]');

    function update() {
      const unit = unitEl ? unitEl.value : 'in';
      const rawUb = parseFloat(ubEl.value);
      const rawBust = parseFloat(bustEl.value);
      if (!Number.isFinite(rawUb) || !Number.isFinite(rawBust) || rawUb <= 0 || rawBust <= 0) return;

      const ubIn = unit === 'cm' ? rawUb / 2.54 : rawUb;
      const bustIn = unit === 'cm' ? rawBust / 2.54 : rawBust;
      const band = clamp(Math.round(ubIn / 2) * 2, 26, 40);
      const diff = Math.max(0, bustIn - band);
      const cupIdx = clamp(Math.round(diff), 0, 7);
      const cup = US_CUPS[cupIdx];

      let alpha = 'XS';
      if (band <= 28) alpha = 'XXS / XS';
      else if (band === 30) alpha = 'XS / S';
      else if (band === 32) alpha = 'S';
      else if (band === 34) alpha = 'M';
      else alpha = 'L';

      if (sizeOut) sizeOut.textContent = diff < 0.75 ? 'Training Bralette (' + alpha + ')' : 'US ' + band + cup;
      if (alphaOut) alphaOut.textContent = alpha + ' (wire-free / soft cotton)';
      if (noteOut) {
        noteOut.textContent = diff < 1.5
          ? 'For early growth (difference under 1.5 inches), a breathable cotton training bralette or seamless crop top in ' + alpha + ' gives gentle coverage with zero wires or tight elastic.'
          : 'A soft wireless everyday bra or adjustable cotton bralette around US ' + band + cup + ' (' + alpha + ') supports comfortably while leaving room for natural growth. Remeasure gently every 6 months.';
      }
    }

    if (unitEl) {
      unitEl.addEventListener('change', () => {
        const rawUb = parseFloat(ubEl.value);
        const rawBust = parseFloat(bustEl.value);
        if (unitEl.value === 'cm') {
          if (Number.isFinite(rawUb) && rawUb < 55) ubEl.value = (rawUb * 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust < 65) bustEl.value = (rawBust * 2.54).toFixed(1);
        } else {
          if (Number.isFinite(rawUb) && rawUb >= 50) ubEl.value = (rawUb / 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust >= 55) bustEl.value = (rawBust / 2.54).toFixed(1);
        }
        update();
      });
    }

    [ubEl, bustEl].forEach(el => el && el.addEventListener('input', update));
    update();
  }

  /* 6. Swimwear & Bikini Top Size Calculator */
  function initSwimTool(root) {
    const ubEl = root.querySelector('input[name="underbust"]');
    const bustEl = root.querySelector('input[name="bust"]');
    const unitEl = root.querySelector('select[name="unit"]');
    const braOut = root.querySelector('[data-swim-bra]');
    const alphaOut = root.querySelector('[data-swim-alpha]');
    const intlOut = root.querySelector('[data-swim-intl]');
    const noteOut = root.querySelector('[data-swim-note]');

    function update() {
      const unit = unitEl ? unitEl.value : 'in';
      const rawUb = parseFloat(ubEl.value);
      const rawBust = parseFloat(bustEl.value);
      if (!Number.isFinite(rawUb) || !Number.isFinite(rawBust) || rawUb <= 0 || rawBust <= 0) return;

      const ubIn = unit === 'cm' ? rawUb / 2.54 : rawUb;
      const bustIn = unit === 'cm' ? rawBust / 2.54 : rawBust;
      const res = calcFromInches(ubIn, bustIn);

      let alpha = 'M';
      if (res.usBand <= 30) alpha = 'XS';
      else if (res.usBand === 32) alpha = 'S';
      else if (res.usBand === 34) alpha = 'M';
      else if (res.usBand === 36) alpha = 'L';
      else if (res.usBand === 38) alpha = 'XL';
      else alpha = '2XL';

      const cupTier = res.cupIdx >= 6 ? alpha + '-DDD / F' : res.cupIdx === 5 ? alpha + '-DD' : res.cupIdx === 4 ? alpha + '-D' : alpha + ' (Standard)';
      if (braOut) braOut.textContent = 'US ' + res.us + ' / UK ' + res.uk;
      if (alphaOut) alphaOut.textContent = cupTier;
      if (intlOut) intlOut.textContent = 'EU ' + res.eu + ' · FR ' + res.fr + ' · AU ' + res.au;
      if (noteOut) {
        noteOut.textContent = res.cupIdx >= 4
          ? 'Swimwear elastane relaxes once wet. For ' + res.us + ' (D+), bra-sized underwire swim tops (such as Freya, Panache, or Fantasie in UK ' + res.uk + ') or ' + cupTier + ' fuller-bust cuts prevent neck strain and band float in the water.'
          : 'For ' + res.us + ', look for a snug dry band fit in ' + cupTier + ' so wet nylon-spandex stays anchored while swimming. Adjustable tie-back or hook-clasp closures outlast fixed pullover bands.';
      }
    }

    if (unitEl) {
      unitEl.addEventListener('change', () => {
        const rawUb = parseFloat(ubEl.value);
        const rawBust = parseFloat(bustEl.value);
        if (unitEl.value === 'cm') {
          if (Number.isFinite(rawUb) && rawUb < 60) ubEl.value = (rawUb * 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust < 70) bustEl.value = (rawBust * 2.54).toFixed(1);
        } else {
          if (Number.isFinite(rawUb) && rawUb >= 55) ubEl.value = (rawUb / 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust >= 60) bustEl.value = (rawBust / 2.54).toFixed(1);
        }
        update();
      });
    }

    [ubEl, bustEl].forEach(el => el && el.addEventListener('input', update));
    update();
  }

  /* 7. Strapless Bra Size & Stay-Up Calculator */
  function initStraplessTool(root) {
    const ubEl = root.querySelector('input[name="underbust"]');
    const bustEl = root.querySelector('input[name="bust"]');
    const unitEl = root.querySelector('select[name="unit"]');
    const primaryOut = root.querySelector('[data-strap-primary]');
    const anchorOut = root.querySelector('[data-strap-anchor]');
    const intlOut = root.querySelector('[data-strap-intl]');
    const noteOut = root.querySelector('[data-strap-note]');

    function update() {
      const unit = unitEl ? unitEl.value : 'in';
      const rawUb = parseFloat(ubEl.value);
      const rawBust = parseFloat(bustEl.value);
      if (!Number.isFinite(rawUb) || !Number.isFinite(rawBust) || rawUb <= 0 || rawBust <= 0) return;

      const ubIn = unit === 'cm' ? rawUb / 2.54 : rawUb;
      const bustIn = unit === 'cm' ? rawBust / 2.54 : rawBust;
      const res = calcFromInches(ubIn, bustIn);

      const firmerBand = Math.max(28, res.usBand - 2);
      const firmerCup = US_CUPS[Math.min(US_CUPS.length - 1, res.cupIdx + 1)];
      const firmerLabel = res.usBand > 28 ? 'US ' + firmerBand + firmerCup + ' (if band feels stretchy)' : 'Stay at 28 band with firm silicone grip';

      if (primaryOut) primaryOut.textContent = 'US ' + res.us;
      if (anchorOut) anchorOut.textContent = firmerLabel;
      if (intlOut) intlOut.textContent = 'UK ' + res.uk + ' · EU ' + res.eu + ' · FR ' + res.fr + ' · AU ' + res.au;
      if (noteOut) {
        noteOut.textContent = 'Without shoulder straps, the underband and side boning carry the entire load. Fasten your strapless bra on the loosest hook and jump gently—if the center gore dips or the band slides down, compare ' + firmerLabel + ' and look for 3-hook wide wings with dual silicone grip strips.';
      }
    }

    if (unitEl) {
      unitEl.addEventListener('change', () => {
        const rawUb = parseFloat(ubEl.value);
        const rawBust = parseFloat(bustEl.value);
        if (unitEl.value === 'cm') {
          if (Number.isFinite(rawUb) && rawUb < 60) ubEl.value = (rawUb * 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust < 70) bustEl.value = (rawBust * 2.54).toFixed(1);
        } else {
          if (Number.isFinite(rawUb) && rawUb >= 55) ubEl.value = (rawUb / 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust >= 60) bustEl.value = (rawBust / 2.54).toFixed(1);
        }
        update();
      });
    }

    [ubEl, bustEl].forEach(el => el && el.addEventListener('input', update));
    update();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-cm-tool]').forEach(initCmTool);
    document.querySelectorAll('[data-maternity-tool]').forEach(initMaternityTool);
    document.querySelectorAll('[data-bralette-tool]').forEach(initBraletteTool);
    document.querySelectorAll('[data-region-conv]').forEach(initRegionConverter);
    document.querySelectorAll('[data-teen-tool]').forEach(initTeenTool);
    document.querySelectorAll('[data-swim-tool]').forEach(initSwimTool);
    document.querySelectorAll('[data-strapless-tool]').forEach(initStraplessTool);
  });
})();
