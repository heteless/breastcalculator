/* Interactive Brand Bra Size Calculator (12 Brands) + Live Anonymous UGC Band Fit Verdict. */
(() => {
  'use strict';

  const US_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J', 'K', 'L'];
  const UK_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG', 'H', 'HH'];
  const EU_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  const THIRDLOVE_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

  const BRANDS = {
    'victorias-secret': {
      name: "Victoria's Secret",
      system: 'US',
      fitCue: "Victoria's Secret bands often use softer, stretchier microfiber wings. If your snug underbust sits right between two even bands, testing the firmer band on the loosest hook usually prevents the back from climbing after a few wears.",
      maxCupIndex: 7
    },
    'wacoal': {
      name: 'Wacoal',
      system: 'US',
      fitCue: 'Wacoal bands are known for structured, true-to-measure tension that holds its shape well. If you measure on the upper edge of a band number and prefer a gentler clasp feel, compare your sister size one band up.',
      maxCupIndex: 9
    },
    'panache': {
      name: 'Panache',
      system: 'UK',
      fitCue: 'Panache grades in native UK cup letters (DD, E, F, FF, G, GG, H) with firm, supportive bands and deeper seamed cups. Always shop by the UK letter on the tag rather than a converted US letter.',
      maxCupIndex: 12
    },
    'chantelle': {
      name: 'Chantelle',
      system: 'FR',
      fitCue: 'Chantelle grades in French/European sizing (FR = EU + 15; US 30–44 ≈ FR 80–115, single-letter cups A–J). Note that US retail tags often print converted US cup letters (DD/DDD/G/H) alongside the FR label—always verify which column you are reading.',
      maxCupIndex: 9
    },
    'skims': {
      name: 'Skims',
      system: 'US',
      fitCue: 'Skims structured bras span US 30–46 (select extended lines up to 48) and cups AA–H with soft second-skin recovery, while Seamless Sculpt and compression styles feel noticeably snugger around the ribcage. Verify whether a style uses numbered bands or alpha tiers (XXS–4X/5X).',
      maxCupIndex: 8
    },
    'thirdlove': {
      name: 'ThirdLove',
      system: 'THIRDLOVE',
      fitCue: 'ThirdLove spans US bands 30–48 (core 24/7 Classic 32–48) with native single-letter cups after D (E = US DD, F = US DDD, G, H, I) plus half-cup increments (A½–E½). If your bust-minus-underbust difference sits near a half-inch (such as 3.5" or 4.5"), a half-cup often softens minor top-edge gaping.',
      supportsHalfCup: true,
      maxCupIndex: 9
    },
    'freya': {
      name: 'Freya',
      system: 'UK',
      fitCue: 'Freya uses native UK sizing (28–40, up to K cup) with softer, stretchier wings than Panache. If your underbust falls right between two even numbers, testing the firmer band on the loosest hook helps keep the back anchored.',
      maxCupIndex: 12
    },
    'elomi': {
      name: 'Elomi',
      system: 'UK',
      fitCue: 'Elomi specializes in fuller busts and extended bands (UK 32–48, DD–K+) with comfortable true-to-size bands, slightly wider underwires, and multi-part side-support cups like Matilda and Morgan.',
      maxCupIndex: 12
    },
    'natori': {
      name: 'Natori',
      system: 'US',
      fitCue: 'Natori core collections span US bands 30–40 (select styles 28–44) and cups A–DDD with select styles up to G. Signature molded plunges like Feathers run shallow and firm out of the box—if you sit at the top of a band number, compare one roomier sister size or cup step up.',
      maxCupIndex: 7
    },
    'aerie': {
      name: 'Aerie',
      system: 'US',
      fitCue: 'Aerie uses US sizing (30–42, AA–DDD core with select online G styles). Structured and push-up lines can feel snugger in the band at first, whereas Real Sunnie and cotton wireless styles relax gently after a few washes.',
      maxCupIndex: 6
    },
    'savage-x-fenty': {
      name: 'Savage X Fenty',
      system: 'US',
      fitCue: 'Savage X Fenty spans US bands 30–46 and cups A–I across extended collections (many core fashion styles stop at DD/DDD/G). Many wearers report unlined lace and mesh bands running snug—start from your true +0 measurement and compare your roomier sister size if between bands.',
      maxCupIndex: 9
    },
    'lululemon': {
      name: 'Lululemon',
      system: 'LULU',
      fitCue: 'Lululemon compressive sports bras (such as Energy Bra) run noticeably snug around the ribcage for bounce control across numeric sizes 0–20. If you sit between two numeric sizes (e.g., 6 and 8), sizing up one number usually improves breathing comfort.',
      maxCupIndex: 8
    }
  };

  function toEuBand(usBand) { return Math.round((usBand - 28) * 2.5 + 60); }
  function toAuBand(usBand) { return Math.max(6, usBand - 22); }
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  function toLululemonSize(usBand, cupIdx) {
    let num = 6;
    if (usBand <= 26) num = 0;
    else if (usBand === 28) num = 2;
    else if (usBand === 30) num = 4;
    else if (usBand === 32) num = 6;
    else if (usBand === 34) num = 8;
    else if (usBand === 36) num = 10;
    else if (usBand === 38) num = 12;
    else if (usBand === 40) num = 14;
    else if (usBand === 42) num = 16;
    else if (usBand === 44) num = 18;
    else num = 20;
    const cupTier = cupIdx <= 2 ? 'A/B Cup'
      : cupIdx === 3 ? 'B/C Cup'
      : cupIdx === 4 ? 'C/D Cup'
      : cupIdx <= 6 ? 'DD/DDD Cup'
      : 'G+ Cup (choose bra-sized clasp style)';
    return { num, nextNum: Math.min(20, num + 2), cupTier };
  }

  function mountCommunityVerdict(root, brandKey, brandName) {
    if (root.querySelector('[data-ugc-verdict]')) return;
    const styleSlug = 'brand-' + brandKey;
    const votedKey = 'bc_fit_vote_' + styleSlug;
    let voted = '';
    try { voted = localStorage.getItem(votedKey) || ''; } catch {}

    const box = document.createElement('div');
    box.className = 'bc-ugc-verdict';
    box.setAttribute('data-ugc-verdict', styleSlug);
    box.innerHTML =
      '<div class="bc-ugc-verdict-head">' +
        '<strong>Community Band Fit Verdict &middot; ' + brandName + '</strong>' +
        '<span data-ugc-total>Anonymous reader feedback · Verified public sizing tables (2026)</span>' +
      '</div>' +
      '<div class="bc-ugc-bars">' +
        '<div class="bc-ugc-bar-item"><span>Runs Tight: <strong data-ugc-pct="tight">&mdash;</strong></span><div class="bc-ugc-bar-track"><div class="bc-ugc-bar-fill" data-ugc-bar="tight" style="width:0%"></div></div></div>' +
        '<div class="bc-ugc-bar-item"><span>True to Size: <strong data-ugc-pct="true">&mdash;</strong></span><div class="bc-ugc-bar-track"><div class="bc-ugc-bar-fill" data-ugc-bar="true" style="width:0%"></div></div></div>' +
        '<div class="bc-ugc-bar-item"><span>Runs Loose: <strong data-ugc-pct="loose">&mdash;</strong></span><div class="bc-ugc-bar-track"><div class="bc-ugc-bar-fill" data-ugc-bar="loose" style="width:0%"></div></div></div>' +
      '</div>' +
      '<div class="bc-ugc-actions bc-diag-vote">' +
        '<small>Own a ' + brandName + ' bra? Share anonymous band feedback:</small>' +
        '<button type="button" data-ugc-vote="tight">Runs Tight</button>' +
        '<button type="button" data-ugc-vote="true">True to Size</button>' +
        '<button type="button" data-ugc-vote="loose">Runs Loose</button>' +
      '</div>';

    const engagement = root.querySelector('.site-engagement');
    if (engagement && engagement.parentNode) {
      engagement.parentNode.insertBefore(box, engagement);
    } else {
      root.appendChild(box);
    }

    function renderCounts(counts) {
      const t = (counts && counts.tight) || 0;
      const tr = (counts && counts.true) || 0;
      const l = (counts && counts.loose) || 0;
      const sum = t + tr + l;
      const totalEl = box.querySelector('[data-ugc-total]');
      if (totalEl) {
        totalEl.textContent = sum > 0
          ? sum + ' anonymous ' + (sum === 1 ? 'vote' : 'votes') + ' · zero personal data'
          : 'Be the first to share anonymous band feedback';
      }
      const pairs = [['tight', t], ['true', tr], ['loose', l]];
      pairs.forEach(([k, val]) => {
        const pct = sum > 0 ? Math.round((val / sum) * 100) : 0;
        const pEl = box.querySelector('[data-ugc-pct="' + k + '"]');
        const bEl = box.querySelector('[data-ugc-bar="' + k + '"]');
        if (pEl) pEl.textContent = sum > 0 ? pct + '% (' + val + ')' : '—';
        if (bEl) bEl.style.width = pct + '%';
      });
      box.querySelectorAll('[data-ugc-vote]').forEach(btn => {
        btn.classList.toggle('is-voted', btn.getAttribute('data-ugc-vote') === voted);
      });
    }

    fetch('/api/fit-feedback', { credentials: 'omit' })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) renderCounts(data[styleSlug]); })
      .catch(() => renderCounts(null));

    box.querySelectorAll('[data-ugc-vote]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (voted) return;
        const choice = btn.getAttribute('data-ugc-vote');
        voted = choice;
        try { localStorage.setItem(votedKey, choice); } catch {}
        btn.classList.add('is-voted');
        fetch('/api/fit-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ style: styleSlug, vote: choice })
        })
          .then(r => r.ok ? r.json() : null)
          .then(data => { if (data && data.counts) renderCounts(data.counts); })
          .catch(() => {});
      });
    });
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

      let brandDisplay = 'US ' + usLabel;
      let sisterText = '';
      if (brand.system === 'UK') {
        brandDisplay = 'UK ' + ukLabel;
      } else if (brand.system === 'FR') {
        brandDisplay = 'FR ' + frLabel;
      } else if (brand.system === 'LULU') {
        const lulu = toLululemonSize(usBand, cupIdx);
        brandDisplay = 'Size ' + lulu.num + ' (' + lulu.cupTier + ')';
        sisterText = 'Size ' + lulu.nextNum + ' (for compressive Energy Bra) · Bra-sized ' + usLabel;
      } else if (brand.system === 'THIRDLOVE' || brand.supportsHalfCup) {
        const tlCup = THIRDLOVE_CUPS[cupIdx];
        const tlLabel = usBand + tlCup;
        const usAlias = tlCup !== usCup ? ' (US ' + usLabel + ')' : '';
        const frac = exactDiff - Math.floor(exactDiff);
        const baseIdx = clamp(Math.floor(exactDiff), 1, 5);
        if (frac >= 0.35 && frac <= 0.65 && exactDiff >= 1.35 && exactDiff <= 5.65) {
          brandDisplay = usBand + THIRDLOVE_CUPS[baseIdx] + '½ (or ' + tlLabel + usAlias + ')';
        } else {
          brandDisplay = tlLabel + usAlias;
        }
      }

      if (!sisterText) {
        const cupArr = brand.system === 'UK' ? UK_CUPS
          : brand.system === 'FR' ? EU_CUPS
          : brand.system === 'THIRDLOVE' ? THIRDLOVE_CUPS
          : US_CUPS;
        const bandBase = brand.system === 'FR' ? frBand : usBand;
        const bandStep = brand.system === 'FR' ? 5 : 2;
        const sisterParts = [];
        if (usBand > 28 && cupIdx < cupArr.length - 1) {
          sisterParts.push((bandBase - bandStep) + cupArr[cupIdx + 1] + ' (firmer)');
        }
        if (usBand < 48 && cupIdx > 0) {
          sisterParts.push((bandBase + bandStep) + cupArr[cupIdx - 1] + ' (roomier)');
        }
        sisterText = sisterParts.join(' · ') || '—';
      }

      if (primaryEl) primaryEl.textContent = brandDisplay;
      if (primaryLabelEl) {
        primaryLabelEl.textContent = brand.system === 'LULU'
          ? 'Lululemon Numeric Size'
          : brand.system === 'THIRDLOVE'
            ? 'ThirdLove Native Tag (US Bands)'
            : brand.name + ' (' + brand.system + ' sizing)';
      }
      if (sistersEl) sistersEl.textContent = sisterText;
      if (intlEl) intlEl.textContent = 'US ' + usLabel + ' · UK ' + ukLabel + ' · EU ' + euLabel + ' · FR ' + frLabel + ' · AU ' + auLabel;

      let extraNote = brand.fitCue;
      if (cupIdx > brand.maxCupIndex) {
        extraNote += ' Note: ' + brandDisplay + ' may sit above ' + brand.name + "'s core stock range; compare UK full-bust brands like Panache, Freya, or Elomi for wider cup depth selection.";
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

    [ubInput, bustInput].forEach(el => { if (el) el.addEventListener('input', update); });
    update();
    mountCommunityVerdict(root, brandKey, brand.name);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-brand-calc]').forEach(initBrandTool);
  });
})();
