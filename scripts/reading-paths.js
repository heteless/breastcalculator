'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { getSisterSizeConversion } = require('../assets/bra-calculator');

const ROOT = path.resolve(__dirname, '..');

// Cache existing direct compare slugs so size guides link straight to real pages.
const COMPARE_SLUGS = (() => {
  try {
    return new Set(
      fs.readdirSync(path.join(ROOT, 'bra-size-guide', 'compare'))
        .filter(n => !n.includes('.') && n !== 'breast-size-chart')
    );
  } catch {
    return new Set();
  }
})();

// Load canonical share dialog once from home page so high-impression size guides
// collect real hearts & friend shares without duplicating markup in 84 source files.
const SHARE_SNIPPET = (() => {
  try {
    const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const dialog = home.match(/<dialog class="site-share-sheet"[\s\S]*?<\/dialog>/i)?.[0] || '';
    if (!dialog) return null;
    const panel =
      '<div class="site-engagement" data-site-engagement style="margin:1.85rem auto 1.25rem">' +
      '<div class="site-engagement-row">' +
      '<button type="button" data-heart aria-label="Add a site heart" aria-pressed="false">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2 7.6 7.6 7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg>' +
      '<span data-heart-count>&mdash;</span></button>' +
      '<button type="button" data-share-open aria-haspopup="dialog" aria-controls="site-share-sheet">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4M6 11H4v9h16v-9h-2"/></svg>' +
      '<span>Share</span></button>' +
      '</div>' +
      '<span class="site-heart-note">Was this helpful?</span>' +
      '<span class="site-heart-status" role="status" data-heart-status></span>' +
      '</div>';
    return {
      panel,
      dialog: dialog
        .replace('Share this calculator', 'Share this guide')
        .replace('Only the page link is shared. Your measurements and results stay private.', 'Only the page link is shared. Your measurements and reading stay private.')
    };
  } catch {
    return null;
  }
})();

// Link explanation guides and interactive tools for the same topic without duplicating pages.
const actions = [
  [/^article\/us-vs-uk/, 'Shopping across countries?', 'tools/bra-size-converter', 'Convert your tag to US, UK and EU sizes'],
  [/^tools\/bra-size-converter/, 'Not sure which letter comes after DD?', 'article/us-vs-uk-bra-sizes', 'Compare US and UK cup sequences'],
  [/^tools\/bra-fit-checker/, 'The size looks right but the cup still gaps?', 'guide/bra-fit-by-shape', 'Match the fit problem to a cup shape'],
  [/^tools\/bra-comparison/, 'Deciding between two size labels?', 'bra-size-guide/compare', 'Compare band length and cup capacity'],
  [/^tools\/sister-size-calculator/, 'Want to understand the trade-off?', 'article/bra-sister-sizes-explained', 'See why cup letters change with the band'],
  [/^tools\/breast-volume-calculator/, 'Interpreting a volume estimate?', 'article/breast-volume-guide', 'Read what the estimate can and cannot tell you'],
  [/^tools\/breast-shape-calculator/, 'Choosing a different cut?', 'guide/bra-fit-by-shape', 'Compare shape and wire placement'],
  [/^tools\/breast-weight-calculator/, 'Have bust and underbust measurements instead?', 'tools/breast-volume-calculator', 'Estimate volume in cc and mL'],
  [/^tools\/sports-bra-size-calculator/, 'Comparing compression vs. encapsulation support?', 'sports-bra-guide', 'Read the full sports bra engineering guide'],
  [/^tools\/plus-size-bra-calculator/, 'Looking for full-bust support engineering?', 'specials/why-d-cup-support', 'Read why band tension carries full-bust support'],
  [/^breast-volume$/, 'Have a base width and projection?', 'tools/breast-weight-calculator', 'Estimate weight in pounds and grams'],
  [/^tools\/length-converter/, 'Measuring for a bra?', 'how-to-measure-bra-size', 'Check where to place the tape'],
  [/^article\/breast-volume-guide/, 'Have your measurements ready?', 'tools/breast-volume-calculator', 'Estimate volume and review the limits'],
  [/^article\/(bra-sister|band-bra)|^guide\/half-cup/, 'Cups fit but the band feels wrong?', 'tools/sister-size-calculator', 'Find a nearby band with similar cup room'],
  [/^article\/(cups-bra|bra-cup-gaps|underwire)/, 'Still getting gaps or pinching?', 'guide/bra-fit-by-shape', 'Compare cup depth and wire shapes'],
  [/^article\/(buying-a-bra|sports-bra)|^sports-bra-guide|^best-/, 'Trying two bras in the same size?', 'tools/bra-comparison', 'Record the differences side by side'],
  [/^article\/measure-heavy|^how-to-measure/, 'Have both measurements?', 'a-bra-that-fits-calculator', 'Calculate a starting bra size with 6-measurement precision'],
  [/^article\/(d-plus|large-bust)|^specials\/why-d-cup/, 'Checking a larger cup label?', 'tools/plus-size-bra-calculator', 'Open the Plus-Size & Full-Bust Bra Calculator'],
  [/^article\/(straps|special-bra|how-to-tell|why-80)|^guide\/(no-underwire|comfortable|bra-fit)|^bra-buying-guide/, 'Something still feels off?', 'tools/bra-fit-checker', 'Check the band, cups and straps separately'],
  [/^bra-size-guide\/compare\/.+\-vs-/, 'Have both bras with you?', 'tools/bra-comparison', 'Compare the fit of the two bras you own']
];

