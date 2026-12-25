/* Interactive Holiday Outfit & Gift Matcher for /christmas-bra-recommendations/
 * Pure client-side, zero uploads, URL-hash shareable.
 */
(() => {
  'use strict';
  const root = document.querySelector('[data-holiday-matcher]');
  if (!root) return;

  const RECS = {
    party: {
      underwire: {
        eyebrow: 'Evening Velvet & Bias-Cut Silk · Structured Support',
        title: 'Low-Plunge Contoured or Flat-Lace Balconette',
        desc: 'Under fluid satin, velvet, or fine-gauge holiday knits, heavy embroidered lace creates visible ridges. Choose a smooth seamless plunge or flat French floral lace with a narrow center gore that disappears cleanly beneath V-necks and wrap bodices.',
        houses: [
          { name: 'Natori Feathers Plunge →', href: '/brands/natori-bra-size-chart/' },
          { name: 'Chantelle Norah (FR) →', href: '/brands/chantelle-french-to-us-size/' },
          { name: 'Wacoal La Femme →', href: '/brands/wacoal-bra-size-chart/' }
        ],
        tip: 'Fitting-room check: slip a thin knit or silk blouse over the bra before removing tags—Natori bands run snug out of the box, while Chantelle uses French band numbering (EU + 15).',
        ctaLabel: 'Confirm Band & Cup First',
        ctaHref: '/bra-size-calculator/'
      },
      wireless: {
        eyebrow: 'Evening Dress · Wire-Free Smoothness',
        title: 'Molded Seamless Plunge or Bonded Wireless Bra',
        desc: 'For long Christmas dinners where rigid wires become fatiguing by dessert, a laser-cut bonded wireless bra holds a clean, rounded line under velvet and jersey without side-seam show-through.',
        houses: [
          { name: 'SKIMS Fits Everybody →', href: '/brands/skims-bra-size-guide/' },
          { name: 'Chantelle SoftStretch →', href: '/brands/chantelle-french-to-us-size/' },
          { name: 'Aerie Smoothez Wireless →', href: '/brands/aerie-bra-size-calculator/' }
        ],
        tip: 'Commercial sizing note: S–XL wireless silhouettes work best for A–D cups; for fuller busts, pick band-and-cup wireless sizing so the underband anchors firmly.',
        ctaLabel: 'Check Wireless & Bralette Size',
        ctaHref: '/tools/bralette-wireless-size-calculator/'
      },
      fullbust: {
        eyebrow: 'Evening Dress · Full-Bust DD–H+ Engineering',
        title: 'Three-Part Seamed Plunge with Stretch-Lace Top',
        desc: 'Molded foam cups often gap at the top and collapse at the base on projected DD+ chests. A seamed plunge with an elastic-lace upper panel lifts cleanly, keeps the center gore low for evening necklines, and stays flat under structured velvet.',
        houses: [
          { name: 'Elomi Matilda Plunge (UK) →', href: '/brands/elomi-bra-size-calculator/' },
          { name: 'Panache Ana Plunge (UK) →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Freya Fancies Plunge (UK) →', href: '/brands/freya-uk-to-us-size/' }
        ],
        tip: 'Order by your native UK cup letter (FF, G, GG)—do not rely on US retailer conversion labels, which frequently mis-map sizes above DD.',
        ctaLabel: 'Run 6-Measurement Precision Check',
        ctaHref: '/a-bra-that-fits-calculator/'
      },
      unsure: {
        eyebrow: 'Holiday Party Styling · Safe Starting Point',
        title: 'Stretch-Top Demis & Two-Size Try-On Strategy',
        desc: 'If you are ordering online for a holiday event and have not measured since last winter, stretch-lace upper cups forgive half-cup fluctuations far better than rigid molded foam.',
        houses: [
          { name: 'ThirdLove Half-Cup Options →', href: '/brands/thirdlove-bra-size-chart/' },
          { name: 'Chantelle Norah (FR) →', href: '/brands/chantelle-french-to-us-size/' }
        ],
        tip: 'Order your calculated size plus one sister size in the same colorway so you only make one return trip after the party.',
        ctaLabel: 'Compare Your Sister Sizes',
        ctaHref: '/tools/sister-size-calculator/'
      }
    },
    strapless: {
      underwire: {
        eyebrow: 'Off-the-Shoulder, Sweetheart & Square Necklines',
        title: 'Structured Longline or Wide-Wing Strapless Bra',
        desc: 'A strapless bra earns 100% of its stay-up power from band tension and side boning—never from tight silicone strips alone. Look for a 3-hook back closure, light side stays, and a smooth micro-jersey outer shell.',
        houses: [
          { name: 'Wacoal Red Carpet Strapless →', href: '/brands/wacoal-bra-size-chart/' },
          { name: 'Natori Minimal Strapless →', href: '/brands/natori-bra-size-chart/' }
        ],
        tip: 'Critical rule: fasten a new strapless bra on the loosest hooks and test raising both arms for 15 seconds. If it slides even half an inch, go down one band and up one cup.',
        ctaLabel: 'Open Strapless Size Calculator',
        ctaHref: '/tools/strapless-bra-size-calculator/'
      },
      wireless: {
        eyebrow: 'Strapless Holiday Tops · Minimal Compression',
        title: 'Silicone-Grip Bandeau or Convertible Multi-Way',
        desc: 'Wire-free bandeaus work cleanly for lighter A–C silhouettes under structured corsets or knit off-shoulder sweaters, while a convertible halter/criss-cross strap adds discreet security if your neckline allows it.',
        houses: [
          { name: 'SKIMS Seamless Bandeau →', href: '/brands/skims-bra-size-guide/' },
          { name: 'Aerie Multi-Way Wireless →', href: '/brands/aerie-bra-size-calculator/' }
        ],
        tip: 'Avoid body lotion or shimmer oil directly along your ribcage before putting on a silicone-lined band—oils cut grip friction immediately.',
        ctaLabel: 'Check Strapless Fit Rules',
        ctaHref: '/tools/strapless-bra-size-calculator/'
      },
      fullbust: {
        eyebrow: 'Strapless Full-Bust DD–H+ Engineering',
        title: 'Four-Hook Molded or Seamed UK Strapless',
        desc: 'Above a DD cup, standard two-hook department-store strapless styles tilt forward away from the sternum. Dedicated full-bust UK engineering uses taller center gores, stiffer power-mesh wings, and deeper wire channels.',
        houses: [
          { name: 'Freya Deco Strapless (UK) →', href: '/brands/freya-uk-to-us-size/' },
          { name: 'Panache Evie / Alice (UK) →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Wacoal Red Carpet (up to US H) →', href: '/brands/wacoal-bra-size-chart/' }
        ],
        tip: 'Full-bust strapless bands are intentionally engineered firmer than everyday styles—always check your snug and tight underbust before sizing down.',
        ctaLabel: 'Open Strapless Size Calculator',
        ctaHref: '/tools/strapless-bra-size-calculator/'
      },
      unsure: {
        eyebrow: 'Strapless Buying · Avoiding Slip-Down',
        title: 'Measure Snug Underbust First — Never Guess From T-Shirt Bras',
        desc: 'Everyday T-shirt bras stretch 1–2 inches over a year of wear, which fools shoppers into buying strapless bands that are far too loose on day one.',
        houses: [
          { name: 'Wacoal Size Calculator →', href: '/brands/wacoal-bra-size-chart/' },
          { name: 'Cross-Brand Size Finder →', href: '/brands/#cross-brand-finder' }
        ],
        tip: 'Take two quick tape readings in 30 seconds before ordering—a snug level band prevents tug-adjustments all night.',
        ctaLabel: 'Open Strapless Size Calculator',
        ctaHref: '/tools/strapless-bra-size-calculator/'
      }
    },
    festive: {
      underwire: {
        eyebrow: 'Cranberry, Forest Emerald & Champagne Lace',
        title: 'Unlined French Balconette or Half-Cup Lace',
        desc: 'Seasonal jewel-tone lace looks its sharpest in unlined seamed cuts that follow your natural contour instead of adding bulky foam padding. Dark dye lots (crimson, forest green, noir) also weave slightly tighter than ivory.',
        houses: [
          { name: 'Chantelle Parisian Lace (FR) →', href: '/brands/chantelle-french-to-us-size/' },
          { name: 'Savage X Fenty Holiday Lace →', href: '/brands/savage-x-fenty-bra-size-calculator/' },
          { name: 'Victoria’s Secret Dream Angels →', href: '/brands/victorias-secret-bra-size-calculator/' }
        ],
        tip: 'Dark holiday dyes reduce elastic stretch by roughly half a hook—keeping a $3 non-stretch band extender on hand lets a crisp new lace bra break in comfortably.',
        ctaLabel: 'Translate Between 12 Brands',
        ctaHref: '/brands/#cross-brand-finder'
      },
      wireless: {
        eyebrow: 'Festive Lace Without Underwires',
        title: 'Longline Scalloped Lace Bralette',
        desc: 'A longline lace band extends 1.5–2 inches below the bustline, spreading tension softly across the ribcage while framing festive wine, evergreen, or champagne tones with zero wire pressure.',
        houses: [
          { name: 'Aerie Holiday Lace Bralettes →', href: '/brands/aerie-bra-size-calculator/' },
          { name: 'Savage X Fenty Lace Bralettes →', href: '/brands/savage-x-fenty-bra-size-calculator/' }
        ],
        tip: 'Look for cotton-lined inner slings or modal-backed lace edges if you have winter-dry skin—raw metallic lurex threads can itch after two hours.',
        ctaLabel: 'Find Your Bralette Size',
        ctaHref: '/tools/bralette-wireless-size-calculator/'
      },
      fullbust: {
        eyebrow: 'Festive Jewel-Tone Lace · DD–JJ Support',
        title: 'Side-Support Stretch-Lace Full Cup or Balconette',
        desc: 'You do not have to settle for plain beige in December. British full-bust houses release seasonal cranberry, pine, and gold-embroidered editions built on their proven three- and four-part supportive blocks.',
        houses: [
          { name: 'Panache Envy / Clara (UK) →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Elomi Morgan / Brianna (UK) →', href: '/brands/elomi-bra-size-calculator/' },
          { name: 'Freya Offbeat Side Support (UK) →', href: '/brands/freya-uk-to-us-size/' }
        ],
        tip: 'Check Cup Depth Ratio on your best-fitting everyday bra first so you know whether to pick shallow-to-average (Freya Offbeat) or deeper projection (Panache Envy).',
        ctaLabel: 'Measure Cup Depth Ratio',
        ctaHref: '/tools/cup-depth-ratio-calculator/'
      },
      unsure: {
        eyebrow: 'Festive Lingerie Edit · Forgiving Cuts',
        title: 'Stretch-Lace Upper Panels Beat Rigid Satin',
        desc: 'Non-stretch embroidered tulle demands an exact cup depth match, whereas stretch-lace upper panels adapt smoothly across subtle fullness and posture changes.',
        houses: [
          { name: 'Panache (UK to US) →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Chantelle (FR to US) →', href: '/brands/chantelle-french-to-us-size/' }
        ],
        tip: 'Start from your best-fitting bra already in your drawer using our Cross-Brand Finder before ordering a new fashion house.',
        ctaLabel: 'Open Cross-Brand Size Finder',
        ctaHref: '/brands/#cross-brand-finder'
      }
    },
    lounge: {
      underwire: {
        eyebrow: 'Winter Flights, Family Dinners & All-Day Wear',
        title: 'Spacer-Foam T-Shirt Bra with Soft-Brushed Wings',
        desc: 'If you prefer wire separation even on relaxed holiday days, choose breathable 3D spacer foam rather than dense molded polyurethane—it molds softly to body heat and packs flat in carry-on luggage.',
        houses: [
          { name: 'Chantelle Norah Chic (FR) →', href: '/brands/chantelle-french-to-us-size/' },
          { name: 'Wacoal Basic Beauty Spacer →', href: '/brands/wacoal-bra-size-chart/' },
          { name: 'ThirdLove 24/7 Classic →', href: '/brands/thirdlove-bra-size-chart/' }
        ],
        tip: 'Long flights cause mild fluid retention—pack a style that feels comfortable on the loosest hook with a finger’s breathing room.',
        ctaLabel: 'Explore Most Comfortable Bras',
        ctaHref: '/best-comfort-bras/'
      },
      wireless: {
        eyebrow: 'Christmas Morning, Fireplace & Winter Travel',
        title: 'Brushed Modal or Ribbed Seamless Wireless Bra',
        desc: 'The gold standard for cozy December days: tagless brushed-modal or buttery microfiber wireless silhouettes with wide, non-digging shoulder straps that sit smoothly beneath cashmere sweaters and pajamas.',
        houses: [
          { name: 'SKIMS Fits Everybody Wireless →', href: '/brands/skims-bra-size-guide/' },
          { name: 'Aerie Smoothez / Sunnie Wireless →', href: '/brands/aerie-bra-size-calculator/' },
          { name: 'Lululemon Like a Cloud →', href: '/brands/lululemon-sports-bra-size-calculator/' }
        ],
        tip: 'Look for removable pads only if you like washing them separately—stitched-in contoured foam stays neatly in place through holiday laundry.',
        ctaLabel: 'Browse Best Wireless Bras',
        ctaHref: '/best-wireless-bras/'
      },
      fullbust: {
        eyebrow: 'Full-Bust DD+ Holiday Comfort Without Wires',
        title: 'Band-and-Cup Sized Wireless Support or Lounge Crossover',
        desc: 'Skip generic S/M/L lounge tops, which force you to size up for cup volume and lose all band support. Choose dedicated bra-sized wireless engineering with reinforced side slings.',
        houses: [
          { name: 'Elomi Downtime Bralette (UK) →', href: '/brands/elomi-bra-size-calculator/' },
          { name: 'Panache Andorra Wireless (UK) →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Wacoal How Perfect Wireless →', href: '/brands/wacoal-bra-size-chart/' }
        ],
        tip: 'Check the underband width (at least 1.25 inches) so weight rests on your ribcage instead of pulling on your neck.',
        ctaLabel: 'Open Full-Bust Size Calculator',
        ctaHref: '/tools/plus-size-bra-calculator/'
      },
      unsure: {
        eyebrow: 'Cozy Holiday Wear · Easiest Fit',
        title: 'Flexible Ribbed or SoftStretch One-Size-Range Wireless',
        desc: 'When you want effortless comfort for winter travel or gifting without worrying about exact wire curvature, high-recovery stretch knits bridge two adjacent cup sizes seamlessly.',
        houses: [
          { name: 'SKIMS Fits Everybody →', href: '/brands/skims-bra-size-guide/' },
          { name: 'Aerie Wireless Guide →', href: '/brands/aerie-bra-size-calculator/' }
        ],
        tip: 'Use our Bralette & Wireless Calculator to convert inches or centimeters straight into XS–3XL brand letters.',
        ctaLabel: 'Calculate XS–3XL Wireless Size',
        ctaHref: '/tools/bralette-wireless-size-calculator/'
      }
    },
    fullbust: {
      underwire: {
        eyebrow: 'DD–H+ Winter Wardrobe Architecture',
        title: 'Four-Part Side-Support Balconette with Firm Power-Mesh Wings',
        desc: 'Heavy winter coats, wool knits, and long festive days magnify shoulder strain if a bra band is too loose. A four-part seamed cup with a side-support sling brings tissue forward neatly and anchors 80%+ of weight on the ribcage.',
        houses: [
          { name: 'Panache Envy (UK) →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Elomi Morgan (UK) →', href: '/brands/elomi-bra-size-calculator/' },
          { name: 'Freya Offbeat (UK) →', href: '/brands/freya-uk-to-us-size/' }
        ],
        tip: 'Always convert from your measured inch difference directly into UK sizing past DD (E, F, FF, G, GG) to avoid mismatched US DDD/G labels.',
        ctaLabel: 'Open 6-Measurement Calculator',
        ctaHref: '/a-bra-that-fits-calculator/'
      },
      wireless: {
        eyebrow: 'Full-Bust Wire-Free Holiday Comfort',
        title: 'Encapsulated Bra-Sized Wireless with Wide Leotard Back',
        desc: 'A U-shaped leotard back keeps straps centered on sloped shoulders while inner cotton-lined slings prevent skin-on-skin contact without underwires.',
        houses: [
          { name: 'Elomi Downtime (UK) →', href: '/brands/elomi-bra-size-calculator/' },
          { name: 'Wacoal Awareness / How Perfect →', href: '/brands/wacoal-bra-size-chart/' }
        ],
        tip: 'Expect a slightly softer, lower silhouette than an underwired balconette—ideal under cozy chunky sweaters and wrap cardigans.',
        ctaLabel: 'Read D+ Support Engineering',
        ctaHref: '/specials/why-d-cup-support/'
      },
      fullbust: {
        eyebrow: 'Precision DD–H+ Holiday Party & Everyday Pair',
        title: 'Pair One Seamed Lace Plunge + One Smooth Spacer Bra',
        desc: 'The smartest commercial holiday capsule for fuller busts is a two-bra duo: a festive stretch-lace plunge for holiday dinners plus a breathable spacer T-shirt bra for knitwear and travel.',
        houses: [
          { name: 'Panache (UK to US) →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Elomi (UK Full-Bust) →', href: '/brands/elomi-bra-size-calculator/' },
          { name: 'Wacoal (US/JP Firm Band) →', href: '/brands/wacoal-bra-size-chart/' }
        ],
        tip: 'Check your breast shape profile first—narrow-root projected chests prefer Panache, while wider roots love Elomi’s slightly broader wire sweep.',
        ctaLabel: 'Take the Breast Shape Assessment',
        ctaHref: '/tools/breast-shape-calculator/'
      },
      unsure: {
        eyebrow: 'Full-Bust Sizing Clarity',
        title: 'Use 6 Measurements Before Investing in Premium UK Lingerie',
        desc: 'Soft or projected tissue often reads 1–2 cups smaller standing than leaning. Measuring standing, leaning, and lying bust takes 90 seconds and prevents costly international exchanges.',
        houses: [
          { name: 'UK to US Cup Converter →', href: '/tools/uk-to-us-bra-size-converter/' },
          { name: 'Diagnostic Reference Bra Table →', href: '/guide/diagnostic-bra-reference/' }
        ],
        tip: 'Keep all garment tags attached until you wear the bra for 15 minutes seated and standing at home.',
        ctaLabel: 'Launch 6-Measurement Precision Mode',
        ctaHref: '/a-bra-that-fits-calculator/'
      }
    },
    gift: {
      underwire: {
        eyebrow: 'Gifting Structured Lingerie · Commercial Etiquette',
        title: 'Match Her Exact Favorite Brand & Style Block — Never Guess Cold',
        desc: 'Structured underwire fit depends on wire width and cup depth, not just a tag number. If you want to gift an underwired piece, check the tag of a newer bra she reaches for often, note the exact brand, and translate it carefully if switching houses.',
        houses: [
          { name: 'Cross-Brand Size Finder →', href: '/brands/#cross-brand-finder' },
          { name: 'Chantelle (FR to US) →', href: '/brands/chantelle-french-to-us-size/' },
          { name: 'Victoria’s Secret Size Check →', href: '/brands/victorias-secret-bra-size-calculator/' }
        ],
        tip: 'Always include a gift receipt with extended January exchange dates (most major retailers extend holiday returns through mid-January) and mention warmly that swapping for a sister size is expected.',
        ctaLabel: 'Translate Her Current Brand Tag',
        ctaHref: '/brands/#cross-brand-finder'
      },
      wireless: {
        eyebrow: 'Highest-Success Christmas Lingerie Gift',
        title: 'Luxury Wireless Bralette Set or Silk Lounge Silhouette (XS–3XL)',
        desc: 'Statistically the easiest, most appreciated holiday gift: soft stretch-lace bralettes, brushed-modal lounge sets, or silk-trimmed wireless pieces forgive half-cup differences while still feeling genuinely elevated.',
        houses: [
          { name: 'SKIMS Holiday Lounge →', href: '/brands/skims-bra-size-guide/' },
          { name: 'Aerie Soft Bralettes →', href: '/brands/aerie-bra-size-calculator/' },
          { name: 'Lululemon Lounge Support →', href: '/brands/lululemon-sports-bra-size-calculator/' }
        ],
        tip: 'Pair the box with a handwritten note and a gift receipt—thoughtful sizing flexibility feels far more luxurious than a rigid final-sale set.',
        ctaLabel: 'Convert Band/Cup to XS–3XL',
        ctaHref: '/tools/bralette-wireless-size-calculator/'
      },
      fullbust: {
        eyebrow: 'Gifting Full-Bust Lingerie Thoughtfully',
        title: 'Boutique Gift Card + Luxury Silk Robe or Matching Briefs',
        desc: 'For DD+ and H+ wearers, fit is intensely personal—a single brand’s wire shape can make or break comfort. Gifting a luxury silk robe, cashmere loungewear, or a gift card to her favorite specialty boutique (like Panache, Elomi, or Chantelle stockists) shows real care without fit stress.',
        houses: [
          { name: 'Panache UK Sizing Guide →', href: '/brands/panache-uk-to-us-size/' },
          { name: 'Elomi UK Sizing Guide →', href: '/brands/elomi-bra-size-calculator/' }
        ],
        tip: 'Avoid final-sale clearance boxes—full-bust wearers rely on trying two adjacent cup sizes at home.',
        ctaLabel: 'See 15 Classic Reference Bras',
        ctaHref: '/guide/diagnostic-bra-reference/'
      },
      unsure: {
        eyebrow: 'Zero-Guesswork Holiday Gifting',
        title: 'Luxury Gift Card + Private Fitting Note (Zero Awkward Returns)',
        desc: 'If you do not know her current size—or if her body has changed recently (pregnancy, fitness, or weight shifts)—never guess from dress size. Dress size S/M/L does not predict band-and-cup ratio.',
        houses: [
          { name: 'Why Dress Size ≠ Bra Size →', href: '/bra-buying-guide/' },
          { name: 'Explore 12 Verified Brands →', href: '/brands/' }
        ],
        tip: 'Present a beautifully boxed silk accessory or boutique gift card alongside a warm card—zero return hassle, 100% appreciation.',
        ctaLabel: 'Read the Full Bra Buying Guide',
        ctaHref: '/bra-buying-guide/'
      }
    }
  };

  let occasion = 'party';
  let support = 'underwire';

  const occBtns = Array.from(root.querySelectorAll('[data-xmas-occ]'));
  const supBtns = Array.from(root.querySelectorAll('[data-xmas-sup]'));
  const out = root.querySelector('[data-xmas-output]');

  function restoreFromHash() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h.includes('=')) return;
    const p = new URLSearchParams(h);
    const o = p.get('occasion');
    const s = p.get('support');
    if (o && RECS[o]) occasion = o;
    if (s && RECS[occasion] && RECS[occasion][s]) support = s;
  }

  function render(syncHash) {
    occBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.xmasOcc === occasion)));
    supBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.xmasSup === support)));

    const rec = (RECS[occasion] && RECS[occasion][support]) || RECS.party.underwire;
    const shareUrl = `${location.origin}${location.pathname}#occasion=${encodeURIComponent(occasion)}&support=${encodeURIComponent(support)}`;
    if (syncHash && typeof history.replaceState === 'function') {
      try { history.replaceState(null, '', `#occasion=${encodeURIComponent(occasion)}&support=${encodeURIComponent(support)}`); } catch {}
    }

    out.replaceChildren();
    const box = document.createElement('div');
    box.className = 'xmas-match-result';

    const ey = document.createElement('p');
    ey.className = 'xmas-match-eyebrow';
    ey.textContent = rec.eyebrow;

    const h3 = document.createElement('h3');
    h3.className = 'xmas-match-title';
    h3.textContent = rec.title;

    const desc = document.createElement('p');
    desc.className = 'xmas-match-desc';
    desc.textContent = rec.desc;

    const houses = document.createElement('div');
    houses.className = 'xmas-match-houses';
    for (const h of rec.houses) {
      const a = document.createElement('a');
      a.className = 'xmas-house-chip';
      a.href = h.href;
      a.textContent = h.name;
      houses.appendChild(a);
    }

    const tip = document.createElement('p');
    tip.className = 'xmas-match-tip';
    tip.textContent = rec.tip;

    const actions = document.createElement('div');
    actions.className = 'xmas-match-actions';

    const cta = document.createElement('a');
    cta.className = 'xmas-cta-primary';
    cta.href = rec.ctaHref;
    cta.textContent = rec.ctaLabel + ' →';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'xmas-cta-secondary';
    copyBtn.textContent = 'Copy match link';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        copyBtn.textContent = 'Match link copied ✓';
        setTimeout(() => { copyBtn.textContent = 'Copy match link'; }, 2200);
      } catch {
        copyBtn.textContent = 'Link ready in address bar';
      }
    });

    actions.append(cta, copyBtn);
    box.append(ey, h3, desc, houses, tip, actions);
    out.appendChild(box);
  }

  occBtns.forEach(b => b.addEventListener('click', () => {
    occasion = b.dataset.xmasOcc;
    render(true);
  }));
  supBtns.forEach(b => b.addEventListener('click', () => {
    support = b.dataset.xmasSup;
    render(true);
  }));

  restoreFromHash();
  render(false);
})();
