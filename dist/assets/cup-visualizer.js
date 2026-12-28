(function(){"use strict";const f=["AA","A","B","C","D","DD","DDD","G","H"],p=e=>Number(e.toFixed(3)),d=(e,i,a,o,s=!1)=>`<text x="${e}" y="${i}" font-size="${a}"${s?' font-weight="700"':""}>${o}</text>`;function m(e,i){const a=Math.cbrt(3*e/(2*Math.PI*1.12*.76));return{height:a,width:a*1.12*i/34,depth:a*.76*34/i}}function v(e,i,a,o,s){const t=p(i.height*a),n=p(i.width*a),l=p(i.depth*a),c=e+2,h=225-t,$=`M0 ${-t}A${l} ${t} 0 0 1 0 ${t}`;return`<g stroke="#282826" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" fill="none">
      <g transform="translate(${c} ${h})">
        <path d="M-93 ${t-61} Q-25 ${t-65} 0 ${-t} V${t} L-93 ${t-12}Z" fill="url(#stitch)"/>
        <path d="M-93 ${t-54} Q-20 ${t-55} 0 ${-t+10} M-93 ${t-19}L0 ${t-7}" stroke-width="1.5"/>
        <path d="M-70 ${t-63}L-69 ${t-10} M-64 ${t-64}L-63 ${t-9}" stroke-width="1.3"/>
        <path d="M0 ${-t}l-9 -28h-9l9 35" fill="#efeeea"/>
        <path d="${$}Z" fill="#eeeFEB" aria-label="${o} side profile, ${s} cc"/>
        <path d="M0 ${t*.17} Q${l*.44} ${t*.09} ${l} 0 M${l*.48} ${t*.09} Q${l*.68} ${t*.64} 0 ${t}" stroke-width="1.7"/>
        <path d="${$}" transform="scale(.92 .93)" stroke-dasharray="3 4" stroke-width="1.4"/>
        <path d="M-5 ${-t+4}V${t-2} M-10 ${-t+17}V${t-3}" stroke-width="1.5"/>
      </g>
      <g transform="translate(${e} 365)">
        <ellipse rx="${n}" ry="${t}" fill="#eeefeb" aria-label="${o} top view, cup resting on its base"/>
        <ellipse rx="${n*.925}" ry="${t*.925}" stroke-dasharray="3 4" stroke-width="1.4"/>
        <path d="M${-n} 0 Q0 ${t*.29} ${n} 0 M0 ${t*.145} Q${n*.22} ${t*.6} 0 ${t}" stroke-width="1.8"/>
        <path d="M${-n-9} 0 H${n+9} M0 ${-t-7} V${t+7}" stroke="#6b6a64" stroke-width="1.2" stroke-dasharray="9 5 2 5"/>
      </g>
    </g>${d(e,42,35,o,!0)}${d(e,261,28,s+" cc",!0)}`}function w({cupLeft:e,cupRight:i,volumeCcLeft:a,volumeCcRight:o,bandSize:s,bandRight:t=s}){if(![e,i].every(C=>f.includes(C))||![a,o,s,t].every(Number.isInteger)||Math.min(a,o)<50||Math.max(a,o)>3e3||Math.min(s,t)<28||Math.max(s,t)>44)throw Error("Invalid comparison");const n=s+e,l=t+i,c=m(a,s),h=m(o,t),$=Math.min(72/Math.max(c.height,h.height),93/Math.max(c.width,h.width)),u=p($*2.54),r=o-a,x=r*.94/453.59237,M=r>0?"+":"",g=t+f.indexOf(i)-s-f.indexOf(e),y=`${n} vs ${l} cup size comparison chart`,k=`Example per cup: ${n} at ${a} cc and ${l} at ${o} cc. Right minus left: ${r} cc, ${x.toFixed(2)} lb at 0.94 g/cc. Chart bust difference: ${g} in. Side and top views share a scale. Volumes are illustrative.`;return`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="458" viewBox="0 0 640 458" role="img" aria-labelledby="chart-title chart-info">
      <title id="chart-title">${y}</title><desc id="chart-info">${k}</desc>
      <defs><pattern id="stitch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="#b3b3ad" stroke-width="1.2"/></pattern></defs>
      <rect width="640" height="458" fill="#fdfcf9"/>
      <g fill="#2c2c29" font-family="Arial,sans-serif" text-anchor="middle">
        <path d="M23 225H209M431 225H617M24 279H616" stroke="#b6b5af" stroke-width="1.4"/>
        ${v(116,c,$,n,a)}${v(524,h,$,l,o)}
        ${d(320,40,24,"Example",!0)}
        ${d(320,74,23,"Side view")}
        ${d(320,118,23,"\u0394 Volume")}${d(320,150,30,M+r+" cc",!0)}
        ${d(320,187,23,"\u0394 Weight")}${d(320,218,29,M+x.toFixed(2)+" lb",!0)}
        ${d(320,258,23,"Bust "+(g>0?"+":"")+g+" in")}
        ${d(320,342,23,"Top view")}
        <path d="M${320-u/2} 388v-14m0 7h${u}m0 -7v14" stroke="#282826" stroke-width="2.5" aria-label="One inch at model scale"/>
        ${d(320,419,23,"1 inch")}
      </g></svg>`}if(typeof module!="undefined"&&module.exports){module.exports={comparison:w,model:m,cups:f};return}document.querySelectorAll("[data-cup-chart]").forEach(e=>{const i=e.querySelector("form"),o=e.querySelector("img").cloneNode(),s=e.querySelector("[data-drawing]"),t=i.elements.pair,n=()=>JSON.parse(t?t.value:e.dataset.cupChart),l=e.querySelector("output"),{left:c,right:h}=i.elements;function $(){const r=n();if(!c.validity.valid||!h.validity.valid){l.textContent="Enter whole numbers from 50 to 3,000 cc to update the chart.";return}r.volumeCcLeft=c.valueAsNumber,r.volumeCcRight=h.valueAsNumber,s.innerHTML=w(r),l.textContent=s.querySelector("desc").textContent}function u(){const r=n();c.value=r.volumeCcLeft,h.value=r.volumeCcRight,e.querySelector("[data-left]").textContent=r.bandSize+r.cupLeft,e.querySelector("[data-right]").textContent=(r.bandRight||r.bandSize)+r.cupRight,t&&(e.querySelector("[data-guide]").href=t.selectedOptions[0].dataset.href)}i.addEventListener("input",r=>{r.target===t&&u(),$()}),i.addEventListener("submit",r=>{r.preventDefault(),$()}),i.addEventListener("reset",()=>{t&&(t.selectedIndex=0),u(),s.replaceChildren(o.cloneNode()),l.textContent=""}),i.hidden=!1,t&&(e.querySelector("[data-guide]").hidden=!1)})})();