const BRAND_GROUPS = {
  us_everyday: [
    ['brands/victorias-secret-bra-size-calculator', "Victoria's Secret", 'Compare band tension & push-up cup depth'],
    ['brands/thirdlove-bra-size-chart', 'ThirdLove', 'Check half-cup letter increments'],
    ['brands/skims-bra-size-guide', 'SKIMS', 'See wireless & stretch-knit band guidance'],
    ['brands/aerie-bra-size-calculator', 'Aerie', 'Compare soft bralette & everyday sizing'],
    ['brands/savage-x-fenty-bra-size-calculator', 'Savage X Fenty', 'Check lingerie band & cup notes']
  ],
  uk_full: [
    ['brands/panache-uk-to-us-size', 'Panache (UK)', 'US-to-UK cup progression past DD'],
    ['brands/freya-uk-to-us-size', 'Freya (UK)', 'Lighter wires & forward-projection cuts'],
    ['brands/elomi-bra-size-calculator', 'Elomi (UK)', 'Full-figure band scaling (32–48)']
  ],
  atelier_intl: [
    ['brands/chantelle-french-to-us-size', 'Chantelle (FR)', 'Convert French bands (+15) & European cups'],
    ['brands/wacoal-bra-size-chart', 'Wacoal', 'Compare firmer US/JP band fit & cup depth'],
    ['brands/natori-bra-size-chart', 'Natori', 'Shallow-contour & plunge silhouette notes'],
    ['brands/lululemon-sports-bra-size-calculator', 'Lululemon', 'High- & medium-impact sports bra sizing']
  ]
};

const ALL_BRANDS = [...BRAND_GROUPS.us_everyday, ...BRAND_GROUPS.uk_full, ...BRAND_GROUPS.atelier_intl];

const TOOL_CHAINS = {
  '': [
    ['Step 1', '/tools/breast-shape-calculator/', 'Check Breast Shape & Cut', 'Match shallow vs. projected curve to the right cup seam'],
    ['Step 2', '/brands/', 'Check 12 Brand Charts', 'See how VS, Panache, Wacoal & Chantelle translate your size'],
    ['Step 3', '/tools/breast-volume-calculator/', 'Estimate Volume (cc)', 'Visualize cup capacity in cubic centimeters & mL']
  ],
  'tools/breast-weight-calculator': [
    ['Compare', '/tools/breast-volume-calculator/', 'Volume Visualizer (cc & mL)', 'Convert bust & underbust into estimated cup capacity'],
    ['Size Check', '/', 'Bra Size Calculator', 'Confirm your band & cup with 2-step or 6-step precision'],
    ['Comfort', '/article/back-pain-heavy-breasts-solutions/', 'Support & Back Relief Guide', 'Why band tension carries weight better than shoulder straps']
  ],
  'tools/breast-volume-calculator': [
    ['Weight', '/tools/breast-weight-calculator/', 'Breast Weight Calculator', 'Convert estimated cc into pounds, ounces, grams & kg'],
    ['Depth Ratio', '/tools/cup-depth-ratio-calculator/', 'Cup Depth Ratio Tool', 'Measure wire width vs. cup depth on your best-fitting bra'],
    ['Fit Guide', '/article/breast-volume-guide/', 'What cc Means in Bra Fitting', 'Why identical volumes look different on wider vs. narrower bands']
  ],
  'tools/breast-shape-calculator': [
    ['Wire Check', '/tools/cup-depth-ratio-calculator/', 'Cup Depth Ratio Calculator', 'Turn your shape notes into a measurable depth-to-width ratio'],
    ['Cut Guide', '/guide/bra-fit-by-shape/', 'Best Cup Cuts by Shape', 'See illustrated balconette, plunge & side-support profiles'],
    ['15 Classics', '/guide/diagnostic-bra-reference/', '15 Diagnostic Reference Bras', 'Find classic fitting-room benchmarks for your silhouette']
  ],
  'tools/cup-depth-ratio-calculator': [
    ['Compare', '/tools/bra-comparison/', 'Side-by-Side Bra Comparison', 'Log wire width & depth ratio difference across two bras'],
    ['15 Classics', '/guide/diagnostic-bra-reference/', '15 Classic Diagnostic Bras', 'Match shallow, balanced, or deep ratios to reference styles'],
    ['Shape', '/tools/breast-shape-calculator/', '5-Point Shape Assessment', 'Pair your ratio with fullness & root-width cues']
  ],
  'tools/bra-size-converter': [
    ['Sister Sizes', '/tools/sister-size-calculator/', 'Sister Size Calculator', 'Swap bands without losing approximate cup capacity'],
    ['Brands', '/brands/', 'Verified 12-Brand Matrix', 'Check US, UK, EU & FR brand quirks before ordering'],
    ['Guide', '/article/us-vs-uk-bra-sizes/', 'US vs. UK Cup Progression', 'Avoid the #1 DDD / E / F international checkout mistake']
  ],
  'tools/sister-size-calculator': [
    ['Engineering', '/article/bra-sister-sizes-explained/', 'How Sister Sizing Works', 'See why strap spacing & wire curve shift with every band'],
    ['Band Shift', '/article/sister-size-band-shift-wire-width/', 'Band Shift & Wire Width', 'Visual guide to 32DD vs. 34D vs. 36C geometry'],
    ['Compare', '/bra-size-guide/compare/34dd-vs-36d/', 'Popular Sister Pair: 34DD vs 36D', 'Real-world comparison table with UK & EU labels']
  ],
  'tools/bra-fit-checker': [
    ['Shape Cut', '/guide/bra-fit-by-shape/', 'Match Gaps to Cup Shape', 'Why gaping often signals a molded shell, not a wrong letter'],
    ['Depth Ratio', '/tools/cup-depth-ratio-calculator/', 'Cup Depth Ratio Tool', 'Measure why wires slide down or dig into the ribs'],
    ['Re-Measure', '/', 'Try 6-Measurement Mode', 'Account for soft tissue with leaning & lying bust checks']
  ],
  'tools/bra-comparison': [
    ['Depth Ratio', '/tools/cup-depth-ratio-calculator/', 'Measure Cup Depth Ratio', 'Quantify shallow vs. deep cuts in one formula'],
    ['Pairs', '/bra-size-guide/compare/', 'Bra Size Comparisons', 'Browse common side-by-side label shifts'],
    ['Diagnostic', '/guide/diagnostic-bra-reference/', '15 Classic Diagnostic Bras', 'Benchmark a new bra against industry reference fits']
  ]
};

