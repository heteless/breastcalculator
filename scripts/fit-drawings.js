const {cups} = require('../assets/cup-visualizer');

const label = (x,y,value,size=26,bold=false,anchor='middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}"${bold?' font-weight="700"':''} stroke="none" fill="#302f2b">${value}</text>`;
function sheet(width,height,title,desc,body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${title}</title><desc id="desc">${desc}</desc>
  <rect width="100%" height="100%" fill="#fdfcf9"/>
  <g font-family="Arial,sans-serif" fill="none" stroke="#292824" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
    ${body.trim()}
  </g></svg>`.replace(/[ \t]+$/gm, '');
}

// Tape is drawn in front of the dress form. Tick marks indicate tension and position.
function tape(x,y,width,alt) {
  return `<g transform="translate(${x} ${y})" aria-label="${alt}">
    <rect width="${width}" height="16" y="-8" rx="3" fill="#fff"/>
    <path d="${Array.from({length:Math.floor((width-3)/6)},(_,i)=>`M${6+i*6} -8v${i%4===0?10:5}`).join('')}" stroke-width="1.4"/>
    <rect x="${width*.56}" y="-9" width="15" height="18" rx="2" fill="#d2d3ce"/>
  </g>`;
}
function front(x,y,tension=0,bust=false) {
  return `<g transform="translate(${x} ${y})">
    <path d="M-21 0H21L23 17Q29 23 69 34C76 76 61 100 54 139Q45 169 61 207Q0 217 -61 207Q-45 169 -54 139C-61 100 -76 76 -69 34Q-29 23 -23 17Z" fill="#eeefeb"/>
    <path d="M-21 0Q0 7 21 0 M-23 17Q0 32 23 17 M-69 34Q-42 59 -67 88 M69 34Q42 59 67 88" fill="#d9d9d4"/>
    <path d="M-42 27C-27 74 -38 153 -37 210M42 27C27 74 38 153 37 210M-51 163Q0 170 51 163" stroke-width="1.6" stroke="#8c8980"/>
    <path d="M0 26V212" stroke-dasharray="5 6" stroke-width="1.4"/>
    ${bust?tape(-72,91,144,'Fullest bust'):''}
    ${tape(-63-tension,130,126+tension*2,'Underbust')}
  </g>`;
}
function side(transform,angle) {
  return `<g transform="${transform}">
    <path d="M-19 0H16L18 19 Q32 26 33 51 Q${angle===90?81:62} 102 37 114 C29 130 28 173 46 203 L-44 203 C-31 179 -37 147 -39 119 Q-47 44 -31 30 L-19 20Z" fill="#eeefeb"/>
    <ellipse cy="56" cx="-6" rx="22" ry="30" fill="#dbdcd7"/>
    <path d="M-19 0Q1 6 16 0 M-18 20Q2 32 18 19 M-6 87Q-19 143 -9 203" stroke="#706d65" stroke-width="1.7" stroke-dasharray="4 5"/>
    ${tape(-45,91,angle===90?106:99,'Tape around the fullest bust')}
  </g>`;
}
function measuring() {
  const title = 'How to measure bra size in six steps';
  const desc = 'Measure below the bust with loose, snug and tight tape tension. Measure the fullest bust while standing, leaning forward and lying on your back.';
  return sheet(720,682,title,desc,`
    ${label(360,42,'Underbust · Same place, different tension',30,true)}
    ${front(120,68,9)}${front(360,68,0)}${front(600,68,-4)}
    <path d="M24 198h12m168 0h12 M266 198h18m152 0h18 M505 198h26m138 0h26 M525 192l6 6-6 6M675 192l-6 6 6 6"/>
    ${label(120,319,'1  Loose',29)}${label(360,319,'2  Snug',29,true)}${label(600,319,'3  Tight',29)}
    <path d="M24 346H696" stroke="#c9c9c1"/>
    ${label(360,392,'Bust · Tape at the fullest point',30,true)}
    ${side('translate(120 410) scale(.92)',0)}
    ${side('translate(462 481) rotate(90)',90)}
    <path d="M259 437V586M305 513V586" stroke-width="2"/>
    ${side('translate(495 546) rotate(-90)',-90)}
    <path d="M490 592H703M490 600H703"/>
    ${label(120,655,'4  Standing',29,true)}${label(360,655,'5  Leaning',29)}${label(600,655,'6  Lying',29)}`);
}

function sizeGuide(band,cup) {
  const i = cups.indexOf(cup);
  const size = band + cup;
  const smaller = band-2 + cups[i+1];
  const larger = i ? band+2 + cups[i-1] : null;
  const bust = i ? `${band+i} in` : 'Varies';
  const desc = `${size} has a ${band}-inch fitted band. ${i?`The chart bust is ${band+i} inches.`:'AA cutoffs vary by brand.'} Try ${smaller} for a snugger band${larger?' or '+larger+' for a looser one':''}.`;
  return sheet(640,344,`${size} bra size chart and sister sizes`,desc,`
    ${front(115,25,0,true)}
    <path d="M187 116H239L267 88H295M178 155H238L267 180H295" stroke-width="1.7"/>
    <path d="M304 34V218M25 253H615" stroke-width="1.5" stroke="#bcbcb5"/>
    ${label(324,71,'Chart bust',25,false,'start')}${label(324,114,bust,40,true,'start')}
    ${label(324,168,'Fitted band',25,false,'start')}${label(324,211,band+' in',40,true,'start')}
    ${label(548,134,size,44,true)}${label(548,168,'US',24)}
    ${label(116,288,'Snugger',23)}${label(116,327,smaller,32,true)}
    ${label(320,288,'Starting size',23)}${label(320,327,size,32,true)}
    ${label(524,288,'Looser',23)}${label(524,327,larger||'Check brand',larger?32:24,true)}
    <path d="M191 312H253M202 302L191 312L202 322M387 312H449M438 302L449 312L438 322"/>`);
}

function steps() {
  const body = cups.slice(1).map((cup,i)=>{
    const x = 61+i*74;
    return `${label(x,98,cup,28,true)}<path d="M${x} 118v30"/>${label(x,191,(i+1)+'″',28,true)}
      ${label(x,261,'34'+cup,23)}${label(x,298,(35+i)+'″',26,true)}`;
  }).join('');
  return sheet(640,318,'US bra cup size chart from A through H on a 34 band',
    'Read down each column from the US cup step to the bust minus band difference in inches and the corresponding bust on a 34 band.',
    `${label(320,44,'Cup step in inches · Bust minus band',29,true)}
     <rect x="24" y="118" width="592" height="30" fill="#eeefeb"/>
     <path d="${Array.from({length:64},(_,i)=>`M${24+i*9.25} 118v${i%4?8:16}`).join('')}" stroke-width="1.3"/>
     ${label(320,230,'Example size and bust',23)}${body}`);
}

function construction() {
  return sheet(640,302,'Wireless vs wired bra construction','The wireless example has a wide fabric band. The wired example has a curved wire channel along the cup base.',
    [0,1].map(i=>`<g transform="translate(${160+i*320} 0)">
      ${label(0,41,i?'Wired':'Wireless',32,true)}
      <path d="M-116 135L-78 75Q-52 127 59 126L130 116V225H-125Z" fill="#f1f1ed"/>
      <path d="M-83 89L-85 58H-73L-72 93M-116 135L-78 75Q-43 123 59 126Q44 205 -38 205Q-112 204 -116 135Z" fill="#e2e3df"/>
      <path d="M-105 180Q-51 152 54 145M-44 162Q-56 186 -38 205" stroke-width="1.6"/>
      ${i?'<path d="M-119 139Q-115 209 -38 209Q48 210 64 126" stroke-width="8"/>':'<rect x="-125" y="203" width="255" height="26" fill="#c9cbc7"/><path d="M-120 210H125M-120 222H125" stroke-dasharray="3 5" stroke-width="1.4"/>'}
      ${label(0,275,i?'Wire channel':'Fabric band')}
    </g>`).join(''));
}
function pocket() {
  const desc = 'Inside a pocketed bra, the lining is stitched along the cup edge. An opening at the outer side leads to the pocket between the two fabric layers.';
  return sheet(640,354,'Pocketed bra construction and side opening',desc,`
    <path d="M165 110L159 28H187L193 110M162 44H187M163 52H188" fill="#dadbd8"/>
    <path d="M39 184L156 192L193 90Q226 181 416 155V278Q272 308 39 256Z" fill="#e5e6e1"/>
    <path d="M42 191L148 200M40 247Q275 299 415 269" stroke-width="1.5" stroke-dasharray="4 5"/>
    <path d="M154 91Q270 199 415 155Q397 273 248 275Q145 268 154 91Z" fill="#fff"/>
    <path d="M201 126 Q262 219 415 155 Q397 273 248 275 Q206 253 193 213 Q221 198 201 126Z" fill="#ebebe7" stroke-width="2.8" aria-label="Inner lining"/>
    <path d="M201 126Q176 192 193 213Q226 190 201 126Z" fill="#bdbdb5" aria-label="Pocket opening"/>
    <path d="M213 145Q286 219 405 167Q386 262 251 266Q221 254 204 215" stroke-dasharray="4 5" stroke-width="1.6"/>
    <path d="M211 175L268 70H416M316 213L443 211M299 280L419 316H450" stroke-width="1.6"/>
    ${label(428,78,'Side opening',27,false,'start')}
    ${label(456,220,'Lining',27,false,'start')}
    ${label(461,324,'Band',27,false,'start')}`);
}
function closures() {
  return sheet(640,280,'Front and back bra closures compared',
    'A clasp sits between two cups in the front view. In the back view two hooks line up with one of three rows of eyes on the band.',`
    ${label(162,45,'Front clasp',30,true)}${label(478,45,'Back hooks',30,true)}
    <path d="M26 90Q72 141 151 152V218Q20 224 26 90ZM298 90Q252 141 173 152V218Q304 224 298 90Z" fill="#eeefeb"/>
    <path d="M37 114Q82 156 151 162M287 114Q242 156 173 162M26 90L29 68H45L44 107M298 90L295 68H279L280 107"/>
    <rect x="148" y="163" width="28" height="50" rx="5" fill="#d8dad5" aria-label="Clasp between cups"/>
    <path d="M161 163V186L167 191V213M350 94Q420 149 448 149H518Q584 144 610 94V224H350Z" fill="#eeefeb"/>
    <path d="M447 149V224M524 149V224M350 212H438M532 212H610M350 120Q408 157 436 157M535 157Q584 154 610 110" stroke-dasharray="4 4" stroke-width="1.6"/>
    <path d="M374 110V72H389V121M574 126V72H589V115" fill="#fff"/>
    ${[171,201].map(y=>`<path d="M436 ${y}h20q10 0 6 -7"/>${[460,483,506].map(x=>`<rect x="${x}" y="${y-6}" width="9" height="12" rx="4"/>`).join('')}`).join('')}`);
}
function dimensions() {
  return sheet(640,296,'Base radius and projection height for a breast weight estimate',
    'R runs from the center to the edge of a circular model base. H runs from the base plane to the furthest point of the side profile.',`
    ${label(164,42,'Base radius',30,true)}${label(473,42,'Projection',30,true)}
    <circle cx="164" cy="171" r="92" fill="#eeefeb"/>
    <path d="M414 79A126 92 0 0 1 414 263Z" fill="#eeefeb"/>
    <path d="M164 67V275M61 171H164M414 67V275" stroke-dasharray="5 5" stroke-width="1.6"/>
    <path d="M164 171H256L245 164M256 171L245 178" stroke-width="3.2" aria-label="Radius R"/>
    <circle cx="164" cy="171" r="4" fill="#292824"/>
    <path d="M414 171H540L529 164M540 171L529 178M425 164L414 171L425 178" stroke-width="3.2" aria-label="Height H"/>
    ${label(205,156,'R',30,true)}${label(474,156,'H',30,true)}`);
}
module.exports = { measuring, sizeGuide, steps, construction, pocket, closures, dimensions };
