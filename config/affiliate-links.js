'use strict';

/**
 * Centralized Pain-Point Recommendation & Affiliate Configuration.
 *
 * Flip AFFILIATE_ENABLED to `true` and replace `TODO_FILL_REAL_URL` with real
 * Amazon Associates / ShareASale / Skimlinks / Impact tracking URLs when ready.
 *
 * Build-time guardrail: `scripts/build-dist.js` strips all placeholder URLs and
 * never emits `TODO_FILL_REAL_URL` into `dist/`. When disabled or unpopulated,
 * the UI renders pure apparel-ergonomics style guidance cards with zero broken links.
 */
const AFFILIATE_ENABLED = true;

const FTC_DISCLOSURE =
  'Affiliate Disclosure: As an Amazon Associate I earn from qualifying purchases. We may earn a small commission through partner links below, at no extra cost to you.';

const BUCKETS = {
  heavy_bust_support: {
    heading: 'Ergonomic Bra Cuts for Heavier Bust Load (> 2.0 lbs / 0.9 kg)',
    subhead: 'Prioritize wide load-bearing bands, multi-part seamed cups, and padded center-pull straps to shift weight off the trapezius.',
    cards: [
      {
        id: 'heavy-wide-strap-balconette',
        cutTag: 'Full Figure',
        styleTitle: 'Wacoal Awareness Unlined Full-Figure Underwire Bra (85567)',
        ergonomicWhy: 'Two-ply seamless stretch cups with hidden interior support slings lift heavier busts forward while cushioned center-pull straps ease trapezius load.',
        lookFor: ['3-hook or 4-hook firm band', 'Center-pull comfort straps', 'Hidden inner side-support sling'],
        ctaLabel: 'View Wacoal Awareness on Amazon',
        guideHref: '/guide/best-bras-for-heavy-breasts/',
        affiliateUrl: 'https://link.amazon/B07BFYQQw'
      },
      {
        id: 'heavy-unlined-minimizer',
        cutTag: 'Back Smoothing',
        styleTitle: 'Wacoal Back Appeal Unlined Full-Coverage Underwire Bra (855303)',
        ergonomicWhy: 'Micro-thin spacer back and tall smoothing side wings anchor firmly around the ribcage while unlined cups deliver clean, rounded support.',
        lookFor: ['Tall smoothing U-back wing', 'Hidden inner support sling', 'Flat-seam breathable cups'],
        ctaLabel: 'View Wacoal Back Appeal on Amazon',
        guideHref: '/guide/best-bras-for-heavy-breasts/',
        affiliateUrl: 'https://link.amazon/B06NuZXBJ'
      },
      {
        id: 'heavy-encapsulation-sports',
        cutTag: 'High Impact',
        styleTitle: 'Panache Power 5021 High-Impact Underwire Sports Bra',
        ergonomicWhy: 'Silicone-encased underwires support each breast independently rather than flattening against the ribcage, cutting vertical bounce up to 83%.',
        lookFor: ['Silicone-encased cushioned wire', 'Convertible J-hook racerback', 'Breathable molded spacer cups'],
        ctaLabel: 'View Panache Power 5021 on Amazon',
        guideHref: '/guide/best-high-impact-sports-bras-d-plus/',
        affiliateUrl: 'https://link.amazon/B06CnajCJ'
      }
    ]
  },
  balanced_everyday_support: {
    heading: 'Ergonomic Everyday Bra Cuts for Balanced Bust Weight',
    subhead: 'Focus on matching wire width to your breast root and keeping the band level across your back.',
    cards: [
      {
        id: 'balanced-spacer-tshirt',
        cutTag: 'Everyday Plunge',
        styleTitle: "Natori Women's Feathers Lace Plunge T-Shirt Bra",
        ergonomicWhy: 'Signature tapered lace overlay and contour plunge cup sit smoothly under T-shirts without upper-edge gaping.',
        lookFor: ['Tapered stretch-lace upper cup', 'Low-profile plunge neckline', 'Wide-set flexible underwires'],
        ctaLabel: 'View on Amazon',
        guideHref: '/brands/natori-bra-size-chart/',
        affiliateUrl: 'https://link.amazon/B0jfbWczF'
      },
      {
        id: 'balanced-stretch-lace',
        cutTag: 'Adaptive Top',
        styleTitle: 'Stretch-Lace Demi or Balconette',
        ergonomicWhy: 'Elasticated upper lace accommodates monthly volume shifts without cutting into upper tissue.',
        lookFor: ['Stretch lace upper panel', 'Firm lower cup sling', 'True-to-root wire width'],
        ctaLabel: 'Compare demi vs balconette',
        guideHref: '/guide/bra-fit-by-shape/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'balanced-wireless-contour',
        cutTag: 'Wire-Free',
        styleTitle: 'Molded-Channel Wireless Bralette',
        ergonomicWhy: 'Bonded underband channels deliver light lift without underwire pressure during long desk days.',
        lookFor: ['Wide ribbed or bonded underband', 'Adjustable band hooks', 'Defined center separation'],
        ctaLabel: 'Explore wireless sizing guide',
        guideHref: '/tools/bralette-wireless-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  shape_shallow_wide: {
    heading: 'Recommended Cuts for Shallow & Wide-Root Profiles',
    subhead: 'Look for open upper edges and wider underwires so cups never gap at the top or pinch at the sides.',
    cards: [
      {
        id: 'shallow-half-cup',
        cutTag: 'Open Top',
        styleTitle: 'Vertical-Seam Padded Half-Cup',
        ergonomicWhy: 'Open horizontal neckline follows gradual upper slope without leaving hollow space near the strap.',
        lookFor: ['Vertical cup seams only', 'Wider underwire U-shape', 'Low-to-medium center gore'],
        ctaLabel: 'See half-cup geometry guide',
        guideHref: '/guide/half-cup-bra-sizes/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'shallow-contour-plunge',
        cutTag: 'Gentle Slope',
        styleTitle: "Natori Women's Feathers Lace Plunge T-Shirt Bra",
        ergonomicWhy: 'Graduated shallow cup depth and tapered lace edge match wider, shallower tissue distribution smoothly under knits.',
        lookFor: ['Tapered upper lace edge', 'Wide-set flexible wires', 'Smooth contour plunge finish'],
        ctaLabel: 'View on Amazon',
        guideHref: '/brands/natori-bra-size-chart/',
        affiliateUrl: 'https://link.amazon/B0jfbWczF'
      },
      {
        id: 'shallow-tapered-demi',
        cutTag: 'Wide Wire',
        styleTitle: 'Wide-Wire Mesh Demi',
        ergonomicWhy: 'Encloses lateral tissue cleanly under the arm so wires never rest on breast tissue.',
        lookFor: ['Tall, smooth side wing', 'Wide wire cradle', 'Sheer or flat-seam edge'],
        ctaLabel: 'Check cup depth ratio',
        guideHref: '/tools/cup-depth-ratio-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  shape_projected_narrow: {
    heading: 'Recommended Cuts for Projected & Narrow-Root Profiles',
    subhead: 'Choose deep apex construction and narrower wires so the underwire stays seated in the inframammary fold.',
    cards: [
      {
        id: 'projected-seamed-balconette',
        cutTag: 'Deep Apex',
        styleTitle: '3-Part Unlined Seamed Balconette',
        ergonomicWhy: 'Multi-panel seaming creates immediate depth right at the wire, preventing bottom-cup wrinkling.',
        lookFor: ['Immediate projection at wire', 'Narrower U-shaped wire', 'Stretch-lace top edge'],
        ctaLabel: 'Explore projected UK/EU brands',
        guideHref: '/brands/panache-uk-to-us-size/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'projected-stretch-full',
        cutTag: 'Full Support',
        styleTitle: 'Side-Support Stretch-Lace Full Cup',
        ergonomicWhy: 'Combines deep lower cups with lateral sling panels for forward shaping and high stability.',
        lookFor: ['Internal side-support panel', 'Deep cup depth ratio (> 1.45)', 'Firm 3-hook band'],
        ctaLabel: 'Check diagnostic bra table',
        guideHref: '/guide/diagnostic-bra-reference/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'projected-deep-plunge',
        cutTag: 'Low Gore',
        styleTitle: 'Unlined Deep-Cup Plunge',
        ergonomicWhy: 'Gives close-set projected profiles room at the center without gore digging or upper-cup spillage.',
        lookFor: ['Narrow overlapping center gore', 'Seamed unlined lower cup', 'No stiff foam walls'],
        ctaLabel: 'Compare cup depth & width',
        guideHref: '/tools/bra-comparison/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  shape_fuller_below: {
    heading: 'Recommended Cuts for Fuller-Below & Relaxed Profiles',
    subhead: 'Prioritize firm lower-cup cradling and gently closed upper edges to eliminate top-cup gaping.',
    cards: [
      {
        id: 'full-below-closed-balconette',
        cutTag: 'Closed Top',
        styleTitle: 'Closed-Top Stretch-Lace Balconette',
        ergonomicWhy: 'Softly angled top lace lies flat against gentler upper slopes while the lower seam lifts from beneath.',
        lookFor: ['Elasticated top trim', 'Firm non-stretch lower cup', 'Medium-height center gore'],
        ctaLabel: 'Read shape-by-cut guide',
        guideHref: '/guide/bra-fit-by-shape/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'full-below-plunge',
        cutTag: 'No Top Gaping',
        styleTitle: 'Lined Lower-Support Plunge',
        ergonomicWhy: 'Lower neckline removes excess upper-cup fabric that typically gaps on bottom-full shapes.',
        lookFor: ['Shorter cup height', 'Structured lower cradle', 'Adjustable center-pull straps'],
        ctaLabel: 'Check sister sizes & depth',
        guideHref: '/tools/sister-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'full-below-spacer',
        cutTag: 'Smooth Lift',
        styleTitle: 'Contour Spacer Full-Coverage',
        ergonomicWhy: 'Molds smoothly over fuller lower tissue while keeping a natural rounded silhouette under tees.',
        lookFor: ['Flexible spacer foam', 'Wide underband anchor', 'Tapered upper edge'],
        ctaLabel: 'Compare brand fit notes',
        guideHref: '/brands/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  splayed_east_west: {
    heading: 'Recommended Cuts for East-West & Wide-Set Spacing',
    subhead: 'Use internal side-support panels and lower center gores to guide tissue gently toward the midline without pinching.',
    cards: [
      {
        id: 'splayed-side-support',
        cutTag: 'Side & Back Wing',
        styleTitle: 'Wacoal Back Appeal Full-Coverage Side-Smoothing Bra (855303)',
        ergonomicWhy: 'Tall micro-thin smoothing side wings and hidden inner support slings guide lateral tissue forward and eliminate side-bra spill under the arm.',
        lookFor: ['Tall smooth side & back wing', 'Dedicated interior sling', 'Wide comfortable outer wire'],
        ctaLabel: 'View Wacoal Back Appeal on Amazon',
        guideHref: '/guide/best-side-support-bras-underarm-bulge/',
        affiliateUrl: 'https://link.amazon/B06NuZXBJ'
      },
      {
        id: 'splayed-low-gore-plunge',
        cutTag: 'Centering',
        styleTitle: 'Low-Gore Centering Plunge',
        ergonomicWhy: 'Low center bridge avoids pressing into a wider sternum while angled cups draw tissue inward.',
        lookFor: ['Low tacking center gore', 'Slightly angled outer wing', 'Flexible side boning'],
        ctaLabel: 'Explore lateral biomechanics',
        guideHref: '/guide/best-bras-for-east-west-wide-set-breasts/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'splayed-tshirt-centering',
        cutTag: 'Smooth Contour',
        styleTitle: 'Side-Smoothing T-Shirt Bra',
        ergonomicWhy: 'Taller wing panels and sculpted outer cup walls create a centered profile under fitted tops.',
        lookFor: ['High smoothing back wing', 'Center-pull strap placement', 'Breathable spacer cup'],
        ctaLabel: 'Compare brand wire widths',
        guideHref: '/guide/diagnostic-bra-reference/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  sports_high_impact: {
    heading: 'Ergonomic Sports Bra Architectures for Your Impact Profile',
    subhead: 'Matched to vertical displacement control, knitted fabric tension, and band-anchor stability.',
    cards: [
      {
        id: 'sports-encapsulation-wired',
        cutTag: 'Encapsulation',
        styleTitle: 'Panache Power 5021 High-Impact Underwire Sports Bra',
        ergonomicWhy: 'Individually frames each breast with silicone-cushioned wires and low-stretch cradle fabric to limit multi-axis bounce during running.',
        lookFor: ['Padded underwire channel', 'Convertible J-hook back', '3-row cushioned hook-and-eye'],
        ctaLabel: 'View Panache Power 5021 on Amazon',
        guideHref: '/guide/best-high-impact-sports-bras-d-plus/',
        affiliateUrl: 'https://link.amazon/B06CnajCJ'
      },
      {
        id: 'sports-hybrid-comp-encap',
        cutTag: 'Hybrid',
        styleTitle: 'Compression + Encapsulation Hybrid',
        ergonomicWhy: 'Molded interior cups stabilize shape while a firm outer knitted shell dampens high-frequency motion.',
        lookFor: ['Firm low-elongation underband', 'Wide padded non-slip straps', 'Breathable mesh back panel'],
        ctaLabel: 'Compare band & cup sizing',
        guideHref: '/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'sports-zip-front',
        cutTag: 'Easy On/Off',
        styleTitle: 'Front-Zip Adjustable High-Support Bra',
        ergonomicWhy: 'Locking front zipper with interior hook lets you wear a truly snug performance band without struggling overhead.',
        lookFor: ['Auto-lock zipper with fabric guard', 'Velcro or multi-hook strap adjust', 'Flatlock chafe-free seams'],
        ctaLabel: 'Check band fit checklist',
        guideHref: '/tools/bra-fit-checker/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  pump_flange_fit: {
    heading: 'Ergonomic Pumping Fit Accessories for Your Flange Size',
    subhead: 'A true 2–4 mm clearance around the nipple base reduces tunnel friction and improves pumping comfort.',
    cards: [
      {
        id: 'pump-silicone-inserts',
        cutTag: '13–21 mm Fit',
        styleTitle: 'Food-Grade Silicone Flange Insert Set',
        ergonomicWhy: 'Steps down standard 24 mm or 28 mm shields cleanly to 13–21 mm without buying brand-new shells.',
        lookFor: ['BPA-free soft medical-grade silicone', 'Exact mm diameter markings', 'Compatible with 24 mm tunnel'],
        ctaLabel: 'Check maternity bra sizing',
        guideHref: '/guide/best-silicone-flange-inserts-pumping-bras/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'pump-sized-shields',
        cutTag: 'Adjustable Fit',
        styleTitle: 'Simple Wishes Hands-Free Adjustable Pumping Bra',
        ergonomicWhy: '10-inch hook-and-loop back panel adjusts cleanly across postpartum ribcage changes while locking 13–36 mm flanges upright.',
        lookFor: ['10-inch adjustable back panel', '4-layer secure flange hold', 'Removable straps + zip center'],
        ctaLabel: 'View Simple Wishes on Amazon',
        guideHref: '/guide/best-silicone-flange-inserts-pumping-bras/',
        affiliateUrl: 'https://link.amazon/B0bll0rlV'
      },
      {
        id: 'pump-hands-free-bra',
        cutTag: 'Hands-Free',
        styleTitle: 'Kindred Bravely Sublime Hands-Free Pumping & Nursing Bra',
        ergonomicWhy: 'Dual-layer EasyClip flange slits keep shields perpendicular to the breast so tunnels do not tilt or leak during wireless pumping.',
        lookFor: ['No-dig wide wireless band', 'Layered overlap flange opening', '4-hook extender included'],
        ctaLabel: 'View Kindred Bravely on Amazon',
        guideHref: '/guide/best-silicone-flange-inserts-pumping-bras/',
        affiliateUrl: 'https://link.amazon/B0b1UzTTe'
      }
    ]
  },
  asymmetrical_fit: {
    heading: 'Ergonomic Bras & Silicone Balancers for Uneven Breasts',
    subhead: 'Always fit the cup to your fuller side, then balance the smaller side cleanly without wire pinching.',
    cards: [
      {
        id: 'asym-concave-silicone',
        cutTag: '1–2+ Cup Gap',
        styleTitle: 'Concave Silicone Breast Balancer',
        ergonomicWhy: 'Medical-grade skin-warming silicone mimics natural drape and anchors under the smaller breast without shifting.',
        lookFor: ['Concave curved back', 'Matched to your cc delta', 'Washable hypoallergenic silicone'],
        ctaLabel: 'Compare asymmetry fit strategies',
        guideHref: '/tools/asymmetrical-breast-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'asym-stretch-lace',
        cutTag: '0.5–1 Cup Gap',
        styleTitle: 'Stretch-Lace Balconette or Spacer Bra',
        ergonomicWhy: 'Multi-directional stretch lace and 3D spacer knit hug both sides smoothly without rigid upper-cup gaping.',
        lookFor: ['Elasticated stretch-lace top', 'Flexible 3D spacer cup', 'Fully adjustable straps'],
        ctaLabel: 'Explore stretch-lace cuts',
        guideHref: '/guide/bra-fit-by-shape/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'asym-removable-cookie',
        cutTag: 'Built-In Pocket',
        styleTitle: 'Removable-Pad Plunge or Pocketed Bra',
        ergonomicWhy: 'Keep the lightweight foam pad inside the smaller cup and remove it from the larger side for instant balance.',
        lookFor: ['Interior cotton-lined pockets', 'Removable graduated cookie pad', 'Smooth low-profile neckline'],
        ctaLabel: 'Compare brand sizing charts',
        guideHref: '/brands/thirdlove-bra-size-chart/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  strapless_heavy: {
    heading: 'Engineered Strapless Bras for Heavy Busts (DD–J)',
    subhead: 'With zero shoulder straps, prioritize 4-to-5-hook bands, vertical side boning, and dual silicone grip strips.',
    cards: [
      {
        id: 'strapless-wacoal-red-carpet',
        cutTag: 'Up to US I',
        styleTitle: 'Wacoal Red Carpet Convertible Strapless Bra (854119)',
        ergonomicWhy: 'Wide cushioned band with top-and-bottom silicone grip strips anchors smoothly under fitted formalwear up to US I cup.',
        lookFor: ['Dual medical-grade silicone strips', '4-hook firm power-mesh band', 'Removable convertible straps'],
        ctaLabel: 'View Wacoal Red Carpet on Amazon',
        guideHref: '/brands/wacoal-bra-size-chart/',
        affiliateUrl: 'https://link.amazon/B0d0C5t12'
      },
      {
        id: 'strapless-longline-bustier',
        cutTag: 'Longline',
        styleTitle: 'Boned Longline Strapless Bustier',
        ergonomicWhy: 'Extended torso band spreads downward cantilever torque across the ribcage and stops rolling.',
        lookFor: ['Vertical side & back boning', '3-part seamed cup cradle', '5+ hook torso closure'],
        ctaLabel: 'Read heavy-bust engineering',
        guideHref: '/guide/best-bras-for-heavy-breasts/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'strapless-elomi-uk',
        cutTag: 'UK DD–HH',
        styleTitle: '3-Part Foam-Lined UK Full-Bust Strapless',
        ergonomicWhy: 'Deep UK-graded wires and power-net wings deliver clean separation without flattening projected busts.',
        lookFor: ['Native UK cup grading', 'Tall side-support wing', 'Firm tacking center gore'],
        ctaLabel: 'Convert UK to US sizes',
        guideHref: '/brands/elomi-bra-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  backless_tape: {
    heading: 'Sweat-Resistant Breast Lift Tape, Covers & Low-Back Converters',
    subhead: 'Match cotton-spandex roll width to your cup volume and always pair with non-adhesive silicone covers.',
    cards: [
      {
        id: 'tape-wide-cotton-roll',
        cutTag: '3"–4" Wide Roll',
        styleTitle: 'Wide Breathable Cotton-Spandex Breast Lift Tape',
        ergonomicWhy: 'Wider 7.5–10 cm strips spread shear tension across a larger skin zone so DD–I+ busts lift cleanly without creasing.',
        lookFor: ['95% cotton / 5% spandex', 'Hypoallergenic acrylic adhesive', '5 m roll (2–5 outfits)'],
        ctaLabel: 'Compare strapless alternatives',
        guideHref: '/guide/best-strapless-bras-for-heavy-breasts/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'tape-silicone-covers',
        cutTag: 'Skin Barrier',
        styleTitle: 'Tapered-Edge Silicone Nipple Covers',
        ergonomicWhy: 'Creates a smooth, non-adhesive protective barrier under body tape so removal stays gentle after 8+ hours.',
        lookFor: ['8–10 cm diameter for DD+', 'Ultra-thin tapered edges', 'Reusable matte finish'],
        ctaLabel: 'Check strapless sizing',
        guideHref: '/tools/strapless-bra-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'tape-low-back-converter',
        cutTag: 'Mid-Back Cut',
        styleTitle: 'Low-Back Bra Strap Converter',
        ergonomicWhy: 'Lowers your favorite structured bra band by 2–4 inches around the waist when your gown stops at mid-ribcage.',
        lookFor: ['3-hook reinforced clip', 'Soft satin-backed elastic', 'Works with your fitted band'],
        ctaLabel: 'Verify baseline band size',
        guideHref: '/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  weight_loss_refit: {
    heading: 'Smart Transitional Bras & Extenders During Weight Loss',
    subhead: 'Protect your budget while your ribcage shrinks first—prioritize stretch-lace tops, spacer knit, and band extenders.',
    cards: [
      {
        id: 'wl-stretch-lace-balconette',
        cutTag: 'Adaptive Cup',
        styleTitle: 'Unlined Stretch-Lace Balconette Bra',
        ergonomicWhy: 'Multi-directional stretch lace adapts smoothly to softer upper-pole fullness without rigid foam gaping.',
        lookFor: ['Elasticated stretch-lace upper cup', '3-part seamed lower lift', 'Buy on loosest hook'],
        ctaLabel: 'Check breast shape fit',
        guideHref: '/tools/breast-shape-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'wl-spacer-tshirt-bra',
        cutTag: 'Smooth Knit',
        styleTitle: 'Breathable 3D Spacer-Foam T-Shirt Bra',
        ergonomicWhy: 'Flexible 3D knitted spacer cups conform to changing volume better than stiff molded foam domes.',
        lookFor: ['Lightweight 3D spacer fabric', 'Flexible side-support sling', 'Smooth invisible neckline'],
        ctaLabel: 'Compare brand sizing',
        guideHref: '/brands/wacoal-bra-size-chart/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'wl-wireless-extender-kit',
        cutTag: 'Interim Budget',
        styleTitle: 'Adjustable Wireless Bralette + 3-Hook Extender',
        ergonomicWhy: 'Bridges a 1–2 band transition cleanly while you wait for weight to stabilize for 2–3 months.',
        lookFor: ['Multi-row hook closure', 'Wide non-rolling ribcage band', 'Soft cotton-lined extenders'],
        ctaLabel: 'Find your wireless size',
        guideHref: '/tools/bralette-wireless-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  shapewear_bodysuit: {
    heading: 'Sculpting Shapewear Bodysuits for Fuller Busts & Long Torsos',
    subhead: 'Pair targeted 360° waist smoothing with open-bust or non-compressive chest panels so shoulders never strain.',
    cards: [
      {
        id: 'body-open-bust-sculpt',
        cutTag: 'DD–J Friendly',
        styleTitle: 'Open-Bust (WYOB) Sculpting Bodysuit',
        ergonomicWhy: 'U-shaped underbust neckline anchors cleanly below your own bra so waist smoothing never flattens cup depth.',
        lookFor: ['Wear-your-own-bra U-cut', 'Adjustable shoulder straps', 'Cotton-lined hook gusset'],
        ctaLabel: 'Check strapless bra options',
        guideHref: '/guide/best-strapless-bras-for-heavy-breasts/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'body-dual-density-seamless',
        cutTag: 'Everyday Smooth',
        styleTitle: 'Dual-Density Seamless Sculpting Bodysuit',
        ergonomicWhy: 'Targeted firm knit at the waist transitions into lighter stretch fabric across the bust for natural lift.',
        lookFor: ['Non-compressive bust zone', 'Breathable micro-nylon knit', 'Size up for long torsos'],
        ctaLabel: 'Compare SKIMS fit guide',
        guideHref: '/brands/skims-bra-size-guide/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'body-boned-midriff',
        cutTag: 'Zero Roll-Down',
        styleTitle: 'Flexible-Boned Sculpting Midriff Bodysuit',
        ergonomicWhy: 'Hidden flexible side boning stops waistband rolling during sitting and bending without pinching ribs.',
        lookFor: ['Flexible side stays', 'Silicone hem grip', 'Wide comfort shoulder straps'],
        ctaLabel: 'Verify baseline bra size',
        guideHref: '/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  minimizer_support: {
    heading: 'Engineered Minimizer Bras for Tailored Shirts & Blazers',
    subhead: 'Order your true measured band and cup—wider-base woven cups reduce forward projection cleanly.',
    cards: [
      {
        id: 'min-wacoal-visual-effects',
        cutTag: 'Up to US I',
        styleTitle: 'Wacoal Visual Effects Minimizer Bra (857210)',
        ergonomicWhy: 'Low-stretch sheer woven mesh redistributes bust volume laterally to trim ~1 inch of forward apex depth under tailored shirts.',
        lookFor: ['Non-stretch woven sheer cup', 'Wide comfort leotard back', 'Flat seam-free outer finish'],
        ctaLabel: 'View Wacoal Visual Effects on Amazon',
        guideHref: '/brands/wacoal-bra-size-chart/',
        affiliateUrl: 'https://link.amazon/B0ep0sxFK'
      },
      {
        id: 'min-chantelle-c-magnifique',
        cutTag: 'French Atelier',
        styleTitle: 'Seamless Molded Minimizer Bra',
        ergonomicWhy: 'Unlined single-ply stretch-controlled fabric smooths under silk blouses and tailored jackets.',
        lookFor: ['Unlined molded simplex cup', 'Cushioned center gore', 'Wide-sweep side wire'],
        ctaLabel: 'Check Chantelle conversion',
        guideHref: '/brands/chantelle-french-to-us-size/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'min-wireless-sling',
        cutTag: 'Wire-Free',
        styleTitle: 'Glamorise Full-Figure Wirefree Minimizer Bra (#1003)',
        ergonomicWhy: 'Wide cushioned wonder-wire-free band and contoured cups reduce forward projection cleanly with zero underwire pressure on sensitive ribs.',
        lookFor: ['Wide 3–4 hook cushioned band', 'Padded stress-relief straps', 'Wire-free minimizing cup geometry'],
        ctaLabel: 'View Glamorise #1003 on Amazon',
        guideHref: '/guide/best-bras-for-heavy-breasts/',
        affiliateUrl: 'https://link.amazon/B09zDWPGq'
      }
    ]
  },
  flared_ribs_comfort: {
    heading: 'Zero-Dig Bras & Extenders for Flared Ribs & Wide Ribcages',
    subhead: 'Eliminate lower-rib pinching with bandless underwires, low plunge gores, and plush-backed wireless cradles.',
    cards: [
      {
        id: 'ribs-wireless-molded',
        cutTag: 'Zero Wire Dig',
        styleTitle: 'Glamorise Wirefree Full-Figure Support Bra (#1003)',
        ergonomicWhy: 'Cushioned wire-free underband flexes comfortably across outward lower-rib curvature without stiff metal tipping into flared ribs.',
        lookFor: ['Zero-wire soft lower edge', 'Wide multi-hook stay-flat back', 'Contoured full-figure support'],
        ctaLabel: 'View Glamorise #1003 on Amazon',
        guideHref: '/guide/comfortable-wireless-bras/',
        affiliateUrl: 'https://link.amazon/B09zDWPGq'
      },
      {
        id: 'ribs-low-gore-plunge',
        cutTag: 'Low Gore',
        styleTitle: 'Bandless Low-Gore Plunge Underwire Bra',
        ergonomicWhy: 'Zero stiff fabric cradle below the wire plus a short center gore relieves sternum and lower-rib pressure.',
        lookFor: ['Bandless bottom wire channel', 'Center gore under 1.5 inches', 'Flexible wider-sweep wire'],
        ctaLabel: 'Check sister band sizing',
        guideHref: '/tools/sister-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'ribs-soft-extender',
        cutTag: 'Instant Ease',
        styleTitle: 'Cotton-Backed 1-Inch Band Extender Set',
        ergonomicWhy: 'Adds 0.5 to 1 inch of breathing ease to your true band without forcing you up two band sizes.',
        lookFor: ['Brushed cotton interior backing', '2-hook & 3-hook spacing', 'Non-elastic firm anchor'],
        ctaLabel: 'Verify baseline band size',
        guideHref: '/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  pilates_yoga_bra: {
    heading: 'Anti-Roll Pilates & Yoga Studio Sports Bras',
    subhead: 'Flat spine-friendly backs and breathable rib bands built for Reformer work, mat curls, and inversions.',
    cards: [
      {
        id: 'pilates-flat-band-studio',
        cutTag: 'Anti-Roll 1.5"',
        styleTitle: 'Flat-Back Cup-Graded Studio Sports Bra',
        ergonomicWhy: '1.5-inch flat ribbed band stays anchored during forward mat curls without rolling up into the underbust.',
        lookFor: ['Zero metal back hooks', 'Cup-graded C/D–DD+ sizing', 'Soft 4-way stretch nylon'],
        ctaLabel: 'Check Lululemon sizing',
        guideHref: '/brands/lululemon-sports-bra-size-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'pilates-high-neck-yoga',
        cutTag: 'Inversion Safe',
        styleTitle: 'High-Neck Moisture-Wicking Yoga Bra',
        ergonomicWhy: 'Higher bonded neckline and wide armholes keep D+ busts secure through downward dog and bridge poses.',
        lookFor: ['High scoop neckline', 'Sweat-wicking brushed knit', 'Flat-lock chafe-free seams'],
        ctaLabel: 'Compare high-impact bras',
        guideHref: '/tools/sports-bra-impact-calculator/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'pilates-front-zip-full',
        cutTag: 'G–I+ Studio',
        styleTitle: 'Flat-Back Front-Zip Encapsulated Studio Bra',
        ergonomicWhy: 'Smooth racerback lies completely flat on Reformer carriages while front zip makes removal effortless.',
        lookFor: ['Covered interior zip guard', 'Wide cushioned rib band', 'Breathable molded cup sling'],
        ctaLabel: 'Explore D+ sports bras',
        guideHref: '/guide/best-high-impact-sports-bras-d-plus/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  },
  luxury_atelier_anchoring: {
    heading: '3-Tier Price-Anchoring Lingerie Picks (Core → Atelier → Couture)',
    subhead: 'Combine a proven everyday workhorse with French/Belgian structural engineering and a signature silk couture investment.',
    cards: [
      {
        id: 'lux-tier1-wacoal-core',
        cutTag: 'Tier 1 · Core ($55–$75)',
        styleTitle: 'Wacoal Awareness Full-Figure Underwire Bra (85567)',
        ergonomicWhy: 'High-rotation everyday anchor with hidden interior side-support slings and cushioned center-pull straps for daily wear.',
        lookFor: ['Proven everyday full-figure lift', 'Wide US 32–46 / C–I range', 'Durable two-ply stretch cup'],
        ctaLabel: 'View Wacoal Awareness on Amazon',
        guideHref: '/guide/best-bras-for-heavy-breasts/',
        affiliateUrl: 'https://link.amazon/B07BFYQQw'
      },
      {
        id: 'lux-tier2-empreinte-primadonna',
        cutTag: 'Tier 2 · Atelier ($150–$220)',
        styleTitle: 'Empreinte Melody / PrimaDonna Deauville',
        ergonomicWhy: 'French & Belgian full-bust architectural engineering using low-elongation embroidery and narrow precision wires for weightless lift.',
        lookFor: ['Native FR / EU full-bust grading', 'Zero shoulder-strap digging', 'Skimlinks / Journelle / Rigby & Peller'],
        ctaLabel: 'Check French-to-US sizing',
        guideHref: '/tools/french-to-us-bra-size-chart/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      },
      {
        id: 'lux-tier3-eres-studiopia',
        cutTag: 'Tier 3 · Couture ($250–$480+)',
        styleTitle: 'Eres Peau Douce / Studio Pia Peace Silk',
        ergonomicWhy: 'Featherlight French minimalist drape (Eres) or multi-point adjustable cruelty-free silk strapping (Studio Pia) for couture fit.',
        lookFor: ['Bespoke silk & Chantilly lace', 'Multi-point adjustable strapping', 'Net-a-Porter / Saks / Skimlinks'],
        ctaLabel: 'Explore couture fit matrix',
        guideHref: '/guide/luxury-ergonomic-lingerie-brands/',
        affiliateUrl: 'TODO_FILL_REAL_URL'
      }
    ]
  }
};

function sanitizeForBuild() {
  const safeBuckets = {};
  for (const [key, bucket] of Object.entries(BUCKETS)) {
    safeBuckets[key] = {
      heading: bucket.heading,
      subhead: bucket.subhead,
      cards: bucket.cards.map(card => {
        const rawUrl = typeof card.affiliateUrl === 'string' ? card.affiliateUrl.trim() : '';
        const isLiveUrl =
          AFFILIATE_ENABLED === true &&
          /^https:\/\/[^/\s]+\.[^/\s]+/i.test(rawUrl) &&
          !/TODO/i.test(rawUrl);
        return {
          id: card.id,
          cutTag: card.cutTag,
          styleTitle: card.styleTitle,
          ergonomicWhy: card.ergonomicWhy,
          lookFor: card.lookFor,
          ctaLabel: card.ctaLabel,
          guideHref: card.guideHref,
          href: isLiveUrl ? rawUrl : null,
          isSponsored: isLiveUrl
        };
      })
    };
  }
  return {
    enabled: AFFILIATE_ENABLED === true,
    disclosure: FTC_DISCLOSURE,
    buckets: safeBuckets
  };
}

module.exports = {
  AFFILIATE_ENABLED,
  FTC_DISCLOSURE,
  BUCKETS,
  sanitizeForBuild
};