function renderJourneyStrip({ kicker, sub, cards, shareLine }) {
  const links = cards.map(([step, href, title, desc]) =>
    `<a href="${href}"><span class="bc-journey-step">${step}</span><strong>${title}&nbsp;&rarr;</strong><span>${desc}</span></a>`
  ).join('');
  const share = shareLine
    ? `<div class="bc-journey-share-row"><span>${shareLine}</span><button type="button" class="bc-journey-share-btn" data-journey-share>Send to a friend&nbsp;&rarr;</button></div>`
    : '';
  return `<section class="bc-journey-strip" aria-label="${kicker}">` +
    `<div class="bc-journey-head"><p class="bc-journey-kicker">${kicker}</p>` +
    (sub ? `<p class="bc-journey-sub">${sub}</p>` : '') +
    `</div><div class="bc-journey-links">${links}</div>${share}</section>`;
}

function getBrandJourney(slug) {
  let group = BRAND_GROUPS.us_everyday;
  if (BRAND_GROUPS.uk_full.some(([s]) => s === slug)) group = BRAND_GROUPS.uk_full;
  else if (BRAND_GROUPS.atelier_intl.some(([s]) => s === slug)) group = BRAND_GROUPS.atelier_intl;
  const peers = [...group, ...ALL_BRANDS].filter(([s], i, arr) => s !== slug && arr.findIndex(x => x[0] === s) === i).slice(0, 2);
  return {
    kicker: 'Compare Before You Order',
    sub: 'Most shoppers check one sibling brand and one depth tool before checkout.',
    cards: [
      ['Sibling Brand', '/' + peers[0][0] + '/', peers[0][1] + ' Size Guide', peers[0][2]],
      ['Alternative', '/' + peers[1][0] + '/', peers[1][1] + ' Size Guide', peers[1][2]],
      ['All 12 Houses', '/brands/', 'Verified Brand Sizing Matrix', 'Compare US, UK, EU & FR fit tendencies side by side']
    ],
    shareLine: 'Shopping with a friend? Share this brand chart — only the public link is sent.'
  };
}

