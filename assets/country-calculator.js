/* Client-side localized Country Bra Size Calculator (UK/AU/CA/IN/IE/NZ/JP/KR) */
(function () {
  'use strict';

  var US_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J', 'K', 'L'];
  var UK_CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'E', 'F', 'FF', 'G', 'GG', 'H', 'HH'];
  var EU_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
  var JP_CUPS = ['AA', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

  function computeAll(underbustVal, bustVal, unit) {
    var ubIn = unit === 'cm' ? (underbustVal / 2.54) : underbustVal;
    var bIn = unit === 'cm' ? (bustVal / 2.54) : bustVal;
    if (!isFinite(ubIn) || !isFinite(bIn) || ubIn < 22 || ubIn > 56 || bIn < ubIn || bIn > 72) {
      return null;
    }
    var band = Math.round(ubIn / 2) * 2;
    if (band < 26) band = 26;
    if (band > 54) band = 54;
    var diff = Math.max(0, Math.min(US_CUPS.length - 1, Math.round(bIn - band)));
    var usCup = US_CUPS[diff];
    var ukCup = UK_CUPS[diff];
    var euBand = Math.round((band - 4) * 2.5 / 5) * 5;
    if (euBand < 55) euBand = 55;
    var euCup = EU_CUPS[diff];
    var frBand = euBand + 15;
    var auBand = Math.max(4, band - 22);
    // Japan / Korea: metric band matches EU (65-100), cup letter runs ~1 step higher than US on same bust-underbust cm diff
    var jpIdx = Math.min(JP_CUPS.length - 1, diff + (diff >= 1 ? 1 : 0));
    var jpBand = euBand;
    var jpCup = JP_CUPS[jpIdx];
    var krCup = EU_CUPS[diff];
    var inBand = band;
    var inCup = ukCup;
    var sisterDown = band > 28 && diff < US_CUPS.length - 1 ? ((band - 2) + US_CUPS[diff + 1]) : null;
    var sisterUp = band < 52 && diff > 0 ? ((band + 2) + US_CUPS[diff - 1]) : null;

    return {
      band: band,
      diff: diff,
      us: band + usCup,
      ca: band + usCup + ' (US) / ' + band + ukCup + ' (UK)',
      uk: band + ukCup,
      ie: band + ukCup + ' (UK) / ' + euBand + euCup + ' (EU)',
      au: auBand + ukCup,
      nz: auBand + ukCup,
      in: inBand + inCup,
      eu: euBand + euCup,
      fr: frBand + euCup,
      jp: jpBand + jpCup,
      kr: jpBand + krCup,
      sisterDown: sisterDown,
      sisterUp: sisterUp
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    var root = document.querySelector('[data-country-calc]');
    if (!root) return;
    var code = root.getAttribute('data-country-calc');
    var primaryLabel = root.getAttribute('data-country-label') || code.toUpperCase();
    var form = root.querySelector('form');
    var ubEl = root.querySelector('input[name="underbust"]');
    var bEl = root.querySelector('input[name="bust"]');
    var unitBtns = root.querySelectorAll('[data-unit-btn]');
    var outBox = root.querySelector('[data-calc-output]');
    var unit = root.getAttribute('data-default-unit') || 'in';

    function syncUnitUI() {
      unitBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-unit-btn') === unit;
        btn.setAttribute('aria-pressed', String(active));
        btn.style.background = active ? '#8f4a53' : '#fffaf5';
        btn.style.color = active ? '#fff' : '#4a362e';
      });
      var unitSpans = root.querySelectorAll('[data-unit-label]');
      unitSpans.forEach(function (s) { s.textContent = unit; });
      if (ubEl) ubEl.placeholder = unit === 'cm' ? 'e.g. 81' : 'e.g. 32';
      if (bEl) bEl.placeholder = unit === 'cm' ? 'e.g. 94' : 'e.g. 37';
    }

    unitBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = btn.getAttribute('data-unit-btn');
        if (next === unit) return;
        var uVal = parseFloat(ubEl.value);
        var bVal = parseFloat(bEl.value);
        if (isFinite(uVal) && uVal > 0) ubEl.value = (next === 'cm' ? uVal * 2.54 : uVal / 2.54).toFixed(1);
        if (isFinite(bVal) && bVal > 0) bEl.value = (next === 'cm' ? bVal * 2.54 : bVal / 2.54).toFixed(1);
        unit = next;
        syncUnitUI();
      });
    });

    syncUnitUI();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var res = computeAll(parseFloat(ubEl.value), parseFloat(bEl.value), unit);
      if (!res) {
        outBox.hidden = false;
        outBox.innerHTML = '<p style="margin:0;color:#9b2c2c;font-weight:600">Please enter a valid snug underbust and fuller bust measurement (' + (unit === 'cm' ? '56–142 cm underbust' : '22–56 in underbust') + ', with bust &ge; underbust).</p>';
        return;
      }
      var primary = res[code] || res.us;
      var sisters = [res.sisterDown, res.sisterUp].filter(Boolean);
      var vizHref = '/tools/bra-size-visualizer/#a=' + encodeURIComponent(res.us) + '&b=' + encodeURIComponent(res.sisterUp || res.sisterDown || res.us);
      outBox.hidden = false;
      outBox.innerHTML =
        '<div style="padding:1.15rem;border-radius:14px;border:1.5px solid #8f4a53;background:#fff">' +
          '<p style="margin:0 0 4px;font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8f4a53">Estimated ' + primaryLabel + ' Starting Size</p>' +
          '<p style="margin:0 0 .75rem;font-size:1.75rem;font-weight:700;color:#2e1f19">' + primary + '</p>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:.5rem;margin-bottom:.85rem">' +
            '<div style="padding:.5rem .65rem;border-radius:10px;background:#faf4ee"><div style="font-size:.72rem;color:#6c5549">US</div><strong>' + res.us + '</strong></div>' +
            '<div style="padding:.5rem .65rem;border-radius:10px;background:#faf4ee"><div style="font-size:.72rem;color:#6c5549">UK</div><strong>' + res.uk + '</strong></div>' +
            '<div style="padding:.5rem .65rem;border-radius:10px;background:#faf4ee"><div style="font-size:.72rem;color:#6c5549">AU / NZ</div><strong>' + res.au + '</strong></div>' +
            '<div style="padding:.5rem .65rem;border-radius:10px;background:#faf4ee"><div style="font-size:.72rem;color:#6c5549">EU</div><strong>' + res.eu + '</strong></div>' +
            '<div style="padding:.5rem .65rem;border-radius:10px;background:#faf4ee"><div style="font-size:.72rem;color:#6c5549">FR</div><strong>' + res.fr + '</strong></div>' +
            '<div style="padding:.5rem .65rem;border-radius:10px;background:#faf4ee"><div style="font-size:.72rem;color:#6c5549">JP / KR</div><strong>' + res.jp + ' / ' + res.kr + '</strong></div>' +
          '</div>' +
          (sisters.length ? '<p style="margin:0 0 .75rem;font-size:.88rem;color:#4f3c35"><strong>US Sister Sizes:</strong> ' + sisters.join(' &middot; ') + '</p>' : '') +
          '<div style="display:flex;flex-wrap:wrap;gap:.7rem;font-size:.86rem">' +
            '<a href="' + vizHref + '" style="color:#8f4a53;font-weight:700;text-decoration:underline">Compare 1:1 Visual Scale &rarr;</a>' +
            '<a href="/a-bra-that-fits-calculator/" style="color:#4f3c35;font-weight:600;text-decoration:underline">Verify with 6-Measurement Calculator</a>' +
            '<a href="/playbook/" style="color:#4f3c35;font-weight:600;text-decoration:underline">15-Brand Sizing Playbook ($9.90)</a>' +
          '</div>' +
        '</div>';
    });
  });
})();
