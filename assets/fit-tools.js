/* The controls use US band and cup indices internally, even for UK and EU labels. */
(function (api) {
  'use strict';
  const root = document.querySelector('[data-fit-tool]');
  if (!root || !api) return;
  const tool = root.dataset.fitTool;
  const field = name => root.querySelector('[name="' + name + '"]');
  const band = field('band'), cup = field('cup'), system = field('system');
  const cups = api.CUP_SIZES.slice(0, api.CUP_SIZES.indexOf('L') + 1);
  const outputs = root.querySelectorAll('[data-size]');
  const detail = root.querySelector('[data-detail]');
  const label = (b, c) => b >= 28 && b <= 44 && cups[c] ? b + cups[c] : null;

  function update() {
    const b = Number(band.value), c = Number(cup.value);
    const current = label(b, c);
    let result, note;
    if (tool === 'sisters') {
      const sisters = api.getSisterSizes(b, cups[c]);
      result = [-2, 0, 2].map(step => {
        const size = sisters.find(s => s.band === b + step);
        return size && label(size.band, cups.indexOf(size.cup));
      });
      note = 'If the cups fit, try the smaller band when the back rides up or the larger band when it feels too snug.';
      if (result.includes(null)) note += ' A dash means the next step falls outside this chart (28–44, AA–L).';
    } else if (tool === 'convert') {
      const region = system.value;
      for (const option of band.options) {
        const n = Number(option.value);
        option.textContent = api.getSisterSizeConversion(n, 'B')[region].slice(0, -1);
      }
      for (const option of cup.options) {
        option.textContent = api.getSisterSizeConversion(b, cups[option.value])[region].replace(/^\d+/, '');
      }
      const sizes = api.getSisterSizeConversion(b, cups[c]);
      result = [sizes.us, sizes.uk, sizes.eu, sizes.au];
      note = 'Look for ' + region.toUpperCase() + ' ' + sizes[region] + ' on the sewn-in tag. Check the size system above the store’s dropdown before choosing a size. Australian charts usually use a band 22 smaller than the US number and UK-style cup letters; check the retailer’s own chart.';
    } else {
      const tension = field('tension').value, shape = field('shape').value;
      const step = {loose: -1, level: 0, tight: 1}[tension];
      let next = label(b + step * 2, c - step);
      if (shape === 'spill' && step !== -1) {
        next = label(b, c + 1);
        note = 'Try one cup up on the same band first. Cups that cut in can make the band feel tighter. Check the band again once the cup edge lies flat.';
      } else if (step) {
        note = 'Change the band first and keep a similar cup capacity. ';
        if (shape === 'spill') note += 'If the edge still cuts in on the firmer band, go up a cup on that band.';
        else if (shape === 'gap') note += 'If only the neckline still gaps, compare a lower-cut cup in this size.';
        else if (shape === 'empty') note += 'If fabric still wrinkles throughout the cup, try a cup down on the new band.';
        else note += 'Check that the back stays level when you reach up.';
      } else if (shape === 'empty') {
        next = label(b, c - 1);
        note = 'Try one smaller cup in the same style. If the wire now sits on breast tissue, go back to the original size and compare a shallower cut.';
      } else if (shape === 'gap') {
        note = 'Keep your size for now. If the base fills well but the top edge stands away, try a shorter cup or a flexible neckline before sizing down.';
      } else {
        note = 'Keep this size if it stays comfortable when you sit and reach overhead. Use it as your starting point in another style.';
      }
      result = [next || 'Check fit'];
      if (!next) note = 'That adjustment falls outside this chart (28–44, AA–L). Recheck your measurements and consult the brand’s extended size guide.';
    }
    outputs.forEach((el, index) => { el.textContent = result[index] || '—'; });
    detail.textContent = note;
    // Only editorial examples have a size in the URL. Keep visitors' selections
    // out of link tracking, browser history and analytics page locations.
  }
  function openSize() {
    const match = location.hash.match(/^#(\d\d)([A-Z]+)$/i);
    if (match) {
      const n = Number(match[1]), i = cups.indexOf(match[2].toUpperCase());
      if (n >= 28 && n <= 44 && n % 2 === 0 && i >= 0) {
        band.value = String(n);
        cup.value = String(i);
        if (system) system.value = 'us';
      }
    }
    update();
  }
  root.addEventListener('change', update);
  window.addEventListener('hashchange', openSize);
  window.addEventListener('pageshow', update);
  openSize();
  root.querySelector('fieldset').disabled = false;
})(window.BraCalculator);