function getClusterJourney(slug) {
  if (TOOL_CHAINS[slug]) {
    return {
      kicker: 'Your Next Fitting Step',
      sub: 'One number rarely tells the whole fit story — pair it with a second check.',
      cards: TOOL_CHAINS[slug],
      shareLine: 'Found this calculator useful? Pass it along to a friend who shops online.'
    };
  }
  if (/^brands\/.+/.test(slug)) return getBrandJourney(slug);
  if (slug === 'brands') {
    return {
      kicker: 'Turn Brand Charts Into Your Exact Fit',
      sub: 'Start with a fresh tape check, then confirm cup depth before ordering.',
      cards: [
        ['Step 1', '/', '2-Step or 6-Step Calculator', 'Find your US, UK, EU & FR starting label in 60 seconds'],
        ['Step 2', '/tools/cup-depth-ratio-calculator/', 'Cup Depth Ratio Tool', 'Measure shallow vs. deep construction on a bra you own'],
        ['Step 3', '/guide/diagnostic-bra-reference/', '15 Diagnostic Reference Bras', 'Classic industry styles for narrowing down shape & wire width']
      ],
      shareLine: 'Bookmark or share this 12-brand matrix with someone tired of bra returns.'
    };
  }
  if (/^tools\/(eu|uk|french|cm)-to-/.test(slug) || slug === 'tools/bra-size-converter') {
    return {
      kicker: 'International Fit Essentials',
      sub: 'Tag labels change across regions — double-check cup progression and brand tension.',
      cards: [
        ['All Regions', '/tools/bra-size-converter/', 'US · UK · EU · FR · AU Converter', 'Convert any tag in one click with sister sizes'],
        ['Brands', '/brands/', 'Verified 12-Brand Matrix', 'Check Panache, Freya, Chantelle, Wacoal & US house quirks'],
        ['Why It Differs', '/article/us-vs-uk-bra-sizes/', 'US vs. UK Cup Sequences', 'Why US DDD = UK E and where EU letters diverge']
      ],
      shareLine: 'Ordering from abroad? Send this converter to a friend.'
    };
  }
  if (/^tools\/(maternity|teen|bralette|plus-size|sports|strapless|swimwear|breast-ptosis|east-west-splayed-breast)/.test(slug)) {
    const isActive = /sports|swimwear/.test(slug);
    const isLifeStage = /maternity|teen|bralette/.test(slug);
    return {
      kicker: 'Complete Your Fitting Check',
      sub: 'Pair specialty sizing with everyday fit verification and comfort guidance.',
      cards: [
        ['Everyday Base', '/', 'Main Bra Size Calculator', 'Verify your core band & cup with Precision 6-Step mode'],
        isActive
          ? ['Lululemon Fit', '/brands/lululemon-sports-bra-size-calculator/', 'Lululemon Sports Bra Chart', 'Convert numeric 0–20 sizing for medium & high-impact cuts']
          : isLifeStage
            ? ['Aerie & Wireless', '/brands/aerie-bra-size-calculator/', 'Aerie & Soft Wireless Sizing', 'Gentle everyday sizing plus maternity & teen comfort notes']
            : ['D+ Solutions', '/article/d-plus-solutions/', 'D+ Cup Support Solutions', 'Why band tension carries full-bust weight—plus cut fixes'],
        ['Research', '/research/lateral-breast-displacement-biomechanics/', 'Lateral Displacement Biomechanics', 'Apparel engineering review of side-support & gore placement']
      ],
      shareLine: 'Know someone shopping for this fit? Share this privacy-first tool.'
    };
  }
  if (slug === 'a-bra-that-fits-calculator') {
    return {
      kicker: 'Refine Your 6-Measurement Result',
      sub: 'Pair your starting label with cup geometry, brand quirks & visual charts.',
      cards: [
        ['Quick Baseline', '/', 'Main Bra Size Calculator', 'Compare your 6-step estimate with the 2-measurement baseline'],
        ['Cup Geometry', '/tools/cup-depth-ratio-calculator/', 'Cup Depth Ratio Tool', 'Measure shallow vs. deep wire geometry on a bra you own'],
        ['Visual Chart', '/bra-size-guide/compare/breast-size-chart/', 'US Cup Size Chart', 'Browse all 72 illustrated US band-and-cup reference SVGs']
      ],
      shareLine: 'Found the 6-measurement breakdown clear? Share this tool with a friend.'
    };
  }
  if (slug === 'bra-size-chart-with-pictures') {
    return {
      kicker: 'From Visual Reference to Exact Fit',
      sub: 'Verify your measurements, compare two labels side by side, or check 12 brands.',
      cards: [
        ['6-Step Tool', '/a-bra-that-fits-calculator/', 'A Bra That Fits Calculator', 'Enter 3 underbust + 3 bust readings for US/UK/EU/FR/AU/JP'],
        ['Side-by-Side', '/bra-size-guide/compare/', 'Breast Size Comparison Visualizer', 'Compare band depth, projection & cc volume at the same scale'],
        ['12 Brands', '/brands/', 'Verified Brand Sizing Matrix', 'See which brands run snug, true, or roomy in the band']
      ],
      shareLine: 'Love visual sizing charts? Send this gallery to a friend.'
    };
  }
  if (slug === 'christmas-bra-recommendations') {
    return {
      kicker: 'Confirm Your Exact Holiday Fit Before Ordering',
      sub: 'Everything calculates privately on your device — zero accounts or stored measurements.',
      cards: [
        ['2- or 6-Step', '/', 'Bra Size Calculator', 'Confirm band & cup in inches or centimeters across US, UK, EU, FR & AU'],
        ['12 Brands', '/brands/#cross-brand-finder', 'Cross-Brand Size Finder', 'Translate a favorite drawer tag into Panache, Chantelle, Wacoal or SKIMS'],
        ['Party Necklines', '/tools/strapless-bra-size-calculator/', 'Strapless Size Calculator', 'Lock in snug stay-up band fit for off-shoulder holiday gowns']
      ],
      shareLine: 'Shopping for holiday outfits or gifts with a friend? Pass along this winter edit.'
    };
  }
  if (/^(best-comfort-bras|best-wireless-bras|bra-buying-guide|tools\/strapless-bra-size-calculator|tools\/bralette-wireless-size-calculator)$/.test(slug)) {
    return {
      kicker: 'Seasonal & Everyday Shopping Next Steps',
      sub: 'Match garment architecture to your exact ribcage and neckline before checking out.',
      cards: [
        ['Buying Guide', '/bra-buying-guide/', 'Bra Buying Guide', 'Party velvet dresses, strapless gowns, festive lace & gifting playbook'],
        ['Cross-Brand', '/brands/#cross-brand-finder', '12-Brand Size Translator', 'Compare band tension across VS, Wacoal, Panache, Chantelle & SKIMS'],
        ['Verify Tape', '/', 'Bra Size Calculator', 'Check your updated starting band and cup in 30 seconds']
      ],
      shareLine: 'Found this buying guide helpful? Share it with a friend.'
    };
  }
  if (slug === 'tools/bra-size-visualizer') {
    return {
      kicker: 'Turn Visual Comparisons Into Your Exact Fit',
      sub: 'Pair silhouette curves with your own tape readings or brand quirks.',
      cards: [
        ['6-Step Tool', '/a-bra-that-fits-calculator/', '6-Measurement Calculator', 'Enter 3 underbust + 3 bust readings across 6 sizing systems'],
        ['Cross-Brand', '/brands/', 'Cross-Brand Size Finder', 'Translate your best-fitting brand into 11 other houses'],
        ['All 72 SVGs', '/bra-size-guide/compare/breast-size-chart/', 'US Cup Size Chart', 'Browse every illustrated band-and-cup diagram (28AA–44G)']
      ],
      shareLine: 'Found the interactive sliders helpful? Share this visualizer with a friend.'
    };
  }
  if (slug === 'tools') {
    return {
      kicker: 'Start With Our Most Popular Checks',
      sub: 'Everything runs privately inside your browser — zero accounts or uploads.',
      cards: [
        ['Most Popular', '/', 'Bra Size Calculator', '2-Step or 6-Step Precision sizing across US, UK, EU, FR & AU'],
        ['Volume & Weight', '/tools/breast-weight-calculator/', 'Breast Weight Calculator', 'Estimate pounds, ounces, grams & kg from simple tape checks'],
        ['Garment Engineering', '/tools/cup-depth-ratio-calculator/', 'Cup Depth Ratio Tool', 'Measure shallow vs. deep construction on your favorite bra']
      ],
      shareLine: 'Save or share this full fitting toolkit with a friend.'
    };
  }
  if (slug === 'specials') {
    return {
      kicker: 'Put Apparel Engineering Into Practice',
      sub: 'Pair our in-depth research guides with instant private calculators.',
      cards: [
        ['Sports Support', '/brands/lululemon-sports-bra-size-calculator/', 'Lululemon Sports Bra Sizing', 'Compare high-impact numeric sizing (0–20) & compression fit'],
        ['Full-Bust Guide', '/article/d-plus-solutions/', 'D+ Cup Support Solutions', 'Practical fit fixes for deeper cups, straps & firm bands'],
        ['Active Support', '/tools/sports-bra-size-calculator/', 'Sports Bra Calculator', 'Compare encapsulation & compression sizing for movement']
      ],
      shareLine: 'Found these engineering deep dives helpful? Pass them along.'
    };
  }
  if (slug === 'wellness') {
    return {
      kicker: 'Gentle Comfort & Daily Support Tools',
      sub: 'Thoughtful fitting checks designed around softness and ease.',
      cards: [
        ['Maternity Fit', '/tools/maternity-nursing-bra-calculator/', 'Maternity & Nursing Calculator', 'By-trimester sizing for pregnancy & nursing comfort'],
        ['Avoid Mistakes', '/wellness/post-surgery-bra-mistakes/', 'Post-Surgery Bra Mistakes', 'Common compression, seam & closure pitfalls to avoid'],
        ['Comfort Hub', '/wellness/', 'Post-Surgery & Comfort Hub', 'Calm educational overview of normal tissue awareness']
      ],
      shareLine: 'Share this gentle comfort hub with someone who might appreciate it.'
    };
  }
  if (/^tools\//.test(slug)) {
    return {
      kicker: 'Explore Connected Fitting Tools',
      sub: 'Translate measurements into confident sizing across brands and shapes.',
      cards: [
        ['Start Here', '/', 'Bra Size Calculator', 'Calculate band & cup across US, UK, EU, FR & AU'],
        ['Volume', '/tools/breast-volume-calculator/', 'Breast Volume (cc & mL)', 'Visualize cup capacity from bust & underbust'],
        ['Weight', '/tools/breast-weight-calculator/', 'Breast Weight Estimator', 'Estimate weight in pounds, ounces, grams & kg']
      ],
      shareLine: 'Helpful tool? Share the link — your numbers never leave your device.'
    };
  }
  if (/^wellness\//.test(slug)) {
    const cards = [];
    if (slug !== 'wellness/post-surgery-bra-mistakes') {
      cards.push(['Avoid Mistakes', '/wellness/post-surgery-bra-mistakes/', 'Post-Surgery Bra Mistakes', 'Common compression, seam & closure pitfalls to avoid']);
    } else {
      cards.push(['Soft Picks', '/best-comfort-bras/', 'Best Comfort Bras Guide', 'Breathable, gentle silhouettes that minimize pressure points']);
    }
    if (slug !== 'wellness/breast-self-exam') {
      cards.push(['Self-Awareness', '/wellness/', 'Post-Surgery & Comfort Hub', 'Calm educational overview of normal tissue awareness']);
    } else {
      cards.push(['Wireless', '/guide/comfortable-wireless-bras/', 'Comfortable Wireless Silhouettes', 'Flexible everyday support without rigid underwires']);
    }
    cards.push(['Measure Calmly', '/tools/bralette-wireless-size-calculator/', 'Wireless & Bralette Calculator', 'Find an easy XS–3XL starting fit with soft tension']);
    return {
      kicker: 'Gentle Fit & Comfort Resources',
      sub: 'Thoughtful guidance reviewed for everyday comfort and garment support.',
      cards,
      shareLine: 'Share this gentle guide with someone looking for softer comfort.'
    };
  }
  if (/^article\/(breast-volume|back-pain|measure-heavy)|^breast-volume/.test(slug)) {
    return {
      kicker: 'Put the Numbers Into Practice',
      sub: 'Test the concepts privately in your browser — nothing is uploaded.',
      cards: [
        ['Weight Tool', '/tools/breast-weight-calculator/', 'Breast Weight Calculator', 'Estimate pounds, ounces, grams & kg from geometry'],
        ['Volume Tool', '/tools/breast-volume-calculator/', 'Volume Visualizer (cc & mL)', 'Compare cubic centimeters across band and cup steps'],
        ['Full-Bust Fit', '/', '6-Measurement Bra Calculator', 'Get a band-and-cup starting size tailored for support']
      ],
      shareLine: 'Enjoyed this deep dive? Share it with a friend.'
    };
  }
  if (/^article\/(bra-sister|us-vs-uk|sister-size|buying-a-bra|why-80)/.test(slug)) {
    return {
      kicker: 'Compare Labels Before You Buy',
      sub: 'Check the math on sister sizes and brand differences in one click.',
      cards: [
        ['Popular Pair', '/bra-size-guide/compare/34dd-vs-36d/', '34DD vs. 36D Comparison', 'Chart dimensions, UK/EU labels & sister-size notes'],
        ['Calculator', '/tools/sister-size-calculator/', 'Sister Size Calculator', 'Move one band up or down while preserving cup room'],
        ['12 Brands', '/brands/', 'Verified Brand Sizing Matrix', 'See how top US, UK & French brands shift in the band']
      ],
      shareLine: 'Clear up the sister-size myth — send this guide to a friend.'
    };
  }
  if (/^(article|articles|guide|specials)\//.test(slug) || /^(articles|bra-size-guide|bra-size-guide\/compare|bra-size-guide\/h-cup|bra-size-pairs|best-comfort-bras|best-wireless-bras|bra-buying-guide|sports-bra-guide|how-to-measure-bra-size)$/.test(slug)) {
    return {
      kicker: 'Apply This to Your Own Fit',
      sub: 'Pair reading with our private, on-device garment-engineering tools.',
      cards: [
        ['Side Tissue', '/specials/accessory-breast-guide/', 'Side-Wing & Accessory Tissue', 'How taller wings & wider underwires smooth underarm fit'],
        ['Lingerie Fit', '/brands/savage-x-fenty-bra-size-calculator/', 'Savage X Fenty Size Guide', 'Unlined lace & mesh band tension notes (30–46, A–I)'],
        ['Compare Cups', '/bra-size-guide/compare/c-cup-vs-d-cup/', 'C Cup vs. D Cup Visual Guide', 'See what a 1-inch bust step actually looks like']
      ],
      shareLine: 'Found this guide helpful? Share it with a friend who loves smart fit tips.'
    };
  }
  if (/^bra-size-pairs\/.+/.test(slug)) {
    return {
      kicker: 'Go Beyond Label Comparisons',
      sub: 'Measurements tell you the cut to try — labels only give the starting volume.',
      cards: [
        ['Verify Tape', '/', 'Bra Size Calculator', 'Re-check band & cup in 2-Step or 6-Step mode'],
        ['Wire & Depth', '/tools/cup-depth-ratio-calculator/', 'Cup Depth Ratio Tool', 'Quantify why two bras with the same tag fit differently'],
        ['Brand Matrix', '/brands/', 'Verified 12-Brand Sizing Matrix', 'Check how your favorite lingerie houses run in the band']
      ],
      shareLine: 'Debating between two tags? Send this comparison to a friend.'
    };
  }
  return null;
}

