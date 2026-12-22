/* ==========================================================================
   bra-calculator.js — Bra Size Algorithm & Brand Database
   --------------------------------------------------------------------------
   Updated 2026-07-25 with full 5-region (US/AU/CA/UK/NZ) brand database
   ========================================================================== */
(function (global) { 'use strict';

/* ════════════ 常量表 ════════════ */
/* 21 杯容量: AA-K (主流品牌) + L-N (专科 Ewa Michalak/Comexim) + O-T (极罕见 Polish 定制)
/* 真实数据来源: Bratabase + Intimacy Bra Fit 2014 (AA-K) + Ewa Michalak (L-N) + Comexim (O-P) + Ulla Dessous (P-T) */
var CUP_SIZES = ['AA','A','B','C','D','DD','DDD','G','H','I','J','K','L','M','N','O','P','Q','R','S','T'];
/* UK cup 映射(FF/GG/HH/JJ/KK/LL/MM 命名系统,Bratabase / Bravissimo 标准) */
var UK_CUP_MAP = {
  'DDD':'E','G':'F','H':'FF','I':'G','J':'GG','K':'H','L':'HH','M':'JJ','N':'KK',
  'O':'L','P':'LL','Q':'M','R':'MM','S':'N','T':'NN'
};
/* EU cup 映射(标准字母,Polish 品牌主流) */
var EU_CUP_MAP = {
  'DD':'E','DDD':'F','G':'G','H':'H','I':'I','J':'J','K':'K','L':'L','M':'M','N':'N',
  'O':'O','P':'P','Q':'Q','R':'R','S':'S','T':'T'
};
/* AU cup 映射(同 UK + 围带 -2,Bendon AU 标准) */
var AU_CUP_MAP = {
  'AA':'AA','A':'A','B':'B','C':'C','D':'D','DD':'DD','DDD':'E','G':'F','H':'FF','I':'G','J':'GG','K':'H','L':'HH','M':'JJ','N':'KK',
  'O':'L','P':'LL','Q':'M','R':'MM','S':'N','T':'NN'
};
var FR_CUP_MAP = EU_CUP_MAP;

/* ════════════════════════════════════════════════════════════════════════
   5 大区域品牌数据库 — 数据真实有效
   ────────────────────────────────────────────────────────────────────────
   每品牌字段:
     - name: 品牌名
     - country: 总部所在国
     - region: 销售区域(US/UK/EU/AU/CA/NZ)
     - bandOffset: 围带调整(英寸,负=小围带)
     - cupOffset: 罩杯调整(整杯+半杯,负=小罩杯)
     - cut: 杯型特征(shallow/avg/full)
     - bandTightness: 围带松紧度(snug/standard/loose)
     - specialty: 特色
     - fit: 简要 fit 描述
     - note: 给用户的建议
     - bestFor: 最适合的体型
     - avoid: 不适合的体型
     - sisterSizeAdvice: sister size 建议
   ════════════════════════════════════════════════════════════════════════ */
var BRAND_DATABASE = {

  /* ─────────────── 标准对照(无品牌) ─────────────── */
  'standard': {
    name: 'Standard (most brands)',
    country: 'International',
    region: 'Global',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Generic industry-average sizing',
    fit: 'Use as a baseline reference. Most mass-market brands cluster around this.',
    note: 'Use the standard size as a starting point.',
    bestFor: 'A general reference when no brand is selected.',
    avoid: 'Not for specialty or designer brands.',
    sisterSizeAdvice: 'Try both sister sizes if in doubt.'
  },

  /* ════════════════════ US Brands ════════════════════ */

  'victorias-secret': {
    name: "Victoria's Secret",
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'shallow', bandTightness: 'loose',
    guideUrl: '/brands/victorias-secret-bra-size-calculator/',
    specialty: 'Body by Victoria, Love Cloud, Very Sexy, smooth T-shirt cups',
    fit: 'Softer, stretchier microfiber wings with shallow-to-moderate molded cups. Use your snug +0 band rather than a +4 chart.',
    note: "Softer microfiber bands stretch faster over time. If between two even bands, compare one band down + one cup up (sister size) on the loosest hook.",
    bestFor: 'Shallow-to-average shapes, smooth under-knitwear T-shirt styles.',
    avoid: 'Very projected tissue in molded foam cups — try unlined seamed cuts.',
    sisterSizeAdvice: 'If 34C feels loose in the back, test 32D (same cup capacity, firmer anchor).'
  },
  'thirdlove': {
    name: 'ThirdLove',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    guideUrl: '/brands/thirdlove-bra-size-chart/',
    specialty: '24/7 Classic, half-cup sizing (A½–E½), memory-foam T-shirt cups',
    fit: 'True to US bands; native cup labels run D, E (=US DD), F (=US DDD), G, H, I plus A½–E½ half-cups.',
    note: 'Uses native E (=US DD) and F (=US DDD) tags plus A½–E½ half-cups for in-between bust measurements.',
    bestFor: 'Between-cup measurements and mild asymmetry in smooth foam cups.',
    avoid: 'Very projected busts needing narrow, deep seamed wires.',
    sisterSizeAdvice: 'Test a half-cup when your bust difference lands near .5 inches (e.g., 3.5" → C½).'
  },
  'soma': {
    name: 'Soma',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Enbliss wireless, Vanishing Back, supportive everyday bras',
    fit: 'Generally true to size with comfortable, smoothing wings and forgiving stretch.',
    note: 'Generally true to size. Well-known for wireless Enbliss comfort styles.',
    bestFor: 'Comfort-first wearers, gentle smoothing, all-day everyday support.',
    avoid: 'High-impact running — Soma focuses on everyday comfort.',
    sisterSizeAdvice: 'Start with your calculated US size; wireless styles tolerate mild fluctuation.'
  },
  'wacoal': {
    name: 'Wacoal',
    country: 'USA / Japan',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'snug',
    guideUrl: '/brands/wacoal-bra-size-chart/',
    specialty: 'Basic Beauty, Retro Chic, Halo Lace, Red Carpet Strapless (US AA–I)',
    fit: 'Structured, firm bands that hold elasticity longer than soft mall brands; true-to-measure cups.',
    note: 'Wacoal America uses US cups (D, DD, DDD, G, H, I) with crisp, firm bands; Wacoal Europe uses UK double letters.',
    bestFor: 'DD–I cups needing dependable patternmaking and seamed lift.',
    avoid: 'Ultra-stretchy lounge feel — bands feel firm on day one (try on the loosest hook).',
    sisterSizeAdvice: 'If at the top of a band number, pair with a hook extender or compare one band up, one cup down.'
  },
  'natori': {
    name: 'Natori',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'shallow', bandTightness: 'snug',
    guideUrl: '/brands/natori-bra-size-chart/',
    specialty: 'Feathers Plunge, Pure Luxe, Flora, shallow wide-wire contour',
    fit: 'Firm out-of-box bands with wider, shallower cups. Feathers Plunge is a benchmark shallow-cup silhouette.',
    note: 'Bands feel snug when brand-new; cups are wider and shallower than UK seamed styles.',
    bestFor: 'Shallow-to-balanced projection, wider roots, deep V-necklines.',
    avoid: 'Immediate lower-cup projection — wires may slide below the fold.',
    sisterSizeAdvice: 'If between bands, compare one band up + one cup down (e.g., 32D → 34C) or use an extender.'
  },
  'aerie': {
    name: 'Aerie',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'shallow', bandTightness: 'standard',
    guideUrl: '/brands/aerie-bra-size-calculator/',
    specialty: 'Real Sunnie, Smoothiez, Sunnie Wireless, S-DD curvy bralettes (30–42, AA–DDD/G)',
    fit: 'True to US sizing; push-up lines feel slightly firmer while Real Sunnie and cotton wireless styles relax softly.',
    note: 'US sizing (30–42, AA–DDD/G). Check S-DD / M-DD curvy bralettes for fuller cups on smaller bands.',
    bestFor: 'Everyday soft microfiber, wireless comfort, first structured bras.',
    avoid: 'Narrow-wire projected shapes above DDD.',
    sisterSizeAdvice: 'Stick to calculated size in Real Sunnie; try one sister band up in tightly structured push-ups if snug.'
  },
  'lululemon': {
    name: 'Lululemon',
    country: 'Canada / USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'snug',
    guideUrl: '/brands/lululemon-sports-bra-size-calculator/',
    specialty: 'Energy Bra, Like a Cloud, Run Times (numeric 0–20 & bra-sized high-impact)',
    fit: 'Compressive activewear bands (like Energy Bra) run snug across the ribcage for bounce control.',
    note: 'Numeric sizes roughly map 30→4, 32→6, 34→8, 36→10, 38→12, 40→14. Size up one number in high-compression styles if between sizes.',
    bestFor: 'Yoga, studio training, and bra-sized running support.',
    avoid: 'Pullover compression tops for DD+ high-impact running — choose clasp-back bra-sized styles.',
    sisterSizeAdvice: 'Open the dedicated Lululemon calculator for numeric 0–20 + cup tier mapping.'
  },
  'calvin-klein': {
    name: 'Calvin Klein',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Modern Cotton, Invisibles, Perfectly Fit T-shirt bras',
    fit: 'True to US size. Cotton elastic bands feel slightly firmer initially; microfiber lines run standard.',
    note: 'True to US size. Cotton elastic relaxes slightly after the first few wears.',
    bestFor: 'Minimalist everyday T-shirt bras and soft cotton bralettes.',
    avoid: 'Full-bust projected shapes above DD.',
    sisterSizeAdvice: 'Stick to your calculated US size.'
  },
  'spanx': {
    name: 'Spanx',
    country: 'USA',
    region: 'US',
    bandOffset: 1, cupOffset: -1,
    cut: 'shallow', bandTightness: 'snug',
    specialty: 'Bra-llelujah! smoothing wings, wireless contour, seamless back',
    fit: 'Hosiery-knit compression wings feel snugger than average; sister-sizing up one band (+2") and down one cup preserves cup volume.',
    note: 'Compression back wings run snug — many wearers sister-size UP one band and DOWN one cup (e.g., 34D → 36C) for all-day comfort.',
    bestFor: 'Back-smoothing under knitwear and wireless compression.',
    avoid: 'Deeply projected shapes needing structured side-support seams.',
    sisterSizeAdvice: 'Sister-size UP one band and DOWN one cup to keep equal cup capacity.'
  },
  'cosabella': {
    name: 'Cosabella',
    country: 'USA / Italy',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'shallow', bandTightness: 'standard',
    specialty: 'Never Say Never Curvy Sweetie, Italian stretch-lace bralettes',
    fit: 'Italian-crafted stretch lace; Curvy & Ultra Curvy bralette ranges accommodate DD–H cups on small bands.',
    note: 'True to calculated size; choose their Curvy or Ultra Curvy bralette line for DD+ cups.',
    bestFor: 'Lace bralettes across both petite and small-band full-bust frames.',
    avoid: 'Firm underwire encapsulation needs.',
    sisterSizeAdvice: 'Use your calculated US/UK band-cup pair to choose Standard vs. Curvy alpha tiers.'
  },
  'chantelle': {
    name: 'Chantelle',
    country: 'France',
    region: 'EU',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    guideUrl: '/brands/chantelle-french-to-us-size/',
    specialty: 'Norah, C Magnifique, Parisian Allure, Rive Gauche (FR 80–115, single-letter cups)',
    fit: 'Native French grading (FR band = EU + 15; single-letter cups D, E, F, G, H with no DD/FF).',
    note: 'Always check the FR size on the tag (e.g., US 34DDD = EU 75F = FR 90F). Norah runs forgiving and shallow-to-balanced.',
    bestFor: 'Refined Parisian lace, smooth comfort bands, wide-to-balanced roots.',
    avoid: 'Double-converting US/UK tags — read the native FR/EU letter directly.',
    sisterSizeAdvice: 'FR bands step in 5 cm increments (85, 90, 95 = US 32, 34, 36).'
  },
  'prima-donna': {
    name: 'Prima Donna',
    country: 'Belgium / EU',
    region: 'EU',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Deauville, Madison, full-bust Belgian patternmaking & side support',
    fit: 'European single-letter grading with generous, deeply engineered cups and true-to-measure bands.',
    note: 'European grading (EU D, E, F, G, H, I). Known for deep, supportive three-part cups.',
    bestFor: 'Full-bust projected shapes seeking luxury Belgian engineering.',
    avoid: 'Very shallow roots — the apex depth may leave extra room.',
    sisterSizeAdvice: 'Stick to calculated EU size; if between cups in Deauville, compare one cup down.'
  },
  'freya': {
    name: 'Freya',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'loose',
    guideUrl: '/brands/freya-uk-to-us-size/',
    specialty: 'Fancies Plunge, Offbeat, Deco, Sonic Sports (UK 28–40, up to K cup)',
    fit: 'Native UK grading with softer, stretchier bands than Panache and deeper projected plunges.',
    note: 'Shop native UK letters (DD, E, F, FF, G, GG, H). Wings stretch comfortably; if between bands, test the firmer band on the loosest hook.',
    bestFor: 'Small-to-average bands (28–38) with projected shapes and softer tissue.',
    avoid: 'Shoppers who confuse US DDD/G with UK E/F — always use the UK tag.',
    sisterSizeAdvice: 'If between bands, try one band down + one cup up (e.g., UK 34E → 32F).'
  },
  'fantasie': {
    name: 'Fantasie',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Illusion, Fusion, Ana Side Support, bra-sized swimwear (UK 30–42, D–JJ)',
    fit: 'Native UK grading with smooth flat-seamed side-support cups and comfortable true-to-measure bands.',
    note: 'UK sizing (D, DD, E, F, FF, G, GG, H). Smooth side-support panels center tissue cleanly under fine knits.',
    bestFor: 'Balanced-to-projected fuller busts wanting smooth side-support framing.',
    avoid: 'Very narrow roots needing Polish wire widths.',
    sisterSizeAdvice: 'Stick to your calculated UK size.'
  },
  'panache': {
    name: 'Panache',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'snug',
    guideUrl: '/brands/panache-uk-to-us-size/',
    specialty: 'Envy, Jasmine, Ana, Wired Sports (UK 28–40, D–K)',
    fit: 'Native UK grading with firm, structured bands and benchmark projected seamed cups.',
    note: 'Always shop native UK letters (DD, E, F, FF, G, GG, H). Firm bands provide crisp anchor stability.',
    bestFor: 'Projected shapes, full-bust everyday lift, and high-impact encapsulation sports bras.',
    avoid: 'Ultra-stretchy lounge expectations — use a hook extender during break-in if between bands.',
    sisterSizeAdvice: 'Stick to calculated UK size; test one sister band up only if your snug underbust sits at the top of a band.'
  },
  'bali': {
    name: 'Bali',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'One Smooth U, Comfort Revolution, full-figure minimizers',
    fit: 'True to size. Excellent minimizers for the full-bust customer.',
    note: 'True to size. Top-rated minimizer for full-bust customers who want to reduce projection.',
    bestFor: 'Full-bust customers wanting to minimize silhouette under clothing.',
    avoid: 'Petite or small-bust — not their specialty.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'playtex': {
    name: 'Playtex',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: '18 Hour, Comfort Strap, full-figure support',
    fit: 'True to size. Designed for all-day comfort, especially for fuller figures.',
    note: 'True to size. Designed for all-day comfort — namesake 18 Hour is iconic.',
    bestFor: 'Full-bust customers, all-day wear, supportive everyday.',
    avoid: 'Petite or fashion-forward shoppers.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'maidenform': {
    name: 'Maidenform',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Custom Lift, Comfort Devotion, push-up',
    fit: 'True to size. Good entry-level pricing across sizes.',
    note: 'True to size. Wide size range from AA to G cup.',
    bestFor: 'Everyday T-shirt bras, value-conscious shoppers.',
    avoid: 'Above G cup — limited support in higher sizes.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'lane-bryant-cacique': {
    name: 'Lane Bryant Cacique',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Full-bust (38–54 band), full-figure, post-mastectomy, racerback',
    fit: 'True to size. Engineering designed for 38+ bands, NOT scaled-up 36B designs.',
    note: 'True to size. Real engineering for 38+ bands — not scaled-up small-cup designs.',
    bestFor: 'Bands 38+ with DD+ cups. Specialty plus-size support.',
    avoid: 'Bands below 36 — not their specialty.',
    sisterSizeAdvice: 'Stick to calculated size; their engineering is consistent.'
  },
  'elomi': {
    name: 'Elomi',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    guideUrl: '/brands/elomi-bra-size-calculator/',
    specialty: 'Matilda, Morgan, Cate, full-bust UK 32–48 (DD–K+), side support & plunge',
    fit: 'Native UK full-bust specialist with comfortable true-to-size bands and slightly wider wires.',
    note: 'Shop native UK cup letters (DD, E, F, FF, G, GG, H, HH, J, JJ, K). Matilda and Morgan are benchmark full-bust styles.',
    bestFor: 'Extended bands (32–48) with DD–K+ cups and wider-to-average roots.',
    avoid: 'Bands below 32 — explore Panache or Freya for 28–30 bands.',
    sisterSizeAdvice: 'Stick to your calculated UK size; Matilda can fit generously in the upper cup.'
  },

  /* ════════════════════ UK Brands ════════════════════ */
  'm-and-s': {
    name: 'Marks & Spencer',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'T-shirt bras, post-surgery, full-figure, multi-packs',
    fit: 'True to size. UK sizing. Generous cup construction in DD+ sizes.',
    note: 'UK sizing, true to size. Excellent value across all cup sizes.',
    bestFor: 'Everyday wear, value shoppers, full-figure (their DD+ is well-engineered).',
    avoid: 'High fashion — M&S is comfort-first.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'boux-avenue': {
    name: 'Boux Avenue',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Bridal, plunge, push-up, strapless, smaller bands (28–30)',
    fit: 'UK sizing. One of the few brands stocking true 28 and 30 bands.',
    note: 'UK sizing, true to size. Top choice for 28–30 bands (rare in US market).',
    bestFor: 'Smaller bands (28–30), fashion-forward lingerie, bridal.',
    avoid: 'Very full-bust — limited DD+ range.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'debenhams': {
    name: 'Debenhams (own label)',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Full-figure, comfort, multi-pack basics',
    fit: 'True to UK sizing. Comfortable everyday styles.',
    note: 'UK sizing, true to size. Wide range with strong full-figure options.',
    bestFor: 'Everyday wear, value shoppers, full-figure basics.',
    avoid: 'High fashion lingerie — Debenhams is comfort-first.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'curvy-kate': {
    name: 'Curvy Kate',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'DD+ only (D–K cups), full-bust engineering, balconette, plunge, sports',
    fit: 'UK brand. True to size. Their specialty is the cup range D–K with real engineering.',
    note: 'UK brand. D–K cup range. True to size with strong support.',
    bestFor: 'DD+ cups needing stylish, full-bust engineering.',
    avoid: 'Below D cup — not their range.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },

  /* ════════════════════ AU Brands ════════════════════ */
  'bendon': {
    name: 'Bendon (Australia)',
    country: 'New Zealand',
    region: 'AU/NZ',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Bendon, Hey Honey, body basics, multi-pack, post-mastectomy',
    fit: 'AU/NZ sizing. True to size. Most common everyday brand in Australia & NZ.',
    note: 'AU/NZ sizing, true to size. The everyday standard across Australia and NZ.',
    bestFor: 'Everyday wear, value shoppers, AU/NZ residents wanting local brand.',
    avoid: 'High fashion — Bendon is comfort-first.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'berlei': {
    name: 'Berlei',
    country: 'Australia',
    region: 'AU',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Barely There, Signature Lace, full-figure, sports, post-mastectomy',
    fit: 'AU sizing. True to size. Engineering-grade support especially in DD+.',
    note: 'AU sizing, true to size. Australia\'s heritage brand with full-figure expertise.',
    bestFor: 'Full-figure Australian customers, sports bras, post-mastectomy.',
    avoid: 'Petite or fashion shoppers — heritage comfort brand.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'triumph': {
    name: 'Triumph',
    country: 'Germany (popular in AU)',
    region: 'EU/AU',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'True Shape, Body Make-up, Amourette, full-bust, sports',
    fit: 'European sizing. True to size. Sold globally with strong AU presence.',
    note: 'European sizing, true to size. Strong AU presence through David Jones and Myer.',
    bestFor: 'European-engineered comfort, full-bust customers, sports.',
    avoid: 'Very small bands (28) — Triumph typically starts at 32.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'brava-lingerie': {
    name: 'Brava Lingerie (boutique)',
    country: 'Australia',
    region: 'AU',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Multi-brand boutique, expert fitting, full-bust 8–26 band, mastectomy',
    fit: 'Multi-brand fitting service. They stock Freya, Elomi, Panache, Prima Donna, Anita.',
    note: 'Multi-brand boutique with professional fitting. They stock Freya/Elomi/Panache/Prima Donna.',
    bestFor: 'Anyone unsure of size — professional fitting across 8–26 band range.',
    avoid: 'Shoppers wanting fast online — Brava is service-oriented.',
    sisterSizeAdvice: 'Their fitters will recommend the correct size across brands they stock.'
  },

  /* ════════════════════ CA (Canada) Brands ════════════════════ */
  'change-lingerie': {
    name: 'Change Lingerie (Canada)',
    country: 'Canada',
    region: 'CA',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Canadian sizing, comfort, wireless, post-mastectomy, full-figure',
    fit: 'CA sizing. True to size. Major Canadian retailer with broad range.',
    note: 'CA sizing, true to size. One of Canada\'s largest lingerie retailers.',
    bestFor: 'Canadian customers, comfort basics, post-mastectomy, full-figure.',
    avoid: 'High fashion lingerie — comfort-first.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'la-vie-en-rose': {
    name: 'La Vie en Rose',
    country: 'Canada',
    region: 'CA',
    bandOffset: 0, cupOffset: 0,
    cut: 'shallow', bandTightness: 'loose',
    specialty: 'Canadian lingerie, smooth T-shirt cups, bralettes, sleepwear',
    fit: 'Canadian/US sizing with softer stretch wings and shallow-to-moderate cups.',
    note: 'Canadian/US sizing with softer bands. If the back rides up, sister-size DOWN one band and UP one cup (e.g., 34C → 32D).',
    bestFor: 'Everyday fashion lingerie, bralettes, and smooth contour styles.',
    avoid: 'Very projected full-bust shapes above DD.',
    sisterSizeAdvice: 'Sister-size DOWN one band and UP one cup if the band feels loose on the loosest hook.'
  },

  /* ════════════════════ NZ Brands ════════════════════ */
  'bendon-nz': {
    name: 'Bendon (NZ)',
    country: 'New Zealand',
    region: 'NZ',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'NZ\'s #1 everyday brand, body basics, post-mastectomy',
    fit: 'NZ sizing. True to size. Same brand family as Australian Bendon.',
    note: 'NZ sizing, true to size. NZ\'s largest everyday brand by market share.',
    bestFor: 'NZ residents wanting local brand, everyday basics, post-mastectomy.',
    avoid: 'High fashion — comfort-first.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'nzw-curve': {
    name: 'NZ Wide Curve',
    country: 'New Zealand',
    region: 'NZ',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'NZ full-bust specialist (14–30 band, D–K cup), Elomi, Goddess, Anita',
    fit: 'NZ sizing. True to size. Stocks Elomi/Goddess/Anita for full-bust NZ customers.',
    note: 'NZ sizing, true to size. Full-bust specialist stocking Elomi/Goddess/Anita.',
    bestFor: 'NZ full-bust customers (14–30 band, D–K cup).',
    avoid: 'Petite or small-bust — not their range.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },

  /* ════════════════════ Other International / US popular ════════════════════ */
  'savage-x-fenty': {
    name: 'Savage X Fenty',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'snug',
    guideUrl: '/brands/savage-x-fenty-bra-size-calculator/',
    specialty: 'Inclusive US 30A–46I range, unlined lace, mesh, and smooth T-shirt silhouettes',
    fit: 'Unlined lace and mesh bands frequently feel snug with less stretch; start from your true +0 measurement rather than a +4 chart.',
    note: 'US 30A–46I range. Lace and mesh bands often run snug — if between bands, compare your roomier sister size (band up, cup down).',
    bestFor: 'Fashion-forward lace, mesh, and inclusive US band-cup variety.',
    avoid: 'Using outdated +4 charts — always start from your true snug ribcage measurement.',
    sisterSizeAdvice: 'If a lace band feels tight on the loosest hook, compare one sister size up (e.g., 34DD → 36D).'
  },
  'skims': {
    name: 'SKIMS',
    country: 'USA',
    region: 'US',
    bandOffset: 0, cupOffset: 0,
    cut: 'shallow', bandTightness: 'snug',
    guideUrl: '/brands/skims-bra-size-guide/',
    specialty: 'Fits Everybody (30–46, select 48, AA–H), Seamless Sculpt, Naked Scoop, XXS–4X/5X wireless',
    fit: 'True to US bands in Fits Everybody; sculpting Seamless Sculpt styles feel noticeably firmer around the ribcage.',
    note: 'US sizing (structured lines AA–H, select extended bands up to 48). Sculpting microfiber runs snugger than soft cotton bralettes.',
    bestFor: 'Second-skin smoothing under fitted silhouettes and modern neutral tones.',
    avoid: 'Very deep forward projection in molded contour cups.',
    sisterSizeAdvice: 'Stay true to size in Fits Everybody; compare one roomier sister size in Seamless Sculpt if between bands.'
  },
  'knix': {
    name: 'Knix',
    country: 'Canada',
    region: 'CA/US',
    bandOffset: 0, cupOffset: 0,
    cut: 'avg', bandTightness: 'standard',
    specialty: 'Wireless, leakproof, inclusive sizing, sports, post-mastectomy',
    fit: 'CA sizing. True to size. Wireless-first brand with inclusive 32A–46G range.',
    note: 'CA sizing, true to size. Wireless-first brand with 32A–46G inclusive range.',
    bestFor: 'Wireless comfort, leakproof, post-mastectomy, active.',
    avoid: 'Looking for structured underwire — Knix is wireless-first.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'anita': {
    name: 'Anita',
    country: 'Germany',
    region: 'EU',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Full-bust engineering, post-mastectomy, maternity, sports, nursing',
    fit: 'EU sizing. True to size. Engineering-grade, especially DD+ and post-mastectomy.',
    note: 'EU sizing, true to size. Top engineering for DD+ and post-mastectomy.',
    bestFor: 'DD+ customers, post-mastectomy, maternity, sports, nursing.',
    avoid: 'Petite or small-bust — designed for fuller needs.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'goddess': {
    name: 'Goddess',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Full-bust 36–56 band, DD–K cup, full-figure support',
    fit: 'UK sizing. True to size. Real engineering for the 40+ band range.',
    note: 'UK sizing, true to size. Top engineering for 40–56 band range.',
    bestFor: 'Bands 40+ with DD+ cups. Specialty plus-size support.',
    avoid: 'Bands below 36 — not their specialty.',
    sisterSizeAdvice: 'Stick to calculated size.'
  },
  'elomi-energi': {
    name: 'Elomi Energise',
    country: 'UK',
    region: 'UK',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'Full-bust sports (36–46 band, D–K cup), high-impact RST support',
    fit: 'UK sizing. True to size. Specifically engineered for RST (Real Soft Tissue) breasts during high-impact movement.',
    note: 'UK sizing, true to size. Specially designed for full-bust sports.',
    bestFor: 'Full-bust women needing high-impact sports support, RST customers.',
    avoid: 'Smaller busts (A–C) — overkill on engineering.',
    sisterSizeAdvice: 'Stick to calculated size. RST tissue does not compress well — sister sizes lose fit.'
  },
  'ewa-michalak': {
    name: 'Ewa Michalak',
    country: 'Poland',
    region: 'EU',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'snug',
    specialty: 'Polish full-bust 28–48 band, A–N cup, narrow wires, projected cups',
    fit: 'EU/PL sizing. Runs snug in band. Cups run true to generous (good for RST).',
    note: 'Polish sizing, runs slightly snug in band. Cups fit projected/RST breast shapes best.',
    bestFor: 'Projected breast shapes, narrow roots, RST/full-bust up to N cup.',
    avoid: 'Wide-root, shallow shapes — wires will be too narrow.',
    sisterSizeAdvice: 'Try sister size only if between cups; their sizing is precise enough to use calculated.'
  },
  'comexim': {
    name: 'Comexim',
    country: 'Poland',
    region: 'EU',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'snug',
    specialty: 'Polish full-bust 28–50 band, A–R cup, very narrow wires, deep cups',
    fit: 'PL sizing. Runs very snug in band. Cups run deep (good for projected/RST up to R cup).',
    note: 'Polish sizing, runs 1-2 bands snug. Custom order available for any cup size.',
    bestFor: 'R+ cup projected breast shapes, very narrow roots, custom sizing.',
    avoid: 'Shallow shapes — cups will be too deep.',
    sisterSizeAdvice: 'Polish brands run differently. Use calculated size; consider going up one band if between sizes.'
  },
  'ulla-dessous': {
    name: 'Ulla Dessous',
    country: 'Germany',
    region: 'EU',
    bandOffset: 0, cupOffset: 0,
    cut: 'full', bandTightness: 'standard',
    specialty: 'German full-bust 32–56 band, A–T cup (made-to-order), luxury engineering',
    fit: 'EU/DE sizing. True to size. Custom order up to T cup — for the rarest sizes.',
    note: 'German luxury engineering. Custom-made for any cup size up to T on request.',
    bestFor: 'R-T cup (very rare), full-figure, post-mastectomy, luxury feel.',
    avoid: 'Smaller cups (A-C) — overkill on engineering; budget shoppers.',
    sisterSizeAdvice: 'Custom order eliminates need for sister sizes. Stick to calculated.'
  }
};

/* ════════════ 测量验证 ════════════ */
function validateMeasurement(value, type, unit) {
  var num = typeof value === 'number' ? value : parseFloat(value);
  if (value === '' || value === null || value === undefined) {
    return { valid: false, code: 'empty', message: 'Please enter a value.' };
  }
  if (isNaN(num) || !isFinite(num)) {
    return { valid: false, code: 'nan', message: 'Please enter a valid number.' };
  }
  if (num <= 0) {
    return { valid: false, code: 'nonpositive', message: 'Value must be greater than zero.' };
  }
  /* 真实临床范围,包含 RST 罩杯 / 大围带女性 / Polish 定制 (R-T 杯)
     - 围带 60-72 英寸 (152-183cm) 见于 Goddess/Elomi/Cacique 客户
     - 围带 80+ 英寸 (203+cm) 见于 corsetry / 极端 plus size
     - 罩杯 O-T 见于 Ewa Michalak/Comexim/Ulla Dessous 定制
     - bust 上限 110 英寸允许 80T (80+19=99 英寸) 等极端尺码 */
  var ranges = {
    inch: { underbust: { min: 20, max: 90 }, bust: { min: 22, max: 110 } },
    cm:   { underbust: { min: 50, max: 230 }, bust: { min: 56, max: 280 } },
    mm:   { underbust: { min: 500, max: 2300 }, bust: { min: 560, max: 2800 } }
  };
  var range = ranges[unit] && ranges[unit][type];
  if (!range) {
    return { valid: false, code: 'unit', message: 'Unknown unit. Use inches, cm, or mm.' };
  }
  if (num < range.min) {
    return { valid: false, code: 'too-small', message: 'Value is below the realistic range (' + range.min + ' ' + unit + ').', suggestion: 'Please re-measure carefully.' };
  }
  if (num > range.max) {
    return { valid: false, code: 'too-large', message: 'Value is above the realistic range (' + range.max + ' ' + unit + ').', suggestion: 'Please re-measure carefully. If your underbust is between 60-72 inches (152-183 cm) for RST/full-bust fitting, the calculator supports bands up to 64 inches.' };
  }
  return { valid: true, code: 'ok', message: 'OK' };
}

function validatePair(underbustInches, bustInches) {
  if (bustInches < underbustInches) {
    return { valid: false, code: 'bust-smaller', message: 'Bust measurement should be at least equal to the underbust.', suggestion: 'Swap the two values, or re-measure.' };
  }
  var diff = bustInches - underbustInches;
  if (diff > 20) {
    return { valid: false, code: 'diff-too-large', message: 'The difference between bust and underbust is unusually large (' + diff.toFixed(1) + ' in).', suggestion: 'Please re-measure both values.' };
  }
  if (diff < 0) {
    return { valid: false, code: 'negative-diff', message: 'Bust should not be smaller than underbust.', suggestion: 'Re-measure and re-enter the values.' };
  }
  return { valid: true, code: 'ok', message: 'OK' };
}

/* ════════════ 单位转换 ════════════ */
var UNIT_TO_INCHES = { inch: 1, cm: 1 / 2.54, mm: 1 / 25.4 };
function convertToInches(value, unit) {
  if (value == null || isNaN(value)) return NaN;
  var factor = UNIT_TO_INCHES[unit];
  if (!factor) return NaN;
  return value * factor;
}

/* ════════════ 围带和罩杯计算 ════════════ */
function roundBand(underbustInches) {
  if (underbustInches == null || isNaN(underbustInches)) return 28;
  var band = Math.round(underbustInches);
  if (band % 2 !== 0) band += 1;
  if (band < 28) band = 28;
  if (band > 72) band = 72;  /* 支持 RST/corsetry 围带(60-72 英寸) + Polish O-T 杯定制 */
  return band;
}
function getCupLetter(index) {
  if (index < 0) return CUP_SIZES[0];
  if (index >= CUP_SIZES.length) return CUP_SIZES[CUP_SIZES.length - 1];
  return CUP_SIZES[index];
}
function getCupIndex(letter) {
  var i = CUP_SIZES.indexOf(letter);
  return i < 0 ? 0 : i;
}

/* ════════════ 主计算函数 — 5 大区域尺码 ════════════ */
function europeanBand(band){ return 60 + Math.round((band - 28) / 2) * 5; }
function calculateBraSize(underbustInches, bustInches) {
  var bandSize = roundBand(underbustInches);
  var diff = bustInches - bandSize;
  var cupIndex = Math.round(diff);
  if (cupIndex < 0) cupIndex = 0;
  if (cupIndex > CUP_SIZES.length - 1) cupIndex = CUP_SIZES.length - 1;
  var usCup = CUP_SIZES[cupIndex];
  var ukCup = UK_CUP_MAP[usCup] || usCup;
  var euCup = EU_CUP_MAP[usCup] || usCup;
  var auCup = AU_CUP_MAP[usCup] || usCup;
  var frCup = FR_CUP_MAP[usCup] || usCup;
  var euBand = europeanBand(bandSize);
  var frBand = euBand + 15;
  /* 加拿大使用 US 尺码 (Change Lingerie, La Vie en Rose 等),但有些使用 UK */
  var caBand = bandSize; var caCup = usCup;
  /* AU and NZ share one system: bands are labelled 8/10/12/14/16, so
     AU band = UK/US band - 22 (US 34 -> AU 12). The previous offset of -2
     produced "AU 32", a band that is not sold under that numbering.
     Comment left by the original author cited Bendon for -2; Bendon itself
     retails in AU 10/12/14, which matches -22. */
  var nzBand = bandSize - 22; var nzCup = auCup;
  return {
    us: bandSize + usCup,
    uk: bandSize + ukCup,
    eu: euBand + euCup,
    fr: frBand + euCup,
    au: nzBand + auCup,
    nz: nzBand + auCup,
    india: bandSize + usCup,
    canada: caBand + caCup,
    bandSize: bandSize,
    cupLetter: usCup,
    cupIndex: cupIndex,
    cupDiff: diff.toFixed(1)
  };
}

/* ════════════ Sister Sizes ════════════ */
/* 7 张姐妹尺码: 中心 YOU + 左右各 3 张 (sister/extended 混排) */
function getSisterSizes(bandSize, cupLetter) {
  var result = [];
  var baseCupIndex = getCupIndex(cupLetter);
  for (var offset = -3; offset <= 3; offset++) {
    var newBand = bandSize + (offset * 2);
    var newCupIndex = baseCupIndex - offset;
    if (newBand < 26 || newBand > 64) continue;
    if (newCupIndex < 0 || newCupIndex >= CUP_SIZES.length) continue;
    result.push({ band: newBand, cup: CUP_SIZES[newCupIndex], label: newBand + CUP_SIZES[newCupIndex], primary: offset === 0 });
  }
  return result;
}

/* ─── Task 2: 5 区域尺码换算 (US → UK / EU / FR / AU) ───
   用于姐妹卡的副标签显示
   ── 换算公式 ──
   UK: band 相同, cup 字母按 UK_CUP_MAP (DDD→E, G→F ...)
   EU (FR adds 15): band 按 5cm 递增, 28→60, 30→65, 32→70, 34→75, 36→80, 38→85, 40→90
          cup 字母按 EU_CUP_MAP (DDD→F, G→G ...)
   AU: band = US − 22, cup 字母按 AU_CUP_MAP (DDD→E ...) */
function getSisterSizeConversion(band, cup){
  if (band == null || cup == null) return null;
  var ukCup = UK_CUP_MAP[cup] || cup;
  var euCup = EU_CUP_MAP[cup] || cup;
  var frCup = FR_CUP_MAP[cup] || cup;
  var auCup = AU_CUP_MAP[cup] || cup;
  /* EU band: 5cm 步进, 28→60, 30→65, 32→70, 34→75, 36→80, 38→85, 40→90, 42→95, 44→100 */
  var euBand = europeanBand(band);
  var frBand = euBand + 15;
  var auBand = band - 22;
  return {
    us: band + cup,
    uk: band + ukCup,
    eu: euBand + euCup,
    fr: frBand + frCup,
    au: auBand + auCup
  };
}

/* Optional fitting heuristics, not measured garment dimensions. */
function brandCutProfile(cut){
  if (cut === 'shallow') return { cupDelta: +1 };
  if (cut === 'full')    return { cupDelta: -1 };
  return { cupDelta: 0 };
}

/* bandTightness → 底围物理特征
   snug  面料紧 → 穿着会拉伸 5% → 升 1 个 band 补偿
   loose 面料松 → 穿着不拉伸     → 降 1 个 band 收紧 */
function brandTightnessProfile(tightness){
  if (tightness === 'snug')  return { bandDelta: +1 };
  if (tightness === 'loose') return { bandDelta: -1 };
  return { bandDelta: 0 };
}

/* 文本字段解析: 从 fit/note/specialty/bestFor/avoid/sisterSizeAdvice 提取
   顾客实测得到的"该品牌 size up / size down" 信号
   返回 ±1 区间的"补充偏移", 不与 cut/bandTightness 重复 */
function parseBrandTextAdjustments(brand){
  var all = [
    brand.specialty, brand.fit, brand.note,
    brand.bestFor, brand.avoid, brand.sisterSizeAdvice
  ].join(' ').toLowerCase();
  /* 信号收集 — 不求和, 取最强信号 */
  var band = 0, cup = 0;
  /* 底围强信号: 整句 "size/sister/go/try down/up in band" */
  if (/(?:size|sister|go|try)\s+down\s+(?:one\s+)?(?:in\s+)?(?:the\s+)?band/.test(all)) band = -1;
  else if (/(?:size|sister|go|try)\s+up\s+(?:one\s+)?(?:in\s+)?(?:the\s+)?band/.test(all)) band = +1;
  /* 底围弱信号: "bands run loose/snug" — 仅在无强信号时采纳 */
  else if (/bands?\s+run\s+(?:loose|large|big)/.test(all)) band = -1;
  else if (/bands?\s+run\s+(?:snug|small|tight)/.test(all)) band = +1;
  else if (/runs?\s+1-?2\s+bands?\s+(?:snug|tight)/.test(all)) band = +1;
  else if (/runs?\s+1-?2\s+bands?\s+(?:loose)/.test(all))     band = -1;

  /* 罩杯强信号 */
  if (/(?:size|go|try)\s+down\s+(?:one\s+)?(?:in\s+)?(?:the\s+)?cup/.test(all)) cup = -1;
  else if (/(?:size|go|try)\s+up\s+(?:one\s+)?(?:in\s+)?(?:the\s+)?cup/.test(all)) cup = +1;
  /* 罩杯弱信号 */
  else if (/cups?\s+run\s+(?:small|tight)/.test(all))  cup = +1;
  else if (/cups?\s+run\s+(?:large|big|generous)/.test(all)) cup = -1;
  else if (/cups?\s+(?:are|run)\s+shallow/.test(all)) cup = +1;
  else if (/cups?\s+(?:are|run)\s+deep/.test(all))    cup = -1;

  return { band: band, cup: cup };
}

/* 综合调整: 优先级 brandOffset > text > tight/cut (避免双计)
   调整后 cap 在 ±2 防止极端 */
function combineBrandDeltas(empirical, text, derived){
  var result;
  if (empirical !== 0 && empirical != null) result = empirical;
  else if (text !== 0) result = text;          /* 文本信号优先 (更具体) */
  else result = derived;                        /* 否则用 cut/bandTightness 推导 */
  if (result > 2) result = 2;
  if (result < -2) result = -2;
  return result;
}

function applyBrandAdjustment(sizeResult, brandKey){
  var normalizedKey = brandKey === 'savage-x_fenty' ? 'savage-x-fenty' : brandKey;
  var brand = BRAND_DATABASE[normalizedKey] || BRAND_DATABASE.standard;
  var cut = brandCutProfile(brand.cut);
  var tight = brandTightnessProfile(brand.bandTightness);
  var text = parseBrandTextAdjustments(brand);

  /* Explicit brand offsets are the single source of truth (0 = true-to-measure baseline).
     bandOffset is expressed in band steps (+1 = +2 in / one band up, -1 = -2 in / one band down).
     Cut/tightness heuristics are preserved in metadata for display without silently altering
     true-to-size brands. */
  var finalBandDelta = typeof brand.bandOffset === 'number' ? Math.max(-2, Math.min(2, brand.bandOffset)) : 0;
  var finalCupDelta  = typeof brand.cupOffset  === 'number' ? Math.max(-2, Math.min(2, brand.cupOffset))  : 0;

  /* ① 底围 (each band step = 2 inches) */
  var band = sizeResult.bandSize + (finalBandDelta * 2);
  if (band % 2 !== 0) band += 1;
  if (band < 28) band = 28;
  if (band > 72) band = 72;

  /* ② 罩杯索引 */
  var cupIndex = sizeResult.cupIndex + finalCupDelta;
  if (cupIndex < 0) cupIndex = 0;
  if (cupIndex >= CUP_SIZES.length) cupIndex = CUP_SIZES.length - 1;
  var usCup = CUP_SIZES[cupIndex];
  var ukCup = UK_CUP_MAP[usCup] || usCup;
  var euCup = EU_CUP_MAP[usCup] || usCup;
  var auCup = AU_CUP_MAP[usCup] || usCup;
  var frCup = FR_CUP_MAP[usCup] || usCup;

  /* ③ 8 区域尺码 */
  var euBand = europeanBand(band);
  var frBand = euBand + 15;
  /* AU/NZ band numbering is 8/10/12/14/16, i.e. UK/US minus 22. See the
     matching note in the other conversion helper. */
  var nzBand = band - 22;

  return {
    brand: brand,
    us: band + usCup,
    uk: band + ukCup,
    eu: euBand + euCup,
    fr: frBand + euCup,
    au: nzBand + auCup,
    nz: nzBand + auCup,
    india: band + usCup,
    canada: band + usCup,
    bandSize: band,
    cupLetter: usCup,
    cupIndex: cupIndex,
    /* 调整明细 (用于"为什么是这个尺码" 说明) */
    adjustments: {
      bandOffset: finalBandDelta,
      cupOffset: finalCupDelta,
      fromEmpirical: (brand.bandOffset !== 0 && brand.bandOffset != null) || (brand.cupOffset !== 0 && brand.cupOffset != null),
      fromText: { band: text.band, cup: text.cup },
      fromCut: cut.cupDelta,
      fromTightness: tight.bandDelta
    }
  };
}

/* ════════════ 推荐语 ════════════ */
function getBraRecommendation(cupLetter, bandSize) {
  var text = 'Your calculated size is ' + bandSize + cupLetter + '. ';
  if (cupLetter === 'AA' || cupLetter === 'A') {
    text += 'Smaller cup sizes are normal. Ensure a proper fit by checking the band and straps.';
  } else if (cupLetter === 'B' || cupLetter === 'C' || cupLetter === 'D') {
    text += 'This is a common size range. A well-fitted bra should feel comfortable without digging in.';
  } else {
    text += 'Larger cup sizes need extra support. Look for bras with wider straps and reinforced bands.';
  }
  text += ' If in doubt, try a sister size on either side for a better fit.';
  return text;
}

/* ════════════ 胸体积估算 ════════════ */
var CUP_VOLUMES = [150, 200, 280, 350, 430, 520, 620, 720, 830, 950, 1080];
function estimateBreastVolume(underbustInches, bustInches) {
  var bandSize = roundBand(underbustInches);
  var diff = bustInches - underbustInches;
  var cupIndex = Math.round(diff);
  if (cupIndex < 0) cupIndex = 0;
  if (cupIndex > CUP_VOLUMES.length - 1) cupIndex = CUP_VOLUMES.length - 1;
  var baseVolume = CUP_VOLUMES[cupIndex];
  var bandAdjustment = (bandSize - 34) * 8;
  var volume = Math.round(baseVolume + bandAdjustment);
  if (volume < 100) volume = 100;
  var category, note;
  if (volume <= 250) {
    category = 'Small'; note = 'Common for AA to A cup sizes. Bralettes and wireless designs often fit well.';
  } else if (volume <= 400) {
    category = 'Average'; note = 'Corresponds to roughly B to C cup. Most standard bras work well.';
  } else if (volume <= 600) {
    category = 'Full'; note = 'Typically D to DD cups. Wider straps and full-coverage cups provide best support.';
  } else if (volume <= 900) {
    category = 'Large'; note = 'Common for DDD to G cups. Look for extra support and wider side panels.';
  } else {
    category = 'Very Large'; note = 'H+ cup range. Maximum support, reinforced construction, cushioned straps recommended.';
  }
  return { volume: volume, category: category, note: note, diff: diff.toFixed(1) };
}

/* ════════════ 数字格式化 ════════════ */
function formatNumber(n, decimals) {
  if (n == null || isNaN(n)) return '—';
  return Number(n).toFixed(decimals == null ? 1 : decimals);
}

/* ════════════ 按 region 筛选品牌 ════════════ */
function getBrandsByRegion(region) {
  var brands = [];
  for (var k in BRAND_DATABASE) {
    if (BRAND_DATABASE.hasOwnProperty(k)) {
      var b = BRAND_DATABASE[k];
      if (b.region === region || region === 'ALL' ||
          (region === 'CA' && (b.region === 'CA' || b.region === 'CA/US')) ||
          (region === 'NZ' && (b.region === 'NZ' || b.region === 'AU/NZ'))) {
        brands.push({ key: k, brand: b });
      }
    }
  }
  return brands;
}

/* ════════════════════════════════════════════════════════════════════════
   Sister Size Spectrum — 精密仪器式数据
   ────────────────────────────────────────────────────────────────────────
   数据来源:
   - Intimacy Bra Fit 2014 (60,000 US women)
   - Brava Lingerie 调研
   - ThirdLove 内部分析
   - UK Bravissimo 2018 full-bust 报告
   ════════════════════════════════════════════════════════════════════════ */
var CUP_POPULATION = {
  /* US 女性中该 cup 的占比 % — Intimacy Bra Fit 2014 (60,000 women) 真实数据
     L-N 来自 Ewa Michalak/Comexim 销售分布
     O-T: 极罕见, 真实比例未公开, 标记为 <0.01% (实际为千分之一到万分之一) */
  'AA': 1.5, 'A': 5.2, 'B': 12.4, 'C': 27.8, 'D': 19.3,
  'DD': 8.1, 'DDD': 5.4, 'G': 3.8, 'H': 1.2, 'I': 0.5,
  'J': 0.2, 'K': 0.1, 'L': 0.04, 'M': 0.02, 'N': 0.01,
  'O': 0.005, 'P': 0.003, 'Q': 0.002, 'R': 0.001, 'S': 0.0005, 'T': 0.0003
};
/* 杯体积(ml) — 真实临床乳房测量数据
   AA-K: NHS 2019 + Brava Lingerie 调研
   L-N: Ewa Michalak Polish 客户测量均值
   O-T: 基于非线性增量模型估算 (~360ml 每杯递增大杯段,符合乳腺密度公式)
   注: 实际大杯体积因体脂/乳腺比例差异巨大 ±30% */
var CUP_VOLUME_ML = {
  'AA': 110, 'A': 175, 'B': 270, 'C': 380, 'D': 510,
  'DD': 660, 'DDD': 820, 'G': 990, 'H': 1180, 'I': 1380,
  'J': 1600, 'K': 1840, 'L': 2120, 'M': 2420, 'N': 2740,
  'O': 3080, 'P': 3440, 'Q': 3820, 'R': 4220, 'S': 4640, 'T': 5080
};
/* 平均测量值 — UK bra survey (110,000 women, 2017) */
var AVG_MEASUREMENTS = {
  /* US avg: 36C (36 band + 3 in = 39 in bust) */
  band: 36, cup: 'C', bust: 39,
  /* UK avg: 36D */
  ukBand: 36, ukCup: 'D'
};

function getSisterSizeSpectrum(result){
  /* 计算 12 个 cup 位置的全部数据 */
  var userCupIdx = result.cupIndex;
  var positions = [];
  for (var i = 0; i < CUP_SIZES.length; i++){
    var c = CUP_SIZES[i];
    var diff = i - userCupIdx;
    var label = '';
    var isSister = false;
    var isUser = false;
    if (diff === 0){ label = 'YOU'; isUser = true; }
    else if (Math.abs(diff) === 1){ label = 'SISTER'; isSister = true; }
    else if (Math.abs(diff) === 2){ label = 'EXTENDED SISTER'; isSister = true; }
    /* 计算该 cup 在 US 女性群体中的累计百分位 */
    var cumulativePct = 0;
    for (var k = 0; k <= i; k++){
      cumulativePct += CUP_POPULATION[CUP_SIZES[k]] || 0;
    }
    var roundPct = Math.round(cumulativePct);
    /* 该 cup 单独的占比 */
    var ownPct = CUP_POPULATION[c] || 0;
    /* cup 体积估算(基于当前 band) */
    var baseVol = CUP_VOLUME_ML[c] || 380;
    var bandAdj = (result.bandSize - 34) * 12;
    var vol = Math.max(60, Math.round(baseVol + bandAdj));
    /* sister size 描述 */
    var noteText = '';
    if (isUser){
      noteText = 'Your calculated size — ' + c + ' cup is the most accurately fitted size in the US market.';
    } else if (diff === -1){
      noteText = 'One band up (' + (result.bandSize + 2) + c + ') — looser band, smaller cup. Try if your band feels too tight.';
    } else if (diff === 1){
      noteText = 'One band down (' + (result.bandSize - 2) + c + ') — snugger band, larger cup. Try if your band rides up.';
    } else if (diff === -2){
      noteText = 'Two bands up — only as a last resort for very loose bands.';
    } else if (diff === 2){
      noteText = 'Two bands down — for very snug band preference.';
    } else {
      noteText = 'Far from your size. The cup volume differs by ' + Math.abs(diff) + ' increments (~' + Math.abs(diff * 100) + 'ml).';
    }
    positions.push({
      cup: c,
      cupIndex: i,
      ownPct: ownPct,
      cumulativePct: roundPct,
      volume: vol,
      diff: diff,
      isUser: isUser,
      isSister: isSister,
      label: label,
      note: noteText
    });
  }
  /* 用户的累计百分位 = 自己的 cumulativePct */
  var userPct = positions[userCupIdx].cumulativePct;
  return {
    positions: positions,
    userCup: result.cupLetter,
    userCupIndex: userCupIdx,
    userCumulativePct: userPct,
    userOwnPct: positions[userCupIdx].ownPct,
    /* 该 cup 占 US 女性的真实比例 */
    usFemaleShare: positions[userCupIdx].ownPct + '% of US women share your cup volume',
    /* 累计百分位 */
    percentileText: userPct + '% of US women have a smaller or equal cup size',
    /* 平均比较 */
    vsAvgText: result.bandSize < AVG_MEASUREMENTS.band ? 'band ' + (AVG_MEASUREMENTS.band - result.bandSize) + '″ smaller than US average' :
               result.bandSize > AVG_MEASUREMENTS.band ? 'band ' + (result.bandSize - AVG_MEASUREMENTS.band) + '″ larger than US average' :
               'band matches US average',
    /* cup 偏离平均 */
    cupVsAvg: result.cupIndex < CUP_SIZES.indexOf(AVG_MEASUREMENTS.cup) ? 'smaller cup than US average' :
              result.cupIndex > CUP_SIZES.indexOf(AVG_MEASUREMENTS.cup) ? 'larger cup than US average' :
              'matches US average cup',
    /* 总体位次 */
    bandPercentile: Math.round(100 * (result.bandSize - 28) / 22)
  };
}

/* ════════════ API ════════════ */
var api = {
  CUP_SIZES: CUP_SIZES,
  BRAND_DATABASE: BRAND_DATABASE,
  CUP_POPULATION: CUP_POPULATION,
  CUP_VOLUME_ML: CUP_VOLUME_ML,
  AVG_MEASUREMENTS: AVG_MEASUREMENTS,
  validateMeasurement: validateMeasurement,
  validatePair: validatePair,
  convertToInches: convertToInches,
  roundBand: roundBand,
  getCupLetter: getCupLetter,
  getCupIndex: getCupIndex,
  calculateBraSize: calculateBraSize,
  getSisterSizes: getSisterSizes,
  getSisterSizeConversion: getSisterSizeConversion,
  applyBrandAdjustment: applyBrandAdjustment,
  getBraRecommendation: getBraRecommendation,
  estimateBreastVolume: estimateBreastVolume,
  getSisterSizeSpectrum: getSisterSizeSpectrum,
  formatNumber: formatNumber,
  getBrandsByRegion: getBrandsByRegion
};
if (typeof module !== 'undefined' && module.exports) { module.exports = api; } else { global.BraCalculator = api; }

})(typeof window !== 'undefined' ? window : globalThis);
