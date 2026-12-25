/* Cross-Brand Bra Size Finder (12 Verified Houses) + Live Community Fit Verdict + URL Hash Share.
 * Pure client-side conversion using public brand sizing systems.
 */
(() => {
  'use strict';
  const root = document.querySelector('[data-cross-brand-finder]');
  if (!root || !window.BraCalculator) return;

  const US_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J'];
  const UK_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG'];
  const EU_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

  const BRANDS = {
    'victorias-secret': { name: "Victoria's Secret", sys: 'US', tension: 'loose', note: 'Softer microfiber wings; consider your snug +0 band.', url: '/brands/victorias-secret-bra-size-calculator/' },
    'wacoal': { name: 'Wacoal', sys: 'US', tension: 'firm', note: 'Structured, firm bands; compare one band up if between sizes.', url: '/brands/wacoal-bra-size-chart/' },
    'panache': { name: 'Panache (UK)', sys: 'UK', tension: 'firm', note: 'Firm UK bands and deeper seamed cups; buy native UK tag.', url: '/brands/panache-uk-to-us-size/' },
    'freya': { name: 'Freya (UK)', sys: 'UK', tension: 'standard', note: 'Lighter wires and slightly stretchier UK wings than Panache.', url: '/brands/freya-uk-to-us-size/' },
    'elomi': { name: 'Elomi (UK)', sys: 'UK', tension: 'standard', note: 'Full-bust UK sizing (32–48) with wider wires & side support.', url: '/brands/elomi-bra-size-calculator/' },
    'chantelle': { name: 'Chantelle (FR)', sys: 'FR', tension: 'standard', note: 'French band = EU + 15; verify native FR vs converted US tag.', url: '/brands/chantelle-french-to-us-size/' },
    'thirdlove': { name: 'ThirdLove', sys: 'EU', tension: 'standard', note: 'Uses single-letter cups past D (E = US DD, F = US DDD) + half-cups.', url: '/brands/thirdlove-bra-size-chart/' },
    'skims': { name: 'Skims', sys: 'US', tension: 'firm', note: 'Sculpt & compression lines run snugger around the ribcage.', url: '/brands/skims-bra-size-guide/' },
    'natori': { name: 'Natori', sys: 'US', tension: 'firm', note: 'Shallow contour plunges (like Feathers) run snug out of the box.', url: '/brands/natori-bra-size-chart/' },
    'aerie': { name: 'Aerie', sys: 'US', tension: 'standard', note: 'Wireless cotton stretches softly; push-up bands feel firmer.', url: '/brands/aerie-bra-size-calculator/' },
    'savage-x-fenty': { name: 'Savage X Fenty', sys: 'US', tension: 'firm', note: 'Mesh & lace bands often feel snug; check sister size if between.', url: '/brands/savage-x-fenty-bra-size-calculator/' },
    'lululemon': { name: 'Lululemon', sys: 'LULU', tension: 'firm', note: 'High-compression numeric sizing (0–20); size up if between.', url: '/brands/lululemon-sports-bra-size-calculator/' }
  };

  function toEuBand(b) { return Math.round((b - 28) * 2.5 + 60); }
  function toLulu(b, cIdx) {
    const map = { 28: 2, 30: 4, 32: 6, 34: 8, 36: 10, 38: 12, 40: 14, 42: 16, 44: 18 };
    let n = map[b] || 8;
    if (cIdx >= 6) n = Math.min(20, n + 2);
    return `Size ${n}`;
  }

  function formatFor(brandKey, band, cupIdx) {
    const br = BRANDS[brandKey];
    const ci = Math.max(0, Math.min(US_CUPS.length - 1, cupIdx));
    if (br.sys === 'UK') return `UK ${band}${UK_CUPS[ci]}`;
    if (br.sys === 'FR') return `FR ${toEuBand(band) + 15}${EU_CUPS[ci]}`;
    if (br.sys === 'EU') return `US ${band}${EU_CUPS[ci]} (single-letter)`;
    if (br.sys === 'LULU') return `${toLulu(band, ci)} (~${band}${US_CUPS[ci]})`;
    return `US ${band}${US_CUPS[ci]}`;
  }

  const fromBrandEl = root.querySelector('[data-cb-from-brand]');
  const fromBandEl = root.querySelector('[data-cb-from-band]');
  const fromCupEl = root.querySelector('[data-cb-from-cup]');
  const toBrandEl = root.querySelector('[data-cb-to-brand]');
  const outEl = root.querySelector('[data-cb-output]');
  const matrixEl = root.querySelector('[data-cb-matrix]');

  // Restore privacy-safe preset from URL hash (e.g. #from=victorias-secret&band=34&cup=D&to=panache)
  function applyHash() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h.includes('=')) return;
    const p = new URLSearchParams(h);
    const fb = p.get('from');
    const tb = p.get('to');
    const bd = p.get('band');
    const cp = p.get('cup');
    if (fb && BRANDS[fb]) fromBrandEl.value = fb;
    if (tb && BRANDS[tb]) toBrandEl.value = tb;
    if (bd && ['28','30','32','34','36','38','40','42','44'].includes(bd)) fromBandEl.value = bd;
    if (cp) {
      const idx = US_CUPS.indexOf(cp.toUpperCase());
      if (idx >= 0) fromCupEl.value = String(idx);
    }
  }

  function buildShareUrl(fKey, band, cupIdx, tKey) {
    return `${location.origin}${location.pathname}#from=${encodeURIComponent(fKey)}&band=${band}&cup=${encodeURIComponent(US_CUPS[cupIdx])}&to=${encodeURIComponent(tKey)}`;
  }

  // Fetch /api/fit-feedback once (returns map { "brand-panache": { tight, true, loose }, ... })
  let feedbackPromise = null;
  function getAllFeedback() {
    if (!feedbackPromise) {
      feedbackPromise = fetch('/api/fit-feedback', { credentials: 'omit', cache: 'no-store' })
        .then(r => r.ok ? r.json() : null)
        .catch(() => null);
    }
    return feedbackPromise;
  }

  async function renderFeedback(brandKey, targetNode) {
    const all = await getAllFeedback();
    if (!all || !targetNode.isConnected) return;
    const counts = all['brand-' + brandKey];
    if (!counts) {
      targetNode.textContent = 'No anonymous band-fit votes logged yet for this house — vote on its brand guide page.';
      return;
    }
    const tight = Number(counts.tight) || 0;
    const trueFit = Number(counts.true) || 0;
    const loose = Number(counts.loose) || 0;
    const total = tight + trueFit + loose;
    if (total > 0) {
      const pct = v => Math.round((v / total) * 100);
      targetNode.textContent = `Live community band votes (${total}): ${pct(tight)}% tight · ${pct(trueFit)}% true to size · ${pct(loose)}% loose`;
    } else {
      targetNode.textContent = 'Be the first to share anonymous band feedback on this brand page.';
    }
  }

  function update(syncHash) {
    const fKey = fromBrandEl.value;
    const tKey = toBrandEl.value;
    const band = Number(fromBandEl.value) || 32;
    const cupIdx = Number(fromCupEl.value) || 4;
    const fromBr = BRANDS[fKey];
    const toBr = BRANDS[tKey];

    const shareUrl = buildShareUrl(fKey, band, cupIdx, tKey);
    if (syncHash && typeof history.replaceState === 'function') {
      try { history.replaceState(null, '', '#' + shareUrl.split('#')[1]); } catch {}
    }

    let tip = 'Both houses share comparable baseline band tension — start from the equivalent tag below.';
    if (fromBr.tension === 'loose' && toBr.tension === 'firm') {
      tip = `${toBr.name} typically feels firmer in the band than ${fromBr.name}. If your current ${band}${US_CUPS[cupIdx]} is already snug, also test sister size ${formatFor(tKey, Math.min(44, band + 2), Math.max(0, cupIdx - 1))}.`;
    } else if (fromBr.tension === 'firm' && toBr.tension === 'loose') {
      tip = `${toBr.name} typically has stretchier wings than ${fromBr.name}. Fasten on the loosest hook or compare sister size ${formatFor(tKey, Math.max(28, band - 2), Math.min(US_CUPS.length - 1, cupIdx + 1))}.`;
    }

    outEl.replaceChildren();
    const card = document.createElement('div');
    card.style.cssText = 'padding:1rem 1.2rem;border-radius:12px;background:#fffaf5;border:1px solid #e2c6ca;margin-top:0.9rem';

    const eyebrow = document.createElement('p');
    eyebrow.style.cssText = 'margin:0 0 0.25rem;font-size:0.75rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#8f4a53';
    eyebrow.textContent = `Recommended Starting Size in ${toBr.name}`;

    const big = document.createElement('p');
    big.style.cssText = 'margin:0 0 0.45rem;font-family:var(--font-serif);font-size:2rem;font-weight:600;color:#32241e';
    big.textContent = formatFor(tKey, band, cupIdx);

    const noteP = document.createElement('p');
    noteP.style.cssText = 'margin:0 0 0.45rem;font-size:0.9rem;color:#4f3d34;line-height:1.55';
    noteP.textContent = `${tip} Brand note: ${toBr.note}`;

    const votesP = document.createElement('p');
    votesP.setAttribute('data-cb-votes', '');
    votesP.style.cssText = 'margin:0 0 0.65rem;font-size:0.82rem;color:#6b564c;font-style:italic';
    votesP.textContent = 'Checking anonymous community band feedback…';

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:0.75rem';

    const guideLink = document.createElement('a');
    guideLink.href = toBr.url;
    guideLink.style.cssText = 'font-size:0.88rem;font-weight:600;color:#8f4a53';
    guideLink.textContent = `Open full ${toBr.name} size calculator →`;

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.style.cssText = 'min-height:36px;padding:0.35rem 0.9rem;border-radius:999px;border:1px solid #c99ca2;background:#fffdfb;color:#743942;font-size:0.8rem;font-weight:600;cursor:pointer';
    copyBtn.textContent = 'Copy shareable result link';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copyBtn.textContent = 'Link copied ✓';
        setTimeout(() => { copyBtn.textContent = 'Copy shareable result link'; }, 2200);
      } catch {
        copyBtn.textContent = 'Ready in address bar';
      }
    });

    actions.append(guideLink, copyBtn);
    card.append(eyebrow, big, noteP, votesP, actions);
    outEl.append(card);
    renderFeedback(tKey, votesP);

    if (matrixEl) {
      matrixEl.replaceChildren();
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      const tbl = document.createElement('table');
      tbl.className = 'data-table';
      const thead = document.createElement('thead');
      thead.innerHTML = '<tr><th scope="col">Brand</th><th scope="col">Equivalent Starting Size</th><th scope="col">Band Feel</th></tr>';
      const tbody = document.createElement('tbody');
      for (const [k, br] of Object.entries(BRANDS)) {
        const tr = document.createElement('tr');
        if (k === tKey) tr.style.background = '#f8ecee';
        const th = document.createElement('th');
        th.scope = 'row';
        const a = document.createElement('a');
        a.href = br.url;
        a.textContent = br.name;
        th.append(a);
        const td1 = document.createElement('td');
        const st = document.createElement('strong');
        st.textContent = formatFor(k, band, cupIdx);
        td1.append(st);
        const td2 = document.createElement('td');
        td2.textContent = br.tension === 'firm' ? 'Firmer' : br.tension === 'loose' ? 'Stretchier' : 'True';
        tr.append(th, td1, td2);
        tbody.append(tr);
      }
      tbl.append(thead, tbody);
      wrap.append(tbl);
      matrixEl.append(wrap);
    }
  }

  let isRestoring = false;
  function syncAtelierTriggers() {
    isRestoring = true;
    for (const el of [fromBrandEl, fromBandEl, fromCupEl, toBrandEl]) {
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    isRestoring = false;
  }

  applyHash();
  for (const el of [fromBrandEl, fromBandEl, fromCupEl, toBrandEl]) {
    el.addEventListener('change', () => {
      if (!isRestoring) update(true);
    });
  }
  update(false);
  syncAtelierTriggers();
  requestAnimationFrame(syncAtelierTriggers);
})();