function injectSizeGuideEnhancements(html, slug) {
  const m = slug.match(/^bra-size-guide\/(\d{2})([a-z]{1,3})$/);
  if (!m) return html;
  const band = Number(m[1]);
  const cup = m[2].toUpperCase();
  if (band < 28 || band > 44 || band % 2 !== 0) return html;
  const conv = getSisterSizeConversion(band, cup);
  if (!conv) return html;
  const sizeLabel = band + cup;
  const slugLower = sizeLabel.toLowerCase();

  // Promote semantic h4 -> h3 inside .guide-card to fix H2 -> H4 skipped heading hierarchy
  html = html.replace(/<div class="guide-card">\s*<h4>([\s\S]*?)<\/h4>/gi, '<div class="guide-card"><h3>$1</h3>');

  if (html.includes('<div class="guide-grid">') && !html.includes('bc-intl-card')) {
    const intlCard =
      '<div class="guide-card bc-intl-card">' +
      '<h3>International labels &amp; tools</h3>' +
      '<div class="table-wrap"><table class="data-table"><tbody>' +
      `<tr><th scope="row">UK / EU</th><td>UK ${conv.uk} · EU ${conv.eu}</td></tr>` +
      `<tr><th scope="row">FR / AU</th><td>FR ${conv.fr} · AU ${conv.au}</td></tr>` +
      `<tr><th scope="row">Volume &amp; Weight</th><td><a href="/tools/breast-volume-calculator/">Estimate cc</a> · <a href="/tools/breast-weight-calculator/">Estimate lbs/g</a></td></tr>` +
      '</tbody></table></div>' +
      `<a href="/tools/bra-fit-checker/#${sizeLabel}">Check ${sizeLabel} fit issues &rarr;</a>` +
      '</div>';
    html = html.replace(
      /(<div class="guide-grid">[\s\S]*?<a href="\/article\/bra-sister-sizes-explained\/">How sister sizing works<\/a>\s*<\/div>\s*)(<\/div>)/,
      '$1' + intlCard + '$2'
    );
  }

  // Above-the-fold Interactive Tool Funnel on all 72 static size guides -> pumps visual & weight traffic into our top 4 tools.
  if (!html.includes('bc-size-tool-funnel')) {
    const mSz = sizeLabel.match(/^(\d{2})([A-Z]+)$/);
    let sisterToken = '34C';
    if (mSz) {
      const bVal = Number(mSz[1]);
      const cupSeq = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G'];
      const cIdx = cupSeq.indexOf(mSz[2]);
      if (cIdx > 0 && bVal <= 42) sisterToken = String(bVal + 2) + cupSeq[cIdx - 1];
      else if (cIdx >= 0 && cIdx < cupSeq.length - 1 && bVal >= 30) sisterToken = String(bVal - 2) + cupSeq[cIdx + 1];
    }
    const funnelBar =
      '<div class="bc-size-tool-funnel" role="region" aria-label="Interactive size comparison and weight tools" style="display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 18px;padding:12px 14px;border:1px solid #e6d6c8;border-radius:14px;background:#fffaf5;align-items:center">' +
        `<a href="/tools/bra-size-visualizer/#a=${sizeLabel}&b=${sisterToken}" style="display:inline-flex;align-items:center;min-height:40px;padding:8px 15px;border-radius:999px;background:#8f4a53;color:#fff;font-size:.84rem;font-weight:700;text-decoration:none">Compare ${sizeLabel} vs ${sisterToken} in 1:1 Visualizer &rarr;</a>` +
        `<a href="/tools/breast-weight-calculator/" style="display:inline-flex;align-items:center;min-height:40px;padding:8px 14px;border-radius:999px;background:#fff;border:1px solid #d4bfb0;color:#32241e;font-size:.84rem;font-weight:600;text-decoration:none">Estimate ${sizeLabel} Weight (lbs &amp; kg) &rarr;</a>` +
        '<a href="/" style="display:inline-flex;align-items:center;min-height:40px;padding:8px 14px;border-radius:999px;background:#fff;border:1px solid #e3d3c6;color:#685046;font-size:.84rem;font-weight:600;text-decoration:none">Verify Your Size &rarr;</a>' +
      '</div>';
    html = html.replace(/(<\/h1>)/i, '$1' + funnelBar);
  }

  if (!html.includes('bc-journey-strip')) {
    const strip = renderJourneyStrip({
      kicker: `Interactive ${sizeLabel} Visual & Ergonomics Tools`,
      sub: `See ${sizeLabel} side-by-side at 1:1 scale, estimate cup weight in lbs/kg, or check your exact measurements.`,
      cards: [
        ['1:1 Visualizer', `/tools/bra-size-visualizer/#a=${sizeLabel}`, `Compare ${sizeLabel} Visually`, 'Interactive side-by-side cup silhouette, cc volume & projection slider'],
        ['Weight Tool', '/tools/breast-weight-calculator/', `Estimate ${sizeLabel} Weight`, 'Instant lbs, oz, g & kg calculation with everyday visual equivalents'],
        ['Volume Tool', '/tools/breast-volume-calculator/', 'Breast Volume Calculator', 'Convert band & bust measurements into cc and mL volume']
      ],
      shareLine: `Shopping for ${sizeLabel} with a friend? Share this chart link.`
    });
    html = html.replace('</main>', strip + '</main>');
  }

  // Add real Site Hearts (1,998+) + Friend-Share Dialog on size guides missing engagement
  if (SHARE_SNIPPET && !html.includes('data-site-engagement')) {
    if (!html.includes('site-engagement.css')) {
      html = html.replace('</head>', '<link rel="stylesheet" href="/assets/site-engagement.css"><script src="/assets/site-engagement.js?v=3" defer></script></head>');
    }
    html = html.replace('</main>', SHARE_SNIPPET.panel + '</main>');
    if (!html.includes('data-share-dialog')) {
      html = html.replace('</body>', SHARE_SNIPPET.dialog + '</body>');
    }
  }
  return html;
}

