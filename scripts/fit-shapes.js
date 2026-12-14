
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {profiles,src} = require('../assets/fit-shapes');
const out = path.join(__dirname,'..');
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const text = (x,y,label,size=18,anchor='middle') =>
  `<text x="${x}" y="${y}" font-size="${size}" font-family="Arial,sans-serif" text-anchor="${anchor}" stroke="none" fill="#4c382c">${esc(label)}</text>`;

const sideViews = {
  balanced: ['M85 72C111 82 151 101 166 132C191 174 153 215 90 219Z', 157,157],
  shallow: ['M85 72C107 90 127 115 133 150C139 187 123 207 90 219Z', 131,153],
  projected: ['M85 72C112 84 143 108 219 136C233 143 236 160 220 175C194 200 145 212 90 219Z', 227,150],
  lower: ['M85 72C114 95 133 114 159 152C193 185 169 222 90 219Z', 170,171],
  pendulous: ['M85 72C118 90 139 115 155 155C170 190 190 237 163 256C135 272 95 247 90 219Z', 171,236]
};
function section(key) {
  const [edge,x,y] = sideViews[key];
  const label = key === 'pendulous' ? 'Fold reference' : 'Chest wall';
  return `<path d="M85 53v161q0 28-10 49" stroke="#8c7260" fill="none"/>
  <path d="${edge}" fill="#eaded2" stroke="#765743" stroke-width="2.1"/>
  <path d="M85 219h188" stroke="#766553" stroke-dasharray="5 5"/>
  <path d="M88 ${y}h${x-88}" stroke="#688575" stroke-dasharray="3 3"/>
  <circle cx="${x}" cy="${y}" r="3.5" fill="#506e60" stroke="none"/>
  ${text(251,241,label,16)}
  ${key==='pendulous'?`<path d="M197 219v17m-4-17h8m-8 17h8" stroke="#506e60"/>${text(218,266,'Below fold',16)}`:text(210,126,'Side section',15)}
  ${text(174,288,key==='pendulous'?'Side section · schematic':'Schematic · projection varies',15)}`;
}
function top(key) {
  const gap = key==='wide'?52:key==='close'?12:32;
  const center=173, left=center-gap/2-38, right=center+gap/2+38;
  const uneven=key==='uneven', outward=key==='outward';
  const contour=(x, side) => {
    const long=uneven?(side===1?48:76):62;
    const end=x+(outward?side*26:0);
    return `<path d="M${x-36} 143Q${x-39} 157 ${end-33} 172Q${end} ${143+long+24} ${end+33} 172Q${x+39} 157 ${x+36} 143Z" fill="#eaded2" stroke="#765743" stroke-width="2.1"/>
    <path d="M${x} 146L${end} ${139+long}" stroke="#507364" stroke-width="1.8" stroke-dasharray="4 3"/>
    <path d="M${end-5} ${133+long}l5 6 5-6" transform="rotate(${outward?side*-22:0} ${end} ${139+long})" fill="none" stroke="#507364" stroke-width="1.5"/>`;
  };
  return `<path d="M37 124Q173 102 309 124L306 142H40Z" fill="#f1e9df" stroke="#9d806a"/>
  <path d="M173 98v153" stroke="#9d806a" stroke-dasharray="3 5"/>
  ${contour(left,-1)}${contour(right,1)}
  <path d="M${left+36} 131H${right-36}m-${gap} -5v10m${gap} -10v10" stroke="#507364" fill="none"/>
  ${text(173,96,'Center gap',16)}
  ${text(173,252,outward?'Axes angle outward':uneven?'Different contours, same axis check':'Width and direction are separate',16)}
  ${text(173,288,'View from above · schematic',15)}`;
}
function garment(key) {
  const lower = key==='lower'||key==='shallow'||key==='close';
  const high = key==='pendulous'||key==='projected';
  const side = key==='outward', stretch=key==='lower'||key==='uneven';
  const gap = key==='wide'?20:key==='close'?5:10;
  const inner=155-gap;
  const highPoint=high?62:lower?105:84;
  const edge = `M30 150C46 127 57 ${highPoint} 76 ${highPoint}C87 ${highPoint+30} 115 ${highPoint+42} ${inner} ${lower?165:150}C${inner-8} 198 116 225 84 224C46 223 29 193 30 150Z`;
  const half = `<path d="M31 146 8 157 7 188l37 10" fill="#dce8de"/>
    <path d="M63 ${highPoint+7} 53 35q-2-7 6-8 6-1 8 5l13 ${highPoint-31}" fill="#dbc5b4"/>
    <path d="${edge}" fill="#f0ddc9" stroke-width="1.8"/>
    <path d="M30 151q34-18 53-10C108 149 122 146 ${inner} ${lower?165:150}" fill="none" stroke="#8d705d" stroke-dasharray="2 2"/>
    <path d="M36 173C72 165 84 180 ${high?105:99} 220M41 180C69 174 82 188 ${high?102:96} 220" fill="none" stroke="#856451" stroke-width="1.1"/>
    <path d="M35 173q10 45 49 49 37 2 ${inner-84} -49" fill="none" stroke-width="3.3"/>
    ${side?'<path d="M31 150Q53 130 61 117C56 162 70 188 102 220 64 230 37 205 31 176Z" fill="url(#sage)" stroke-width="1.3"/>':''}
    ${stretch?`<path d="M30 150C45 128 59 ${highPoint} 76 ${highPoint}C87 ${highPoint+30} 115 ${highPoint+42} ${inner} 165Q99 159 83 141Q57 137 30 150Z" fill="url(#sage)" stroke-width="1.2"/>`:''}
    ${key==='projected'?'<path d="M33 151q36 0 59 19 16 12 26 35M41 157q29 0 49 17 13 11 21 33" fill="none" stroke="#537364" stroke-width="2.1"/>':''}`;
  const width = key === 'pendulous' ? 248 : 235;
  return `<g transform="translate(382,17)" stroke="#634735" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M15 192Q87 224 154 205Q214 226 295 192v${width-210}Q220 ${width+1} 154 ${width-8}Q86 ${width+1} 15 ${width-21}Z" fill="${high?'url(#sage)':'#e7d9c9'}"/>
    <path d="M18 208q63 26 133 11 63 19 141-11" stroke="#8b6e58" stroke-dasharray="3 2"/>
    ${half}<g transform="translate(310,0) scale(-1,1)">${half}</g>
    <path d="M${inner-7} ${lower?176:165}Q155 ${lower?183:167} ${317-inner} ${lower?176:165}L${315-inner} 192Q155 188 ${inner-5} 192Z" fill="${key==='wide'||key==='close'?'url(#sage)':'#e2ccba'}"/>
  </g>
  ${text(539,288,profiles[key].feature,17)}`;
}
function svg(key, stacked=false) {
  const profile=profiles[key];
  const width=stacked?360:720, height=stacked?622:326;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="title desc">
<title id="title">${esc(profile.name+' and '+profile.bra)}</title>
<desc id="desc">${esc(profile.alt)}</desc>
<defs><pattern id="sage" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#cadccf"/><path d="M-1 1l6 6m0-6 2 2" stroke="#698677" stroke-width=".55" fill="none"/></pattern></defs>
<rect width="${width}" height="${height}" fill="#fcf7ee"/>
<path d="${stacked?'M13 13h334v596H13Z M35 305h290':'M14 13h692v300H14Z M355 57v233'}" fill="none" stroke="#cfbba9" stroke-width="1"/>
${text(173,44,profile.name,24)}
${sideViews[key]?section(key):top(key)}
${stacked?'<g transform="translate(-355,314)">':''}
${text(538,44,'Bra feature to try',23)}
${garment(key)}
${stacked?'</g>':''}
</svg>`;
}
function build() {
  for (const key of Object.keys(profiles)) {
    for (const stacked of [false,true]) {
      const file=path.join(out,stacked?src(key).replace('.svg','-mobile.svg'):src(key));
      const content=svg(key,stacked).replace(/[ \t]+$/gm,'')+'\n';
      if (!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==content) fs.writeFileSync(file,content);
    }
  }
}
if(require.main===module)build();
module.exports={build,svg};
