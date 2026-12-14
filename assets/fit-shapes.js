/* Shared fitting examples. No measurement is used to guess a person's contour. */
(function (root) {
  'use strict';
  const profiles = {
    balanced: {name:'Balanced contour', bra:'Seamed everyday cup', feature:'Smooth upper edge', alt:'Rounded side section beside an everyday bra with a three-part cup.', tip:'Try a seamed everyday bra. With the band level, check that the upper edge lies flat and the wire follows the base.'},
    shallow: {name:'Shallower projection', bra:'Shallow cup with a more open edge', feature:'Open upper edge', alt:'A shallow side section beside a low, open cup with a broad wire.', tip:'Try a shallower cup. If a tall cup gaps only at the top, compare a lower, more open edge. Keep the wire width matched to your own breast root.'},
    projected: {name:'More forward projection', bra:'Deeper, seamed cup', feature:'Depth at cup base', alt:'A forward-projecting side section beside a deeper cup with lower shaping seams.', tip:'Try a cup with enough room at the base and through the front. If the wire slides down while the band stays level, compare a deeper cup in the same size.'},
    lower: {name:'Fuller below', bra:'Shorter cup with a flexible edge', feature:'Flexible upper edge', alt:'A contour with more fullness below its midpoint beside a lower cup with a flexible upper panel.', tip:'Look for room low in the cup and a shorter or flexible upper edge. A gap confined to the top does not always call for a smaller cup.'},
    pendulous: {name:'Lower-hanging tissue', bra:'Seamed full cup with firm underband', feature:'Supportive lower cup', alt:'A side section with tissue below the fold beside a seamed full cup with a wide underband.', tip:'Try a seamed full cup with a stable, level band and enough lower-cup depth. A supportive wireless design is another option. The breast fold is only a reference in this drawing.'},
    wide: {name:'Wider spacing', bra:'Cup spacing and center-panel check', feature:'Check center-panel width', alt:'A top-view drawing with a larger center gap and forward-pointing axes beside a bra with space between cups.', tip:'Compare center-panel widths and wire placement. Look for wires that follow your roots and a center panel that does not pinch. Relative spacing does not tell you which direction tissue points.'},
    outward: {name:'Outward direction', bra:'Cup with a side-support sling', feature:'Outer support panel', alt:'A top-view drawing with diverging axes beside a bra with highlighted outer side-support panels.', tip:'If you prefer tissue guided forward, try a bra with a side sling or firm outer panel. Check that the wire and outer edge stay clear of breast tissue when you reach.'},
    close: {name:'Closer spacing', bra:'Plunge or narrow center panel', feature:'Lower center panel', alt:'A top-view drawing with a small center gap beside a plunge bra with a low center panel.', tip:'If a tall or wide center panel presses between the breasts, try a lower or narrower center panel. Recheck coverage when you lean forward.'},
    uneven: {name:'One side fuller', bra:'Stretch upper cup', feature:'Stretch upper panel', alt:'Unequal left and right outlines beside a bra with stretch panels at the top of both cups.', tip:'Fit the fuller side first. Try a flexible upper cup. If you prefer, a removable insert can fill space on the smaller side.'}
  };
  const quiz = {disc:'shallow', hemisphere:'balanced', cone:'projected', teardrop:'lower', wideSet:'wide', ptotic:'pendulous'};
  const src = key => '/assets/images/editorial/fit-' + key + '-profile.svg';

  function updateSample(container, key) {
    const profile = profiles[key];
    if (!profile) return;
    const img = container.querySelector('[data-shape-picture]');
    const mobile = container.querySelector('[data-shape-mobile]');
    if (mobile) mobile.srcset = src(key).replace('.svg','-mobile.svg');
    img.src = src(key);
    img.width = 720;
    img.height = 326;
    img.alt = profile.alt;
    container.querySelector('[data-shape-bra]').textContent = profile.bra;
    container.querySelector('[data-shape-tip]').textContent = profile.tip;
    container.querySelector('[data-shape-guide]').hash = 'fit-' + key;
  }
  function mountQuiz(container, key, ties) {
    const profileKey = quiz[key];
    if (!container || !profileKey) return;
    updateSample(container, profileKey);
    const choices = Array.from(new Set([key, ...ties].map(item => quiz[item]).filter(Boolean)));
    if (choices.length < 2) return;
    const label = document.createElement('label');
    label.className = 'fit-shape-picker';
    label.textContent = 'Compare tied examples';
    const select = document.createElement('select');
    choices.forEach(choice => select.add(new Option(profiles[choice].name,choice)));
    label.appendChild(select);
    container.querySelector('[data-shape-sample]').before(label);
    select.addEventListener('change', () => updateSample(container, select.value));
  }
  function updateFold(container, centimeters) {
    const y = 109 + centimeters * 5;
    const dot = container.querySelector('[data-fold-dot]');
    dot.setAttribute('cy', y);
    const offset = container.querySelector('[data-fold-offset]');
    offset.setAttribute('d','M172 109 V' + y + ' h-43');
    const label = container.querySelector('[data-fold-readout]');
    label.textContent = centimeters === 0 ? 'Level with fold' :
      Math.abs(centimeters).toFixed(2) + ' cm ' + (centimeters < 0 ? 'above' : 'below') + ' fold';
    container.querySelector('desc').textContent = label.textContent + '. The fold is zero. The dot marks the signed vertical position.';
  }
  function updateSpacing(container, spacing, shoulder, unit) {
    const scale = 280 / Math.max(spacing, shoulder);
    const label = unit === 'cm' ? 'cm' : 'in';
    function span(kind, value, y) {
      const a = 180-value*scale/2, b = 180+value*scale/2;
      container.querySelector('[data-span="' + kind + '"]').setAttribute('d',
        'M'+a+' '+y+' H'+b+' M'+a+' '+(y-5)+' v10 M'+b+' '+(y-5)+' v10');
      container.querySelector('[data-spacing-label="' + kind + '"]').textContent =
        (kind==='shoulder'?'Shoulder width: ':'Nipple spacing: ')+value+' '+label;
    }
    span('shoulder',shoulder,51);
    span('spacing',spacing,103);
    container.querySelector('desc').textContent = 'Shoulder width '+shoulder+' '+label+' and nipple spacing '+spacing+' '+label+' share a single scale.';
  }
  function bindSelectors() {
    document.querySelectorAll('[data-shape-selector]').forEach(select => {
      const section = select.closest('[data-shape-picker]');
      const sample = section.querySelector('[data-shape-sample]');
      const neutral = section.querySelector('[data-neutral-sketch]');
      function showSelected() {
        const selected = Object.prototype.hasOwnProperty.call(profiles, select.value);
        sample.hidden = !selected;
        if (neutral) neutral.hidden = selected;
        if (selected) updateSample(sample, select.value);
      }
      select.addEventListener('change', showSelected);
      showSelected();
    });
  }
  const api = {profiles,quiz,src,mountQuiz,updateFold,updateSpacing};
  if (typeof module === 'object' && module.exports) module.exports = api;
  else {
    root.FitShapes = api;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindSelectors);
    else bindSelectors();
  }
})(typeof window === 'undefined' ? globalThis : window);