function injectComparisonJourney(html, slug) {
  if (!/^bra-size-guide\/compare\/.+/.test(slug)) return html;
  // Promote .guide-card h4 -> h3 to maintain clean H2 -> H3 semantic outline
  html = html.replace(/<div class="guide-card">\s*<h4>([\s\S]*?)<\/h4>/gi, '<div class="guide-card"><h3>$1</h3>');
  html = html.replace(/<h4\b([^>]*)>([\s\S]*?)<\/h4>/gi, (m, attrs, body) => `<h3${attrs}>${body}</h3>`);
  if (html.includes('bc-journey-strip')) return html;
  const strip = renderJourneyStrip({
    kicker: 'Explore More Sizing Tools',
    sub: 'Most readers check their own measurements or brand chart next.',
    cards: [
      ['Start Here', '/', 'Bra Size Calculator', 'Find your starting band & cup in US, UK, EU, FR & AU'],
      ['Weight Tool', '/tools/breast-weight-calculator/', 'Breast Weight Calculator', 'Estimate weight in pounds, ounces, grams & kg'],
      ['12 Brands', '/brands/', 'Verified Brand Sizing Matrix', 'See how top brands run tight, true, or roomy in the band']
    ],
    shareLine: 'Found this size comparison clear? Share it with a friend.'
  });
  return html.replace('</main>', strip + '</main>');
}

