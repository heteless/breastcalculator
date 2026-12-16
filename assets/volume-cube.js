/* Draw an equal-volume cube and a fixed reference sphere in one projection. */
(function () {
  'use strict';
  function cube(cc) {
    if (!Number.isFinite(cc) || cc < 0) throw Error('Invalid volume');
    const edge = Math.cbrt(cc);
    const diameter = 4.267;
    const count = cc / (Math.PI * diameter ** 3 / 6);
    const px = Math.min(23, 108 / (edge * Math.sqrt(2/3)));
    const side = edge * px * Math.sqrt(2/3);
    const x = side * .8660254, y = side * .5;
    const label = `${cc} cc = ${cc} mL`;
    const desc = `A cube with ${edge.toFixed(2)} cm edges has about the same volume as ${count.toFixed(1)} golf balls, modeled as spheres 42.67 mm across.`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="576" height="276" viewBox="0 0 576 276" role="img" aria-labelledby="cube-title cube-info">
      <title id="cube-title">${label} in a cube</title><desc id="cube-info">${desc}</desc>
      <rect width="576" height="276" fill="#fdfcf9"/>
      <g stroke="#302e2c" stroke-width="2.2" stroke-linejoin="round" fill="none">
        <g transform="translate(118 133)" aria-label="Equal-volume cube">
          <path d="M0 ${-side}L${x} ${-y}V${y}L0 ${side}L${-x} ${y}V${-y}Z" fill="#f3f3ee"/>
          <path d="M0 0L${x} ${-y}V${y}L0 ${side}Z" fill="#dcded9"/>
          <path d="M0 0L${-x} ${-y}"/>
          <path d="M0 ${-side}V0L${-x} ${y}M0 0L${x} ${y}" stroke-dasharray="5 5" stroke-width="1.6"/>
        </g>
        <g transform="translate(281 131)" aria-label="Reference golf ball at the same scale">
          <circle r="${diameter*px/2}" fill="#fff"/>
          <g transform="scale(${diameter*px/100})" stroke-width="1.4" stroke="#878581">
            ${Array.from({length:7},(_,row) => {
              const y = (row-3)*13;
              const max = Math.floor(Math.sqrt(44*44-y*y)/14)*2 + 1;
              return Array.from({length:max},(_,col) => `<path d="M${(col-(max-1)/2)*14-4} ${y}q4 6 8 0"/>`).join('');
            }).join('')}
          </g>
        </g>
      </g>
      <g font-family="Arial,sans-serif" fill="#302e2c" text-anchor="middle">
        <text x="408" y="53" font-size="29" font-weight="700">${label}</text>
        <text x="447" y="130" font-size="32" font-weight="700">≈ ${count.toFixed(1)}</text>
        <text x="447" y="162" font-size="25">golf balls</text>
        <text x="398" y="233" font-size="24">${edge.toFixed(2)} cm per edge</text>
      </g></svg>`;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = cube;
  } else {
    window.insertVolumeCube = (container, volume, title = "Estimated volume per side") => {
      if (!Number.isFinite(volume) || volume < 0) return;
      const anchor = container.querySelector('.result-stats');
      anchor.insertAdjacentHTML('afterend', `<figure class="fit-plate volume-model">${cube(Math.round(volume))}
        <figcaption>Volume per breast. Each golf ball represents about 40.7 mL by volume. <a href="/article/breast-volume-guide/">How to interpret this estimate</a></figcaption>
      </figure>`);
      const figure = anchor.nextElementSibling;
      figure.dataset.export = title;
      figure.dataset.note = 'Model estimate · One reference ball represents 40.7 mL';
      figure.dispatchEvent(new Event('volume-drawn', {bubbles:true}));
    };
  }
})();
