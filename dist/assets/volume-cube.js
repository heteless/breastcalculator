(function(){"use strict";function d(t){if(!Number.isFinite(t)||t<0)throw Error("Invalid volume");const r=Math.cbrt(t),a=4.267,l=t/(Math.PI*a**3/6),o=Math.min(23,108/(r*Math.sqrt(2/3))),i=r*o*Math.sqrt(2/3),s=i*.8660254,e=i*.5,f=`${t} cc = ${t} mL`,u=`A cube with ${r.toFixed(2)} cm edges has about the same volume as ${l.toFixed(1)} golf balls, modeled as spheres 42.67 mm across.`;return`<svg xmlns="http://www.w3.org/2000/svg" width="576" height="276" viewBox="0 0 576 276" role="img" aria-labelledby="cube-title cube-info">
      <title id="cube-title">${f} in a cube</title><desc id="cube-info">${u}</desc>
      <rect width="576" height="276" fill="#fdfcf9"/>
      <g stroke="#302e2c" stroke-width="2.2" stroke-linejoin="round" fill="none">
        <g transform="translate(118 133)" aria-label="Equal-volume cube">
          <path d="M0 ${-i}L${s} ${-e}V${e}L0 ${i}L${-s} ${e}V${-e}Z" fill="#f3f3ee"/>
          <path d="M0 0L${s} ${-e}V${e}L0 ${i}Z" fill="#dcded9"/>
          <path d="M0 0L${-s} ${-e}"/>
          <path d="M0 ${-i}V0L${-s} ${e}M0 0L${s} ${e}" stroke-dasharray="5 5" stroke-width="1.6"/>
        </g>
        <g transform="translate(281 131)" aria-label="Reference golf ball at the same scale">
          <circle r="${a*o/2}" fill="#fff"/>
          <g transform="scale(${a*o/100})" stroke-width="1.4" stroke="#878581">
            ${Array.from({length:7},(g,h)=>{const n=(h-3)*13,c=Math.floor(Math.sqrt(1936-n*n)/14)*2+1;return Array.from({length:c},($,m)=>`<path d="M${(m-(c-1)/2)*14-4} ${n}q4 6 8 0"/>`).join("")}).join("")}
          </g>
        </g>
      </g>
      <g font-family="Arial,sans-serif" fill="#302e2c" text-anchor="middle">
        <text x="408" y="53" font-size="29" font-weight="700">${f}</text>
        <text x="447" y="130" font-size="32" font-weight="700">\u2248 ${l.toFixed(1)}</text>
        <text x="447" y="162" font-size="25">golf balls</text>
        <text x="398" y="233" font-size="24">${r.toFixed(2)} cm per edge</text>
      </g></svg>`}typeof module!="undefined"&&module.exports?module.exports=d:window.insertVolumeCube=(t,r,a="Estimated volume per side")=>{if(!Number.isFinite(r)||r<0)return;const l=t.querySelector(".result-stats");l.insertAdjacentHTML("afterend",`<figure class="fit-plate volume-model">${d(Math.round(r))}
        <figcaption>Volume per breast. Each golf ball represents about 40.7 mL by volume. <a href="/article/breast-volume-guide/">How to interpret this estimate</a></figcaption>
      </figure>`);const o=l.nextElementSibling;o.dataset.export=a,o.dataset.note="Model estimate \xB7 One reference ball represents 40.7 mL",o.dispatchEvent(new Event("volume-drawn",{bubbles:!0}))}})();