function injectGeneralClusterJourney(html, slug) {
  if (/^(privacy|terms|contact|about|404|embed|bra-size-card|reports)/.test(slug) || slug === 'index.html' || slug === '') return html;
  if (!html.includes('bc-journey-strip')) {
    const cfg = getClusterJourney(slug);
    if (cfg) {
      const strip = renderJourneyStrip(cfg);
      html = html.replace('</main>', strip + '</main>');
    }
  }
  if (SHARE_SNIPPET && /^(tools|specials|wellness|brands|articles|bra-size-guide|bra-size-guide\/compare|bra-size-pairs|bra-size-guide\/h-cup|a-bra-that-fits-calculator|bra-size-chart-with-pictures|tools\/bra-size-visualizer|es|fr|de|pt|ja)$/.test(slug) && !html.includes('data-site-engagement')) {
    if (!html.includes('site-engagement.css')) {
      html = html.replace('</head>', '<link rel="stylesheet" href="/assets/site-engagement.css"><script src="/assets/site-engagement.js?v=3" defer></script></head>');
    }
    html = html.replace('</main>', SHARE_SNIPPET.panel + '</main>');
    if (!html.includes('data-share-dialog')) {
      html = html.replace('</body>', SHARE_SNIPPET.dialog + '</body>');
    }
  }
  return html;
}

