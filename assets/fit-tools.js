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
      const goreField = field('gore');
      const gore = goreField ? goreField.value : 'flat';
      const step = {loose: -1, level: 0, tight: 1}[tension];
      let next = label(b + step * 2, c - step);
      let guideHref = '/article/how-to-tell-if-bra-fits/';
      let guideText = 'Read the 5-point brassiere fit guide →';
      if (shape === 'spill' && step !== -1) {
        next = label(b, c + 1);
        note = 'Try one cup up on the same band first. Cups that cut in can make the band feel tighter. Check the band again once the cup edge lies flat.';
        guideHref = '/article/cups-bra-fit-problems/';
        guideText = 'Troubleshoot upper-cup bulge & spillage →';
      } else if (gore === 'float' && step !== -1 && shape !== 'empty') {
        next = label(b, c + 1);
        note = 'A floating center gore on an underwired brassiere usually means the cups are too small or too shallow. Try one cup larger on the same band (or a deeper seamed cut) so the gore rests flat against the sternum.';
        guideHref = '/article/underwire-gore-bra-fit-problems/';
        guideText = 'Fix a floating center gore & wire placement →';
      } else if (step) {
        note = 'Change the band first and keep a similar cup capacity. ';
        if (shape === 'spill' || gore === 'float') note += 'If the edge still cuts in or the gore floats on the firmer band, go up a cup on that band.';
        else if (shape === 'gap') note += 'If only the neckline still gaps, compare a lower-cut cup in this size.';
        else if (shape === 'empty') note += 'If fabric still wrinkles throughout the cup, try a cup down on the new band.';
        else if (gore === 'dig') note += 'A firmer band takes the load off your shoulders so you can loosen the straps.';
        else note += 'Check that the back stays level when you reach up.';
        guideHref = '/article/band-bra-fit-problems/';
        guideText = 'See how band tension controls support →';
      } else if (shape === 'empty') {
        next = label(b, c - 1);
        note = 'Try one smaller cup in the same style. If the wire now sits on breast tissue, go back to the original size and compare a shallower cut.';
        guideHref = '/article/cups-bra-fit-problems/';
        guideText = 'Read about cup volume & shallow cuts →';
      } else if (shape === 'gap') {
        note = 'Keep your size for now. If the base fills well but the top edge stands away, try a shorter cup or a flexible neckline before sizing down.';
        guideHref = '/article/bra-cup-gaps-when-sitting/';
        guideText = 'Why cups gap when moving or sitting →';
      } else if (gore === 'dig') {
        next = label(b - 2, c + 1) || current;
        note = 'Digging straps usually mean the band is carrying too little support. Loosen the straps slightly; if the back then rides up, test a firmer band with one cup up (sister size) or wider cushioned straps.';
        guideHref = '/article/straps-bra-fit-problems/';
        guideText = 'Solve shoulder strap pressure & slipping →';
      } else if (gore === 'slip') {
        note = 'Keep this size if band and cups feel secure, and look for center-pull straps, closer back strap placement (leotard/U-back), or a J-hook convertible strap.';
        guideHref = '/article/straps-bra-fit-problems/';
        guideText = 'How to stop straps from slipping →';
      } else {
        note = 'Keep this size if it stays comfortable when you sit and reach overhead. Use it as your starting point in another style.';
      }
      result = [next || 'Check fit'];
      if (!next) note = 'That adjustment falls outside this chart (28–44, AA–L). Recheck your measurements and consult the brand’s extended size guide.';
      const guideEl = root.querySelector('[data-guide-link]');
      if (guideEl) {
        guideEl.href = guideHref;
        guideEl.textContent = guideText;
      }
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
  root.querySelectorAll('[data-symptom]').forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.symptom;
      const t = field('tension'), s = field('shape'), g = field('gore');
      if (preset === 'ride') { t.value = 'loose'; s.value = 'smooth'; if (g) g.value = 'flat'; }
      else if (preset === 'spill') { t.value = 'level'; s.value = 'spill'; if (g) g.value = 'flat'; }
      else if (preset === 'gap') { t.value = 'level'; s.value = 'gap'; if (g) g.value = 'flat'; }
      else if (preset === 'gore') { t.value = 'level'; s.value = 'smooth'; if (g) g.value = 'float'; }
      else if (preset === 'dig') { t.value = 'level'; s.value = 'smooth'; if (g) g.value = 'dig'; }
      root.querySelectorAll('[data-symptom]').forEach(b => b.classList.toggle('is-active', b === btn));
      update();
    });
  });
  window.addEventListener('hashchange', openSize);
  window.addEventListener('pageshow', update);
  openSize();
  root.querySelector('fieldset').disabled = false;
})(window.BraCalculator);
