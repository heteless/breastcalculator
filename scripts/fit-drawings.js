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
function atelierSheet(width,height,title,desc,kicker,body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">${title}</title><desc id="desc">${desc}</desc>
  <defs>
    <linearGradient id="at-parch" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffdf9"/><stop offset="100%" stop-color="#f3e6da"/></linearGradient>
    <linearGradient id="at-silk" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#efe3d7"/><stop offset="50%" stop-color="#faf4ee"/><stop offset="100%" stop-color="#e8d8c9"/></linearGradient>
    <linearGradient id="at-cup" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7ece2"/><stop offset="100%" stop-color="#e4d0bf"/></linearGradient>
    <linearGradient id="at-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#b89375"/><stop offset="50%" stop-color="#ddc0a5"/><stop offset="100%" stop-color="#a88162"/></linearGradient>
    <pattern id="at-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0L0 0 0 24" fill="none" stroke="#e4d4c6" stroke-width="0.55" opacity="0.45"/></pattern>
  </defs>
  <rect width="${width}" height="${height}" rx="16" fill="url(#at-parch)"/>
  <rect x="10" y="10" width="${width-20}" height="${height-20}" rx="12" fill="url(#at-grid)" opacity="0.5"/>
  <rect x="10" y="10" width="${width-20}" height="${height-20}" rx="12" fill="none" stroke="#e1cfc0" stroke-width="1"/>
  <text x="${width/2}" y="33" text-anchor="middle" font-family="system-ui,-apple-system,sans-serif" font-size="9.5" font-weight="700" letter-spacing="2.4" fill="#8f4a53">${kicker}</text>
  ${body.trim()}
</svg>`.replace(/[ \t]+$/gm, '');
}
function measuring() {
  const title = 'How to measure bra size in six steps';
  const desc = 'Measure below the bust with loose, snug and tight tape tension. Measure the fullest bust while standing, leaning forward and lying on your back.';
  const formFront = (cx, tension, num, name, sub, core) => `
    <g transform="translate(${cx} 178)">
      <path d="M-20 -72H20C29 -58 52 -50 60 -34C64 -16 62 8 52 28C46 44 50 62 56 78H-56C-50 62 -46 44 -52 28C-62 8 -64 -16 -60 -34C-52 -50 -29 -58 -20 -72Z" fill="url(#at-silk)" stroke="#bfa694" stroke-width="1.3"/>
      <line x1="0" y1="-72" x2="0" y2="78" stroke="#d4c0b0" stroke-width="0.9" stroke-dasharray="3 3"/>
      <path d="M${-54-tension} 30C${-54-tension} 42 ${54+tension} 42 ${54+tension} 30" fill="none" stroke="${core?'#8f4a53':'url(#at-gold)'}" stroke-width="${core?6:5.2}" stroke-linecap="round"/>
      <path d="M-32 37v4M-16 39v4M0 40v4M16 39v4M32 37v4" stroke="#fffdf9" stroke-width="1"/>
      ${tension<0?'<path d="M-76 30h14m-5 -4l5 4-5 4M76 30h-14m5 -4l-5 4 5 4" fill="none" stroke="#8f4a53" stroke-width="1.5" stroke-linecap="round"/>':''}
      ${core?'<rect x="-52" y="92" width="104" height="24" rx="12" fill="#8f4a53"/><text x="0" y="108" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11.5" font-weight="700" fill="#fffdf9">2 · Snug (Core)</text>':`<text x="0" y="108" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#2b1d19">${num} · ${name}</text>`}
      <text x="0" y="128" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.5" fill="#6b564c">${sub}</text>
    </g>`;
  const formSide = (tx, bustCurve, labelX, labelY, num, name, sub, core) => `
    <g transform="${tx}">
      <path d="M-24 -64H6C14 -42 36 -28 ${bustCurve} -2C${bustCurve+2} 18 26 30 20 42C18 56 24 68 28 78H-30C-32 48 -36 16 -30 -20C-28 -40 -26 -52 -24 -64Z" fill="url(#at-silk)" stroke="#bfa694" stroke-width="1.3"/>
      <line x1="-42" y1="-2" x2="${bustCurve+10}" y2="-2" stroke="#8f4a53" stroke-width="5.2" stroke-linecap="round"/>
      <path d="M-24 -2v4M-6 -2v4M12 -2v4M30 -2v4" stroke="#fffdf9" stroke-width="1"/>
    </g>
    <g transform="translate(${labelX} ${labelY})">
      ${core?'<rect x="-60" y="-14" width="120" height="24" rx="12" fill="#8f4a53"/><text x="0" y="2" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11.5" font-weight="700" fill="#fffdf9">4 · Standing (Core)</text>':`<text x="0" y="2" text-anchor="middle" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#2b1d19">${num} · ${name}</text>`}
      <text x="0" y="22" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.5" fill="#6b564c">${sub}</text>
    </g>`;
  return atelierSheet(720,682,title,desc,'ATELIER SIX-POINT PROTOCOL · UNDERBUST TENSION &amp; BUST POSTURE',`
    <text x="360" y="68" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-weight="700" fill="#2b1d19">Part I · Underbust (Same Level Line, Three Tensions)</text>
    ${formFront(130, 8, '1', 'Loose', 'Tape rests lightly on skin', false)}
    ${formFront(360, 0, '2', 'Snug', 'Comfortably firm band feel', true)}
    ${formFront(590, -5, '3', 'Tight', 'Full exhale · as tight as possible', false)}
    <line x1="36" y1="336" x2="684" y2="336" stroke="#decbbe" stroke-width="1" stroke-dasharray="4 4"/>
    <text x="360" y="374" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-weight="700" fill="#2b1d19">Part II · Full Bust (Three Gravity Postures)</text>
    ${formSide('translate(130 486)', 42, 130, 616, '4', 'Standing', 'Relaxed · level across apex', true)}
    ${formSide('translate(362 496) rotate(90)', 54, 360, 616, '5', 'Leaning 90°', 'Captures projected fullness', false)}
    <line x1="286" y1="536" x2="434" y2="536" stroke="#decbbe" stroke-width="1.2" stroke-dasharray="3 3"/>
    ${formSide('translate(592 508) rotate(-90)', 36, 590, 616, '6', 'Lying Flat', 'Averages softer tissue spread', false)}
    <line x1="516" y1="548" x2="668" y2="548" stroke="#bfa694" stroke-width="2" stroke-linecap="round"/>`);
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
  const title = 'Wireless vs wired bra construction';
  const desc = 'The wireless example has a wide fabric band. The wired example has a curved wire channel along the cup base.';
  return atelierSheet(640,302,title,desc,'ATELIER CONSTRUCTION ANATOMY · SUPPORT ARCHITECTURE',`
    <line x1="320" y1="50" x2="320" y2="274" stroke="#decbbe" stroke-width="0.9" stroke-dasharray="3 4"/>
    <g transform="translate(165 0)">
      <text x="0" y="64" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#2b1d19">Wireless Construction</text>
      <path d="M-110 144L-76 92Q-46 138 56 136L122 128V224H-118Z" fill="url(#at-silk)" stroke="#bfa694" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-80 104L-82 78H-71L-70 108M-110 144L-76 92Q-40 135 56 136Q42 206 -36 206Q-106 205 -110 144Z" fill="url(#at-cup)" stroke="#7c6354" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M-100 182Q-48 158 50 152M-42 167Q-52 188 -36 206" fill="none" stroke="#a68a78" stroke-width="1.2" stroke-dasharray="3 3"/>
      <rect x="-118" y="202" width="240" height="24" rx="4" fill="url(#at-gold)" stroke="#7c5d45" stroke-width="1.3"/>
      <path d="M-112 209H116M-112 219H116" stroke="#fffdf9" stroke-dasharray="4 4" stroke-width="1.1" opacity="0.85"/>
      <text x="0" y="256" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11.5" font-weight="700" fill="#5a4134">Wide Elasticated Fabric Band</text>
      <text x="0" y="272" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-style="italic" fill="#6b564c">Distributes compression softly across ribs</text>
    </g>
    <g transform="translate(475 0)">
      <text x="0" y="64" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#2b1d19">Wired Construction</text>
      <path d="M-110 144L-76 92Q-46 138 56 136L122 128V224H-118Z" fill="url(#at-silk)" stroke="#bfa694" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-80 104L-82 78H-71L-70 108M-110 144L-76 92Q-40 135 56 136Q42 206 -36 206Q-106 205 -110 144Z" fill="url(#at-cup)" stroke="#7c6354" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M-100 182Q-48 158 50 152M-42 167Q-52 188 -36 206" fill="none" stroke="#a68a78" stroke-width="1.2" stroke-dasharray="3 3"/>
      <path d="M-112 146Q-108 210 -36 210Q46 210 60 135" fill="none" stroke="#8f4a53" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M-112 146Q-108 210 -36 210Q46 210 60 135" fill="none" stroke="#fffdf9" stroke-width="1.1" stroke-dasharray="4 4" opacity="0.7"/>
      <text x="0" y="256" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11.5" font-weight="700" fill="#8f4a53">Curved Underwire Channel</text>
      <text x="0" y="272" text-anchor="middle" font-family="Georgia,serif" font-size="11" font-style="italic" fill="#6b564c">Anchors at sternum &amp; defines bust root</text>
    </g>`);
}
function pocket() {
  const desc = 'Inside a pocketed bra, the lining is stitched along the cup edge. An opening at the outer side leads to the pocket between the two fabric layers.';
  return atelierSheet(640,354,'Pocketed bra construction and side opening',desc,'POST-SURGERY ATELIER INTERIOR · SIDE-ENTRY POCKET ANATOMY',`
    <text x="320" y="64" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="#2b1d19">Inside Cup Lining &amp; Side-Opening Pocket</text>
    <g transform="translate(0 18)">
      <path d="M164 114L159 48H185L190 114" fill="url(#at-gold)" stroke="#7c5d45" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M44 178L154 186L190 98Q224 180 406 156V266Q268 294 44 244Z" fill="url(#at-silk)" stroke="#9e8270" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M48 186L146 194M46 236Q270 284 404 256" fill="none" stroke="#b89d8b" stroke-width="1.2" stroke-dasharray="4 4"/>
      <path d="M154 98Q266 198 404 156Q386 264 244 266Q146 260 154 98Z" fill="#fffdf9" stroke="#bfa694" stroke-width="1.3"/>
      <path d="M198 130Q258 214 404 156Q386 264 244 266Q204 246 190 208Q218 194 198 130Z" fill="url(#at-cup)" stroke="#7c6354" stroke-width="1.8" aria-label="Inner lining"/>
      <path d="M198 130Q174 190 190 208Q222 186 198 130Z" fill="#8f4a53" opacity="0.22" stroke="#8f4a53" stroke-width="1.8" aria-label="Pocket opening"/>
      <path d="M210 148Q280 214 394 168Q376 254 248 258Q218 246 202 210" fill="none" stroke="#8f4a53" stroke-dasharray="4 4" stroke-width="1.3"/>
      <!-- Architectural leader lines -->
      <path d="M198 168L252 96H428" fill="none" stroke="#8f4a53" stroke-width="1.4"/>
      <circle cx="198" cy="168" r="3.5" fill="#8f4a53"/>
      <text x="438" y="94" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#8f4a53">Side Opening</text>
      <text x="438" y="110" font-family="system-ui,sans-serif" font-size="10.5" fill="#6b564c">Discreet aperture near strap</text>

      <path d="M312 206H428" fill="none" stroke="#5a4134" stroke-width="1.3"/>
      <circle cx="312" cy="206" r="3.5" fill="#5a4134"/>
      <text x="438" y="204" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#2b1d19">Stitched Inner Lining</text>
      <text x="438" y="220" font-family="system-ui,sans-serif" font-size="10.5" fill="#6b564c">Soft cotton/modal barrier layer</text>

      <path d="M294 268L378 296H428" fill="none" stroke="#7c5d45" stroke-width="1.3"/>
      <circle cx="294" cy="268" r="3.5" fill="#7c5d45"/>
      <text x="438" y="294" font-family="Georgia,serif" font-size="14" font-weight="700" fill="#2b1d19">Wide Support Band</text>
      <text x="438" y="310" font-family="system-ui,sans-serif" font-size="10.5" fill="#6b564c">Anchors form weight evenly</text>
    </g>`);
}
function closures() {
  return atelierSheet(640,280,'Front and back bra closures compared',
    'A clasp sits between two cups in the front view. In the back view two hooks line up with one of three rows of eyes on the band.',
    'ATELIER FASTENING HARDWARE · FRONT CLASP VS BACK HOOKS',`
    <line x1="320" y1="50" x2="320" y2="256" stroke="#decbbe" stroke-width="0.9" stroke-dasharray="3 4"/>
    <text x="165" y="64" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-weight="700" fill="#2b1d19">Front Center Clasp</text>
    <text x="478" y="64" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-weight="700" fill="#2b1d19">Back Hook-and-Eye</text>
    <!-- Left: Front clasp -->
    <g transform="translate(0 6)">
      <path d="M34 98Q78 144 152 154V212Q30 218 34 98ZM296 98Q252 144 178 154V212Q300 218 296 98Z" fill="url(#at-cup)" stroke="#7c6354" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M44 120Q86 158 152 164M286 120Q244 158 178 164" fill="none" stroke="#a68a78" stroke-width="1.1" stroke-dasharray="3 3"/>
      <path d="M34 98L37 78H52L51 114M296 98L293 78H278L279 114" fill="url(#at-gold)" stroke="#7c5d45" stroke-width="1.3"/>
      <rect x="150" y="160" width="30" height="48" rx="6" fill="#8f4a53" stroke="#5e2a32" stroke-width="1.5" aria-label="Clasp between cups"/>
      <path d="M165 164v17l5 4v19" fill="none" stroke="#fffdf9" stroke-width="1.8" stroke-linecap="round"/>
      <text x="165" y="242" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.5" font-weight="600" fill="#8f4a53">Single fixed bridge position · easy reach</text>
    </g>
    <!-- Right: Back hooks -->
    <g transform="translate(0 6)">
      <path d="M352 100Q418 150 446 150H516Q580 146 606 100V216H352Z" fill="url(#at-silk)" stroke="#9e8270" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M446 150V216M522 150V216M354 205H438M530 205H604" fill="none" stroke="#b89d8b" stroke-dasharray="4 4" stroke-width="1.2"/>
      <path d="M374 114V78H388V124M570 128V78H584V118" fill="url(#at-gold)" stroke="#7c5d45" stroke-width="1.3"/>
      <rect x="448" y="152" width="72" height="62" rx="4" fill="#fffdf9" stroke="#bfa694" stroke-width="1.2"/>
      ${[170,196].map(y=>`<path d="M434 ${y}h18q9 0 5 -6" fill="none" stroke="#8f4a53" stroke-width="2.2" stroke-linecap="round"/>${[462,482,502].map((x,idx)=>`<rect x="${x}" y="${y-6}" width="8" height="12" rx="4" fill="${idx===0?'#f3e6da':'none'}" stroke="${idx===0?'#8f4a53':'#7c6354'}" stroke-width="1.5"/>`).join('')}`).join('')}
      <text x="478" y="242" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10.5" font-weight="600" fill="#5a4134">3 adjustable columns · start on loosest eye</text>
    </g>`);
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