module.exports = function readingPaths(html, rel) {
  const slug = rel.replace(/\\/g, '/').replace(/\/index\.html$/, '');
  if (/^(article|wellness|specials)\//.test(slug) && !/aria-label="Table of contents"/i.test(html)) {
    const items = [];
    const updated = html.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/gi, (heading, attrs, body) => {
      const text = body.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().replace(/^\d+\.\d+\s+/, '').replace(/\s*\(#\d+\)$/, '');
      if (!text || /^(related|sources|references|recommended|more articles)/i.test(text)) return heading;
      const id = attrs.match(/\bid="([^"]+)"/)?.[1];
      const anchor = id || 'read-section-' + (items.length + 1);
      items.push(`<li><a href="#${anchor}">${text}</a></li>`);
      return id ? heading : `<h2 id="${anchor}"${attrs}>${body}</h2>`;
    });
    if (items.length >= 4) html = updated.replace(/<\/h1>\s*?(?:<!--[\s\S]*?-->\s*)?<p\b[^>]*>[\s\S]*?<\/p>/i,
      `$&<details class="reading-jumps"><summary>On this page (${items.length} sections)</summary><ol>${items.join('')}</ol></details>`);
  }
  // Also run comparison heading promotion even when journey strip already exists
  html = injectSizeGuideEnhancements(html, slug);
  html = injectComparisonJourney(html, slug);
  const action = actions.find(([pattern]) => pattern.test(slug));
  if (action && !html.includes('class="reading-path"')) {
    const [, question, route, label] = action;
    const next = `<div class="reading-path">${question} <a href="/${route}/">${label}</a></div>`;
    html = html.replace('</main>', next + '</main>');
  }
  html = injectGeneralClusterJourney(html, slug);
  return html;
};
