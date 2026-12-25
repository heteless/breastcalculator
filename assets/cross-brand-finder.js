/* Cross-Brand Bra Size Finder (12 Verified Houses) + Live Community Fit Verdict.
 * Pure client-side conversion using public brand sizing systems.
 */
(() => {
  'use strict';
  const root = document.querySelector('[data-cross-brand-finder]');
  if (!root || !window.BraCalculator) return;

  const US_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J'];
  const UK_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG'];
  const EU_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const BANDS = [28, 30, 32, 34, 36, 38, 40, 42, 44];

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

  async function loadFeedback(brandKey, targetNode) {
    try {
      const r = await fetch(`/api/fit-feedback?item=${encodeURIComponent('brand-' + brandKey)}`, { cache: 'no-store' });
      if (!r.ok) return;
      const d = await r.json();
      const total = (d.tight || 0) + (d.true || 0) + (d.loose || 0);
      if (total > 0) {
        const pct = v => Math.round((v / total) * 100);
        targetNode.textContent = `Community fit votes (${total}): ${pct(d.tight || 0)}% tight · ${pct(d.true || 0)}% true · ${pct(d.loose || 0)}% loose`;
      }
    } catch { /* silent on local static preview */ }
  }

  function update() {
    const fKey = fromBrandEl.value;
    const tKey = toBrandEl.value;
    const band = Number(fromBandEl.value) || 32;
    const cupIdx = Number(fromCupEl.value) || 4;
    const fromBr = BRANDS[fKey];
    const toBr = BRANDS[tKey];

    // Cross-brand tension advisory
    let tip = 'Both houses share comparable baseline band tension — start from the equivalent tag below.';
    if (fromBr.tension === 'loose' && toBr.tension === 'firm') {
      tip = `${toBr.name} typically feels firmer in the band than ${fromBr.name}. If your current ${band}${US_CUPS[cupIdx]} is already snug, also test sister size ${formatFor(tKey, Math.min(44, band + 2), Math.max(0, cupIdx - 1))}.`;
    } else if (fromBr.tension === 'firm' && toBr.tension === 'loose') {
      tip = `${toBr.name} typically has stretchier wings than ${fromBr.name}. Fasten on the loosest hook or compare sister size ${formatFor(tKey, Math.max(28, band - 2), Math.min(US_CUPS.length - 1, cupIdx + 1))}.`;
    }

    outEl.replaceChildren();
    const card = document.createElement('div');
    card.style.cssText = 'padding:1rem 1.2rem;border-radius:12px;background:#fffaf5;border:1px solid #e2c6ca;margin-top:0.9rem';
    card.innerHTML =
      `<p style="margin:0 0 0.25rem;font-size:0.75rem;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#8f4a53">Recommended Starting Size in ${toBr.name}</p>` +
      `<p style="margin:0 0 0.45rem;font-family:var(--font-serif);font-size:2rem;font-weight:600;color:#32241e">${formatFor(tKey, band, cupIdx)}</p>` +
      `<p style="margin:0 0 0.45rem;font-size:0.9rem;color:#4f3d34;line-height:1.55">${tip} <strong>Brand note:</strong> ${toBr.note}</p>` +
      `<p data-cb-votes style="margin:0 0 0.5rem;font-size:0.82rem;color:#6b564c;font-style:italic">Anonymous reader fit feedback loads automatically when votes exist.</p>` +
      `<a href="${toBr.url}" style="font-size:0.88rem;font-weight:600;color:#8f4a53">Open full ${toBr.name} size calculator &rarr;</a>`;
    outEl.append(card);
    loadFeedback(tKey, card.querySelector('[data-cb-votes]'));

    // All 12 brands table
    if (matrixEl) {
      const rows = Object.entries(BRANDS).map(([k, br]) =>
        `<tr${k === tKey ? ' style="background:#f8ecee"' : ''}>` +
        `<th scope="row"><a href="${br.url}">${br.name}</a></th>` +
        `<td><strong>${formatFor(k, band, cupIdx)}</strong></td>` +
        `<td>${br.tension === 'firm' ? 'Firmer' : br.tension === 'loose' ? 'Stretchier' : 'True'}</td>` +
        `</tr>`
      ).join('');
      matrixEl.innerHTML =
        `<div class="table-wrap"><table class="data-table"><thead><tr><th scope="col">Brand</th><th scope="col">Equivalent Starting Size</th><th scope="col">Band Feel</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }
  }

  for (const el of [fromBrandEl, fromBandEl, fromCupEl, toBrandEl]) {
    el.addEventListener('change', update);
  }
  update();
})();
