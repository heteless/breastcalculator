/* Interactive Brand Bra Size Calculator — 100% local in-browser arithmetic. */
(() => {
  'use strict';

  const US_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J', 'K', 'L'];
  const UK_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG', 'H', 'HH'];
  const EU_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

  const BRANDS = {
    'victorias-secret': {
      name: "Victoria's Secret",
      system: 'US',
      bandBias: 0,
      fitCue: "Victoria's Secret bands often use softer, stretchier microfiber wings. If your snug underbust sits right between two even bands, testing the firmer band on the loosest hook usually prevents the back from climbing after a few wears.",
      maxCupIndex: 7 // up to G in core range
    },
    'wacoal': {
      name: 'Wacoal',
      system: 'US',
      bandBias: 0,
      fitCue: 'Wacoal bands are known for structured, true-to-measure tension that holds its shape well. If you measure on the upper edge of a band number and prefer a gentler clasp feel, compare your sister size one band up.',
      maxCupIndex: 9 // up to I
    },
    'panache': {
      name: 'Panache',
      system: 'UK',
      bandBias: 0,
      fitCue: 'Panache grades in native UK cup letters (DD, E, F, FF, G, GG, H) with firm, supportive bands and deeper seamed cups. Always shop by the UK letter on the tag rather than a converted US letter.',
      maxCupIndex: 12
    },
    'chantelle': {
      name: 'Chantelle',
      system: 'FR',
      bandBias: 0,
      fitCue: 'Chantelle is graded in French sizing, where band numbers equal EU + 15 (for example, US 34 = EU 75 = FR 90) and cup letters run single-letter (D, E, F, G, H) with no double letters.',
      maxCupIndex: 9
    },
    'skims': {
      name: 'Skims',
      system: 'US',
      bandBias: 0,
      fitCue: 'Skims sculpting microfiber and Seamless Sculpt styles can feel noticeably snugger on the first wear than relaxed cotton bralettes. Check whether the style is numbered (30–46) or alpha-sized (XXS–4X) before ordering.',
      maxCupIndex: 8
    },
    'thirdlove': {
      name: 'ThirdLove',
      system: 'US',
      bandBias: 0,
      fitCue: 'ThirdLove uses US band and cup letters plus half-cup increments (A½–E½). If your bust-minus-underbust difference lands right near a half-inch (such as 3.5" or 4.5"), a half-cup can soften minor top-edge gaping.',
      supportsHalfCup: true,
      maxCupIndex: 9
    }
  };

  function toEuBand(usBand) {
    return Math.round((usBand - 28) * 2.5 + 60);
  }

  function toAuBand(usBand) {
    return Math.max(6, usBand - 22);
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function initBrandTool(root) {
    const brandKey = root.getAttribute('data-brand-calc');
    const brand = BRANDS[brandKey];
    if (!brand) return;

    const ubInput = root.querySelector('input[name="underbust"]');
    const bustInput = root.querySelector('input[name="bust"]');
    const unitSelect = root.querySelector('select[name="unit"]');

    const primaryEl = root.querySelector('[data-brand-primary]');
    const primaryLabelEl = root.querySelector('[data-brand-primary-label]');
    const sistersEl = root.querySelector('[data-brand-sisters]');
    const intlEl = root.querySelector('[data-brand-intl]');
    const noteEl = root.querySelector('[data-brand-note]');
    const guideLinkEl = root.querySelector('[data-brand-guide]');

    function update() {
      const unit = unitSelect ? unitSelect.value : 'in';
      const rawUb = parseFloat(ubInput.value);
      const rawBust = parseFloat(bustInput.value);
      if (!Number.isFinite(rawUb) || !Number.isFinite(rawBust) || rawUb <= 0 || rawBust <= 0) return;

      const ubIn = unit === 'cm' ? rawUb / 2.54 : rawUb;
      const bustIn = unit === 'cm' ? rawBust / 2.54 : rawBust;

      // Modern +0 snug underbust rounded to nearest even band (28–48)
      const usBand = clamp(Math.round(ubIn / 2) * 2, 28, 48);
      const exactDiff = Math.max(0, bustIn - usBand);
      const cupIdx = clamp(Math.round(exactDiff), 0, US_CUPS.length - 1);

      const usCup = US_CUPS[cupIdx];
      const ukCup = UK_CUPS[cupIdx];
      const euCup = EU_CUPS[cupIdx];
      const euBand = toEuBand(usBand);
      const frBand = euBand + 15;
      const auBand = toAuBand(usBand);

      const usLabel = usBand + usCup;
      const ukLabel = usBand + ukCup;
      const euLabel = euBand + euCup;
      const frLabel = frBand + euCup;
      const auLabel = auBand + ukCup;

      // Primary brand-native output
      let brandDisplay = usLabel;
      if (brand.system === 'UK') brandDisplay = 'UK ' + ukLabel;
      else if (brand.system === 'FR') brandDisplay = 'FR ' + frLabel;
      else if (brand.supportsHalfCup) {
        const frac = exactDiff - Math.floor(exactDiff);
        const baseIdx = clamp(Math.floor(exactDiff), 1, 5);
        if (frac >= 0.35 && frac <= 0.65 && exactDiff >= 1.35 && exactDiff <= 5.65) {
          brandDisplay = usBand + US_CUPS[baseIdx] + '½ (or ' + usLabel + ')';
        } else {
          brandDisplay = 'US ' + usLabel;
        }
      } else {
        brandDisplay = 'US ' + usLabel;
      }

      // Sister sizes in US / native system
      const tighterBand = usBand - 2;
      const looserBand = usBand + 2;
      const cupArr = brand.system === 'UK' ? UK_CUPS : brand.system === 'FR' ? EU_CUPS : US_CUPS;
      const bandBase = brand.system === 'FR' ? frBand : usBand;
      const bandStep = brand.system === 'FR' ? 5 : 2;
      const sisterParts = [];
      if (usBand > 28 && cupIdx < cupArr.length - 1) {
        sisterParts.push((bandBase - bandStep) + cupArr[cupIdx + 1] + ' (firmer)');
      }
      if (usBand < 48 && cupIdx > 0) {
        sisterParts.push((bandBase + bandStep) + cupArr[cupIdx - 1] + ' (roomier)');
      }

      if (primaryEl) primaryEl.textContent = brandDisplay;
      if (primaryLabelEl) primaryLabelEl.textContent = brand.name + ' (' + brand.system + ' sizing)';
      if (sistersEl) sistersEl.textContent = sisterParts.join(' · ') || '—';
      if (intlEl) intlEl.textContent = 'US ' + usLabel + ' · UK ' + ukLabel + ' · EU ' + euLabel + ' · FR ' + frLabel + ' · AU ' + auLabel;

      let extraNote = brand.fitCue;
      if (cupIdx > brand.maxCupIndex) {
        extraNote += ' Note: ' + brandDisplay + ' may sit above ' + brand.name + '\'s core stock range; compare UK full-bust brands like Panache, Freya, or Elomi for wider cup depth selection.';
      }
      if (noteEl) noteEl.textContent = extraNote;

      if (guideLinkEl) {
        const validGuides = new Set(['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G']);
        if (usBand >= 28 && usBand <= 44 && validGuides.has(usCup)) {
          const slug = (usBand + usCup).toLowerCase();
          guideLinkEl.href = '/bra-size-guide/' + slug + '/';
          guideLinkEl.textContent = 'Read the complete ' + usLabel + ' measurement & fit guide →';
          guideLinkEl.hidden = false;
        } else {
          guideLinkEl.href = '/tools/bra-size-converter/';
          guideLinkEl.textContent = 'Open the full international bra size converter →';
          guideLinkEl.hidden = false;
        }
      }
    }

    if (unitSelect) {
      unitSelect.addEventListener('change', () => {
        const rawUb = parseFloat(ubInput.value);
        const rawBust = parseFloat(bustInput.value);
        if (unitSelect.value === 'cm') {
          if (Number.isFinite(rawUb) && rawUb < 60) ubInput.value = (rawUb * 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust < 70) bustInput.value = (rawBust * 2.54).toFixed(1);
        } else {
          if (Number.isFinite(rawUb) && rawUb >= 55) ubInput.value = (rawUb / 2.54).toFixed(1);
          if (Number.isFinite(rawBust) && rawBust >= 60) bustInput.value = (rawBust / 2.54).toFixed(1);
        }
        update();
      });
    }

    [ubInput, bustInput].forEach(el => {
      if (el) el.addEventListener('input', update);
    });
    update();
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-brand-calc]').forEach(initBrandTool);
  });
})();
