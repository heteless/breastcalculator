/* Precision 6-Measurement Mode — transparent, exact, client-side only.
 * Uses three underbust readings (loose, snug, tight) and three bust readings
 * (standing, leaning, lying) to estimate a starting band and cup size, then
 * renders the full step-by-step arithmetic so every rounding decision is visible.
 * Note: This is an educational starting estimate, independent of Liushan Tao (Cryptomeria), MA · PhD Candidate's
 * review of the original editorial guides. No measurements leave the browser.
 */
(function (api) {
  'use strict';
  if (!api) return;

  const fmt = (n, d = 2) => (Number.isFinite(n) ? Number(n.toFixed(d)).toString() : '—');
  const toIn = (val, unit) => {
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? (unit === 'cm' ? n / 2.54 : n) : NaN;
  };
  const roundEvenBand = n => {
    const r = Math.round(n / 2) * 2;
    return Math.min(54, Math.max(24, r));
  };

  function computePrecision(inputs) {
    const { looseIn, snugIn, tightIn, standingIn, leaningIn, lyingIn, torso } = inputs;
    if ([looseIn, snugIn, tightIn, standingIn, leaningIn, lyingIn].some(v => !Number.isFinite(v))) {
      return { error: 'Enter all six positive measurements to view the exact calculation.' };
    }
    if (tightIn > snugIn + 0.5 || snugIn > looseIn + 0.5) {
      return { error: 'Check order: tight underbust should be smallest, snug in the middle, and loose largest.' };
    }
    const maxBust = Math.max(standingIn, leaningIn, lyingIn);
    if (maxBust < snugIn) {
      return { error: 'Bust measurements should be equal to or greater than your snug underbust.' };
    }

    // 1. Ribcage compressibility ("squish") and starting band
    const squish = Math.max(0, looseIn - tightIn);
    const meanUnder = (looseIn + snugIn + tightIn) / 3;
    const rawEvenBand = roundEvenBand(snugIn);
    let band = rawEvenBand;
    let bandRule = 'Rounded snug underbust to the nearest even band.';

    if (squish >= 2.0 && snugIn - tightIn >= 1.0 && rawEvenBand > tightIn + 2.0) {
      const candidate = rawEvenBand - 2;
      if (candidate >= tightIn + 1.5 && candidate >= 24) {
        band = candidate;
        bandRule = 'Compressibility is ≥ 2.0 in, so the band steps down 1 even size while staying above tight + 1.5 in.';
      }
    } else if (squish < 1.0 && rawEvenBand < looseIn) {
      const candidate = rawEvenBand + 2;
      if (candidate <= 54 && Math.abs(looseIn - rawEvenBand) > 1.0) {
        band = candidate;
        bandRule = 'Low ribcage compressibility (< 1.0 in), so the band steps up 1 even size for breathing comfort.';
      }
    }

    // 2. Bust estimate (Parallel ribcage vs. Broader upper torso)
    const leanDiff = leaningIn - standingIn;
    let bustEst;
    let bustFormulaText;
    let bustRule;
    if (torso === 'broader') {
      bustEst = (2 * standingIn + 2 * lyingIn + leaningIn) / 5;
      bustFormulaText = `(2 × ${fmt(standingIn)} + 2 × ${fmt(lyingIn)} + ${fmt(leaningIn)}) ÷ 5 = ${fmt(bustEst)} in`;
      bustRule = 'Weighted average softens overestimation from a broader V-shaped upper torso or athletic back.';
    } else if (leanDiff > 2.5) {
      bustEst = (standingIn + leaningIn + lyingIn) / 3;
      bustFormulaText = `(${fmt(standingIn)} + ${fmt(leaningIn)} + ${fmt(lyingIn)}) ÷ 3 = ${fmt(bustEst)} in`;
      bustRule = `Leaning − standing = ${fmt(leanDiff)} in (> 2.5 in), suggesting softer or more projected tissue; averaged all three bust readings.`;
    } else {
      bustEst = leaningIn;
      bustFormulaText = `Leaning bust = ${fmt(leaningIn)} in`;
      bustRule = `Leaning − standing = ${fmt(leanDiff)} in (≤ 2.5 in), so the leaning bust best reflects unsupported volume.`;
    }

    // 3. Cup step (US 1-inch progression from unrounded underbust baseline)
    const cupRefUnder = torso === 'broader' ? meanUnder : snugIn;
    const rawDiff = Math.max(0, bustEst - cupRefUnder);
    const cupStep = Math.round(rawDiff);
    const cupIndex = Math.min(api.CUP_SIZES.length - 1, Math.max(0, cupStep));
    const cupLetter = api.CUP_SIZES[cupIndex];

    // Calculate US / UK / EU / FR / AU labels using canonical BraCalculator API
    const conv = api.getSisterSizeConversion(band, cupLetter);
    const sisters = api.getSisterSizes(band, cupLetter).filter(s => s.band !== band);

    // Baseline 2-step comparison for transparency
    const base2 = api.calculateBraSize(snugIn, standingIn);

    return {
      band,
      cupLetter,
      cupStep,
      rawDiff,
      cupRefUnder,
      squish,
      meanUnder,
      leanDiff,
      bustEst,
      bandRule,
      bustRule,
      bustFormulaText,
      conv,
      sisters,
      base2,
      sameAsBase: conv.us === base2.us
    };
  }

  function wire(container) {
    const unitSel = container.querySelector('[data-pm-unit]');
    const torsoSel = container.querySelector('[data-pm-torso]');
    const fields = {
      loose: container.querySelector('[name="pm_loose"]'),
      snug: container.querySelector('[name="pm_snug"]'),
      tight: container.querySelector('[name="pm_tight"]'),
      standing: container.querySelector('[name="pm_standing"]'),
      leaning: container.querySelector('[name="pm_leaning"]'),
      lying: container.querySelector('[name="pm_lying"]')
    };
    const outBox = container.querySelector('[data-pm-output]');
    let lastUnit = unitSel.value;

    function convertUnit() {
      const next = unitSel.value;
      if (next === lastUnit) return;
      const factor = next === 'cm' ? 2.54 : 1 / 2.54;
      for (const el of Object.values(fields)) {
        const v = Number(el.value);
        if (Number.isFinite(v) && v > 0) el.value = String(Number((v * factor).toFixed(1)));
      }
      lastUnit = next;
      update();
    }

    function update(fromUser) {
      const u = unitSel.value;
      const res = computePrecision({
        looseIn: toIn(fields.loose.value, u),
        snugIn: toIn(fields.snug.value, u),
        tightIn: toIn(fields.tight.value, u),
        standingIn: toIn(fields.standing.value, u),
        leaningIn: toIn(fields.leaning.value, u),
        lyingIn: toIn(fields.lying.value, u),
        torso: torsoSel.value
      });

      if (res.error) {
        outBox.innerHTML = `<p class="bc-pm-error">${res.error}</p>`;
        return;
      }

      const bNum = res.band;
      const cUp = res.cupLetter.toUpperCase();
      const has72 = bNum >= 28 && bNum <= 44 && bNum % 2 === 0 && ['AA','A','B','C','D','DD','DDD','G'].includes(cUp);
      const guideHref = has72 ? `/bra-size-guide/${bNum}${cUp.toLowerCase()}/` : (cUp === 'H' ? '/bra-size-guide/h-cup/' : '/bra-size-guide/');
      const sisterText = res.sisters.length ? res.sisters.map(s => s.label).join(' · ') : '—';
      const compareNote = res.sameAsBase
        ? `Matches your 2-measurement baseline (<strong>${res.base2.us}</strong>).`
        : `Your 2-measurement baseline gives <strong>${res.base2.us}</strong>; the 6-measurement protocol suggests <strong>${res.conv.us}</strong> after accounting for ${res.leanDiff > 2.5 ? 'tissue projection' : 'ribcage compressibility and leaning volume'}.`;

      // JP reference conversion (standard band = EU band; cup shifts +1 letter from US progression)
      const JP_CUPS = ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P'];
      const jpBand = Number(res.conv.eu.replace(/\D+/g, '')) || Math.round(bNum * 2.54 / 5) * 5;
      const jpCup = JP_CUPS[Math.min(JP_CUPS.length - 1, Math.max(0, api.CUP_SIZES.indexOf(cUp)))] || cUp;
      const jpLabel = jpBand + jpCup;

      outBox.innerHTML =
        `<div class="bc-pm-result-head">` +
          `<div><span class="bc-pm-eyebrow">Precision 6-Step Starting Size</span><div class="bc-pm-size">US ${res.conv.us}</div></div>` +
          `<div class="bc-pm-intl"><span>UK <strong>${res.conv.uk}</strong></span><span>EU <strong>${res.conv.eu}</strong></span><span>FR <strong>${res.conv.fr}</strong></span><span>AU <strong>${res.conv.au}</strong></span><span>JP <strong>${jpLabel}</strong></span></div>` +
        `</div>` +
        `<p class="bc-pm-compare">${compareNote}</p>` +
        `<div class="bc-pm-formula">` +
          `<p class="bc-pm-formula-title">Step-by-Step Arithmetic (in inches)</p>` +
          `<ol>` +
            `<li><strong>Underbust compressibility (squish):</strong> <code>Loose − Tight = ${fmt(toIn(fields.loose.value, u))} − ${fmt(toIn(fields.tight.value, u))} = ${fmt(res.squish)} in</code> &rarr; Band <strong>${res.band}</strong>. <span class="bc-pm-rule">${res.bandRule}</span></li>` +
            `<li><strong>Estimated full bust:</strong> <code>${res.bustFormulaText}</code>. <span class="bc-pm-rule">${res.bustRule}</span></li>` +
            `<li><strong>Cup difference:</strong> <code>${fmt(res.bustEst)} − ${fmt(res.cupRefUnder)} = ${fmt(res.rawDiff)} in &rarr; round = ${res.cupStep} &rarr; US ${res.cupLetter}</code></li>` +
            `<li><strong>Sister sizes:</strong> ${sisterText} (comparable cup capacity on adjacent bands).</li>` +
          `</ol>` +
        `</div>` +
        `<div class="bc-pm-links">` +
          `<a href="${guideHref}">${has72 ? `Open ${res.conv.us} fit guide &rarr;` : 'Browse size guides &rarr;'}</a>` +
          `<a href="/tools/cup-depth-ratio-calculator/">Check Cup Depth Ratio &rarr;</a>` +
          `<a href="/tools/bra-fit-checker/#${res.conv.us}">Diagnose fit issues &rarr;</a>` +
        `</div>`;

      if (fromUser) {
        try {
          document.dispatchEvent(new CustomEvent('bc:size-calculated', {
            detail: { us: res.conv.us, uk: res.conv.uk, eu: res.conv.eu, band: res.band, cup: res.cupLetter, cupLetter: res.cupLetter, source: 'precision-6pt' }
          }));
        } catch (e) {}
      }
    }

    unitSel.addEventListener('change', () => { convertUnit(); update(true); });
    torsoSel.addEventListener('change', () => update(true));
    Object.values(fields).forEach(el => el.addEventListener('input', () => update(true)));
    update(false);
  }

  document.querySelectorAll('[data-precision-mode]').forEach(wire);
})(window.BraCalculator);
