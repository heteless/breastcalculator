(function () {
  'use strict';

  var STORAGE_KEY = 'bc_atelier_completed_v1';
  var completed = {};
  var userCalc = null;

  try {
    var saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) completed = JSON.parse(saved) || {};
  } catch (e) {}

  function saveCompleted() {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(completed)); } catch (e) {}
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ── Continuous Next-Test Discovery Catalog ───────────────────────────── */
  var TEST_CATALOG = [
    {
      id: 'size-calc',
      title: '6-Point Bra Size Calculator',
      tag: 'Core Fit · 45 sec',
      desc: 'US, UK, EU, FR & AU size plus sister-size spectrum.',
      href: '#home-calculator',
      img: '/assets/images/atelier-bra-calc.jpg',
      alt: 'Linen dressmaker tape resting on warm stone beside a brass clasp.'
    },
    {
      id: 'shape-quiz',
      title: 'Breast Shape & Personality Quiz',
      tag: 'Interactive · 30 sec',
      desc: 'Unlock your silhouette archetype, saveable mobile card & ideal neckline.',
      href: '#home-shape-quiz',
      img: '/assets/images/atelier-shape-cover.jpg',
      alt: 'Tailoring sketchbook illustrating neckline and cup geometry.'
    },
    {
      id: 'bra-matcher',
      title: 'Smart Bra Architecture Matcher',
      tag: 'Curated Cuts · Instant',
      desc: 'Match wire width, cradle support & real curated bras to your shape.',
      href: '#home-bra-matcher',
      img: '/assets/images/bra-styles-atelier.jpg',
      alt: 'Curated silk and lace brassiere constructions arranged on travertine.'
    },
    {
      id: 'visual-lab',
      title: '1:1 Visual Size & Weight Studio',
      tag: '3D Projection · Live',
      desc: 'Slide shallow-to-projected depth and compare cc volume & everyday carry weight.',
      href: '#home-visual-lab',
      img: '/assets/images/atelier-volume-studio.jpg',
      alt: 'Borosilicate beaker and frosted spheres illustrating bust volume geometry.'
    },
    {
      id: 'iq-challenge',
      title: 'Bra Size IQ Challenge',
      tag: '6-Question Quiz · Shareable',
      desc: 'Test 6 sizing myths & challenge your partner or friends with zero privacy shared.',
      href: '/tools/bra-size-iq-challenge/',
      img: '/assets/images/atelier-sister-sizes.jpg',
      alt: 'Graduated antique brass underwires arranged on warm linen.'
    },
    {
      id: 'weight-calc',
      title: 'Breast Weight & Carry Load',
      tag: 'lbs · kg · Meme Card',
      desc: 'Estimate single and pair weight with fun everyday equivalents.',
      href: '/tools/breast-weight-calculator/',
      img: '/assets/images/atelier-volume-weight.jpg',
      alt: 'Atelier brass balance scale beside a graduated glass cylinder.'
    },
    {
      id: 'full-visualizer',
      title: 'Full 1:1 Size Comparator & Poll',
      tag: 'Side-by-Side · Poll',
      desc: 'Compare any two US/UK sizes or launch an anonymous 2-size Fit Check Poll.',
      href: '/tools/bra-size-visualizer/',
      img: '/assets/images/atelier-bra-comparison.jpg',
      alt: 'Architectural comparison diagram of two sister bra silhouettes.'
    },
    {
      id: 'sports-impact',
      title: 'Sports Bra Impact Calculator',
      tag: 'Biomechanics · PLOS One',
      desc: 'Match encapsulation vs. compression support to running, yoga or HIIT.',
      href: '/tools/sports-bra-impact-calculator/',
      img: '/assets/images/atelier-sports-calc.jpg',
      alt: 'Structured athletic support fabric draped cleanly in studio light.'
    },
    {
      id: 'fit-checker',
      title: 'Bra Fit Symptom Checker',
      tag: 'Diagnostic · 1 min',
      desc: 'Troubleshoot gaping cups, riding bands, digging wires or strap slip.',
      href: '/tools/bra-fit-checker/',
      img: '/assets/images/cup-measure-flat.jpg',
      alt: 'Blush lace underwire cup with a soft tailor tape along the curve.'
    }
  ];

  function getRecommendedTests(excludeId, limit) {
    var list = [];
    var fallback = [];
    for (var i = 0; i < TEST_CATALOG.length; i++) {
      var item = TEST_CATALOG[i];
      if (item.id === excludeId) continue;
      if (!completed[item.id]) list.push(item);
      else fallback.push(item);
    }
    var merged = list.concat(fallback);
    return merged.slice(0, limit || 3);
  }

  function renderInlineNextStrip(container, excludeId, headingText) {
    if (!container) return;
    var recs = getRecommendedTests(excludeId, 3);
    var doneCount = Object.keys(completed).length;
    var html =
      '<div class="ha-next-head">' +
        '<div>' +
          '<span class="ha-next-kicker">Continue Your Atelier Journey' + (doneCount ? ' · ' + doneCount + ' Completed' : '') + '</span>' +
          '<h4 class="ha-next-title">' + esc(headingText || 'Recommended next tests for you') + '</h4>' +
        '</div>' +
        '<a class="ha-next-all" href="/tools/">All 35+ tools &rarr;</a>' +
      '</div>' +
      '<div class="ha-next-grid">';
    for (var i = 0; i < recs.length; i++) {
      var r = recs[i];
      var isDone = !!completed[r.id];
      html +=
        '<a class="ha-next-card" href="' + esc(r.href) + '" data-ha-jump="' + esc(r.id) + '">' +
          '<span class="ha-next-tag">' + (isDone ? 'Revisit · ' : 'Up next · ') + esc(r.tag) + '</span>' +
          '<strong>' + esc(r.title) + '</strong>' +
          '<span>' + esc(r.desc) + '</span>' +
          '<span class="ha-next-arrow" aria-hidden="true">Start test &rarr;</span>' +
        '</a>';
    }
    html += '</div>';
    container.innerHTML = html;
    container.hidden = false;
  }

  function renderMasterChain() {
    var grid = document.getElementById('haMasterChainGrid');
    var countEl = document.getElementById('haChainProgress');
    var fillEl = document.getElementById('haChainFill');
    if (!grid) return;

    var coreIds = ['size-calc', 'shape-quiz', 'bra-matcher', 'visual-lab', 'iq-challenge', 'weight-calc'];
    var doneCore = 0;
    for (var c = 0; c < coreIds.length; c++) {
      if (completed[coreIds[c]]) doneCore++;
    }
    if (countEl) {
      countEl.textContent = doneCore === 0
        ? 'Start anywhere — each test unlocks tailored next recommendations'
        : (doneCore + ' of ' + coreIds.length + ' featured atelier tests explored');
    }
    if (fillEl) {
      fillEl.style.width = Math.max(12, Math.round((doneCore / coreIds.length) * 100)) + '%';
    }

    var ordered = getRecommendedTests(null, 6);
    var html = '';
    for (var i = 0; i < ordered.length; i++) {
      var t = ordered[i];
      var isDone = !!completed[t.id];
      html +=
        '<a class="ha-chain-card' + (isDone ? ' is-done' : '') + '" href="' + esc(t.href) + '">' +
          '<div class="ha-chain-media">' +
            '<img src="' + esc(t.img) + '" width="960" height="540" alt="' + esc(t.alt) + '" loading="lazy" decoding="async">' +
            '<span class="ha-chain-badge">' + (isDone ? 'Explored' : ('0' + (i + 1))) + '</span>' +
          '</div>' +
          '<div class="ha-chain-body">' +
            '<span class="ha-chain-tag">' + esc(t.tag) + '</span>' +
            '<strong>' + esc(t.title) + '</strong>' +
            '<p>' + esc(t.desc) + '</p>' +
            '<span class="ha-chain-cta" aria-hidden="true">' + (isDone ? 'Open again' : 'Try this test') + ' &rarr;</span>' +
          '</div>' +
        '</a>';
    }
    grid.innerHTML = html;
  }

  function markDone(testId) {
    completed[testId] = true;
    saveCompleted();
    renderMasterChain();
  }

  /* ── 1. Homepage Shape & Personality Mini-Quiz ────────────────────────── */
  var SHAPE_PROFILES = {
    round: {
      slug: 'round',
      archetype: 'The Balanced Minimalist',
      shapeName: 'Round Silhouette',
      vibe: 'Quiet poise with an instinctive eye for effortless symmetry. You gravitate toward clean lines that feel weightless rather than over-engineered.',
      scores: [93, 88, 86],
      cutTitle: 'Unlined Balconette & Spacer Demi',
      cutDesc: 'Look for open upper cup edges, breathable spacer foam, or French half-cup demis that follow even upper-and-lower fullness without cutting in.',
      matcherKey: 'everyday',
      card: '/assets/images/shape-cards/round-shape-archetype-card.jpg',
      cardWebp: '/assets/images/shape-cards/round-shape-archetype-card.webp'
    },
    teardrop: {
      slug: 'teardrop',
      archetype: 'The Sunlit Classic',
      shapeName: 'Teardrop Silhouette',
      vibe: 'Warm, grounded taste equally at home in crisp tailored shirts and fine French lace. Your natural lower fullness pairs smoothly with classic cuts.',
      scores: [91, 93, 85],
      cutTitle: 'Contour Plunge & Classic T-Shirt Bra',
      cutDesc: 'Smooth contour plunges, sweetheart demis, and unlined stretch-lace cups sit flush along the upper slope without gaping.',
      matcherKey: 'everyday',
      card: '/assets/images/shape-cards/teardrop-shape-archetype-card.jpg',
      cardWebp: '/assets/images/shape-cards/teardrop-shape-archetype-card.webp'
    },
    'east-west': {
      slug: 'east-west',
      archetype: 'The Free-Spirited Muse',
      shapeName: 'East-West Silhouette',
      vibe: 'Calm, independent perspective that prizes natural ease and breathing room over stiff rules—seeking gentle forward shaping without rigid compression.',
      scores: [87, 90, 96],
      cutTitle: '4-Part Side-Support Plunge',
      cutDesc: 'Side-support panels and center-guiding slings sweep outward tissue gently forward for a streamlined line under knitwear and blouses.',
      matcherKey: 'fuller',
      card: '/assets/images/shape-cards/east-west-shape-archetype-card.jpg',
      cardWebp: '/assets/images/shape-cards/east-west-shape-archetype-card.webp'
    },
    'side-set': {
      slug: 'side-set',
      archetype: 'The Open-Horizon Aesthetic',
      shapeName: 'Side-Set Silhouette',
      vibe: 'Expressive warmth with an open, curious energy. You notice comfort details immediately—especially a center gore that rests softly without digging.',
      scores: [88, 89, 94],
      cutTitle: 'Low-Gore Plunge with Wider Wires',
      cutDesc: 'Choose wider underwire U-curves paired with a low center gore and subtle side slings so wires track cleanly outside breast tissue.',
      matcherKey: 'everyday',
      card: '/assets/images/shape-cards/side-set-shape-archetype-card.jpg',
      cardWebp: '/assets/images/shape-cards/side-set-shape-archetype-card.webp'
    },
    bell: {
      slug: 'bell',
      archetype: 'The Grounded Sensualist',
      shapeName: 'Bell · Fuller-Below Silhouette',
      vibe: 'Deeply intuitive and tactile—you refuse to choose between architectural lift and all-day shoulder relief.',
      scores: [89, 97, 88],
      cutTitle: '3-Part Seamed Full-Coverage Cradle',
      cutDesc: 'Firm bands and non-stretch lower cup cradles transfer 80%+ of bust weight to your torso, preventing strap grooves and upper-cup spill.',
      matcherKey: 'fuller',
      card: '/assets/images/shape-cards/bell-shape-archetype-card.jpg',
      cardWebp: '/assets/images/shape-cards/bell-shape-archetype-card.webp'
    },
    athletic: {
      slug: 'athletic',
      archetype: 'The Kinetic Sculptor',
      shapeName: 'Athletic · Shallow Silhouette',
      vibe: 'Drawn to crisp architectural silhouettes, purposeful clarity, and zero-fuss elegance that moves smoothly from morning commute to studio.',
      scores: [95, 88, 91],
      cutTitle: 'Shallow Plunge & Open Half-Cup',
      cutDesc: 'Wide, shallow-profile plunges (like Natori Feathers) and seamless wire-free bralettes hug close to the chest wall with zero top-edge gaping.',
      matcherKey: 'shallow',
      card: '/assets/images/shape-cards/athletic-shape-archetype-card.jpg',
      cardWebp: '/assets/images/shape-cards/athletic-shape-archetype-card.webp'
    },
    asymmetric: {
      slug: 'asymmetric',
      archetype: 'The Creative Original',
      shapeName: 'Asymmetric Natural Silhouette',
      vibe: 'Observant, imaginative, and unapologetically authentic—embracing the reality that virtually every body has natural, graceful variation.',
      scores: [88, 93, 97],
      cutTitle: 'Stretch-Lace Upper Cup (Fit Fuller Side)',
      cutDesc: 'Flexible stretch-lace top panels adapt effortlessly across half-to-full cup differences; tighten the strap slightly on the smaller side.',
      matcherKey: 'wireless',
      card: '/assets/images/shape-cards/asymmetric-shape-archetype-card.jpg',
      cardWebp: '/assets/images/shape-cards/asymmetric-shape-archetype-card.webp'
    }
  };

  function initShapeQuiz() {
    var root = document.getElementById('home-shape-quiz');
    if (!root) return;

    var qState = { shape: 'teardrop', vibe: 'minimal', wish: 'smooth' };
    var currentStep = 0;
    var steps = Array.prototype.slice.call(root.querySelectorAll('.ha-q-step'));
    var barFill = document.getElementById('haQuizFill');
    var stepLabel = document.getElementById('haQuizStepLabel');
    var prevBtn = document.getElementById('haQuizPrev');
    var revealBtn = document.getElementById('haQuizReveal');
    var resWrap = document.getElementById('haQuizResult');
    var nextWrap = document.getElementById('haQuizNextWrap');

    function syncStepUI() {
      steps.forEach(function (s, idx) {
        s.classList.toggle('is-active', idx === currentStep);
      });
      if (barFill) barFill.style.width = Math.round(((currentStep + 1) / steps.length) * 100) + '%';
      if (stepLabel) stepLabel.textContent = 'Step ' + (currentStep + 1) + ' of ' + steps.length;
      if (prevBtn) prevBtn.hidden = currentStep === 0;
      if (revealBtn) revealBtn.hidden = currentStep !== steps.length - 1;
    }

    function renderQuizResult(isUserTap) {
      var p = SHAPE_PROFILES[qState.shape] || SHAPE_PROFILES.teardrop;
      var s1 = Math.min(98, p.scores[0] + (qState.vibe === 'minimal' ? 2 : 0));
      var s2 = Math.min(98, p.scores[1] + (qState.wish === 'lift' ? 2 : 1));
      var s3 = Math.min(98, p.scores[2] + (qState.vibe === 'free' ? 2 : 0));

      var elKicker = document.getElementById('haResKicker');
      var elTitle = document.getElementById('haResTitle');
      var elShape = document.getElementById('haResShape');
      var elVibe = document.getElementById('haResVibe');
      var elCutTitle = document.getElementById('haResCutTitle');
      var elCutDesc = document.getElementById('haResCutDesc');
      var elImg = document.getElementById('haResCardImg');
      var elSrc = document.getElementById('haResCardWebp');
      var elSave = document.getElementById('haResSaveCard');
      var elMatchBtn = document.getElementById('haResMatchBra');

      if (elKicker) elKicker.textContent = isUserTap ? 'Your Atelier Archetype Result' : 'Live Archetype Preview';
      if (elTitle) elTitle.textContent = p.archetype;
      if (elShape) elShape.textContent = p.shapeName;
      if (elVibe) elVibe.textContent = p.vibe;
      if (elCutTitle) elCutTitle.textContent = p.cutTitle;
      if (elCutDesc) elCutDesc.textContent = p.cutDesc;
      if (elImg) {
        var pic = elImg.parentNode && elImg.parentNode.tagName === 'PICTURE' ? elImg.parentNode : null;
        if (pic) {
          var srcs = pic.querySelectorAll('source');
          for (var si = 0; si < srcs.length; si++) {
            srcs[si].setAttribute('srcset', p.cardWebp);
          }
        }
        elImg.setAttribute('src', p.card);
        elImg.setAttribute('alt', p.archetype + ' (' + p.shapeName + ') editorial mobile card');
      }
      if (elSave) {
        elSave.setAttribute('href', p.card);
        elSave.setAttribute('download', p.slug + '-atelier-archetype-card.jpg');
      }
      if (elMatchBtn) {
        elMatchBtn.setAttribute('data-target-need', p.matcherKey);
      }

      var b1 = document.getElementById('haBar1');
      var b2 = document.getElementById('haBar2');
      var b3 = document.getElementById('haBar3');
      var v1 = document.getElementById('haVal1');
      var v2 = document.getElementById('haVal2');
      var v3 = document.getElementById('haVal3');
      if (b1) b1.style.width = s1 + '%';
      if (b2) b2.style.width = s2 + '%';
      if (b3) b3.style.width = s3 + '%';
      if (v1) v1.textContent = s1 + '%';
      if (v2) v2.textContent = s2 + '%';
      if (v3) v3.textContent = s3 + '%';

      if (isUserTap) {
        markDone('shape-quiz');
        renderInlineNextStrip(nextWrap, 'shape-quiz', 'Finished the Shape Quiz — Try these next');
      }
    }

    steps.forEach(function (stepEl, sIdx) {
      var key = stepEl.getAttribute('data-qkey');
      var btns = stepEl.querySelectorAll('.ha-opt');
      btns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          qState[key] = btn.getAttribute('data-val');
          btns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
          if (sIdx < steps.length - 1) {
            currentStep = sIdx + 1;
            syncStepUI();
            renderQuizResult(false);
          } else {
            renderQuizResult(true);
            if (resWrap) {
              resWrap.classList.add('is-revealed');
              try { resWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
            }
          }
        });
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (currentStep > 0) {
          currentStep--;
          syncStepUI();
        }
      });
    }
    if (revealBtn) {
      revealBtn.addEventListener('click', function () {
        renderQuizResult(true);
        if (resWrap) {
          resWrap.classList.add('is-revealed');
          try { resWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
        }
      });
    }

    var matchBraBtn = document.getElementById('haResMatchBra');
    if (matchBraBtn) {
      matchBraBtn.addEventListener('click', function () {
        var need = matchBraBtn.getAttribute('data-target-need') || 'everyday';
        if (window.__bcSetBraNeed) window.__bcSetBraNeed(need, SHAPE_PROFILES[qState.shape]);
        var sec = document.getElementById('home-bra-matcher');
        if (sec) {
          try { sec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
        }
      });
    }

    syncStepUI();
    renderQuizResult(false);
  }

  /* ── 2. Smart Bra Architecture & Curated Fit Matcher ──────────────────── */
  var BRA_CATALOG = [
    {
      id: 'natori-feathers',
      brand: 'Natori',
      name: 'Feathers Contour Plunge Lace T-Shirt Bra',
      tier: 'everyday',
      tierLabel: 'Everyday Tier · $65–$80',
      needs: ['shallow', 'everyday'],
      architecture: 'Wide shallow wire · Low plunge gore · Feather-lace overlay',
      why: 'The industry benchmark for shallow, athletic, or teardrop busts that usually see gaping along the top of molded T-shirt cups.',
      buyUrl: 'https://link.amazon/B0jfbWczF',
      buyLabel: 'View on Amazon',
      guideUrl: '/brands/natori-bra-size-chart/',
      guideLabel: 'Natori Fit Notes'
    },
    {
      id: 'wacoal-back-appeal',
      brand: 'Wacoal',
      name: 'Back Appeal Smoothing Underwire (855303)',
      tier: 'everyday',
      tierLabel: 'Everyday Tier · $65–$85',
      needs: ['everyday', 'fuller'],
      architecture: 'Micro-thin smoothing band · Seamless molded cradle · Hidden side-sling',
      why: 'Eliminates back-band lines under silk shirts while delivering balanced centering for round, teardrop, and side-set profiles.',
      buyUrl: 'https://link.amazon/B06NuZXBJ',
      buyLabel: 'View on Amazon',
      guideUrl: '/brands/wacoal-bra-size-chart/',
      guideLabel: 'Wacoal Fit Notes'
    },
    {
      id: 'wacoal-awareness',
      brand: 'Wacoal',
      name: 'Awareness Full-Figure Unlined Underwire (85567)',
      tier: 'everyday',
      tierLabel: 'Fuller-Bust Core · $60–$75',
      needs: ['fuller', 'everyday'],
      architecture: '2-ply non-stretch cradle · Cushioned straps · Full side support',
      why: 'Engineered for D–I cups and bell/fuller-below silhouettes needing genuine band-first load transfer off tired shoulders.',
      buyUrl: 'https://link.amazon/B07BFYQQw',
      buyLabel: 'View on Amazon',
      guideUrl: '/guide/best-bras-for-heavy-breasts/',
      guideLabel: 'Heavy-Bust Guide'
    },
    {
      id: 'wacoal-minimizer',
      brand: 'Wacoal',
      name: 'Visual Effects Minimizer Bra (857210)',
      tier: 'everyday',
      tierLabel: 'Tailoring Essential · $65–$80',
      needs: ['minimizer', 'fuller'],
      architecture: 'Sheer mesh tension panel · Redistributes up to 1″ forward projection',
      why: 'Prevents button-down gaping cleanly without flattening comfort—ideal for projected D–H silhouettes under structured shirts.',
      buyUrl: 'https://link.amazon/B0ep0sxFK',
      buyLabel: 'View on Amazon',
      guideUrl: '/tools/minimizer-bra-size-calculator/',
      guideLabel: 'Minimizer Calc'
    },
    {
      id: 'panache-sport',
      brand: 'Panache',
      name: 'Power 5021 High-Impact Underwire Sports Bra',
      tier: 'everyday',
      tierLabel: 'Biomechanics Pick · $65–$85',
      needs: ['sport', 'fuller'],
      architecture: 'Silicone-encased encapsulation wires · Convertible J-hook racerback',
      why: 'Individually stabilizes each breast rather than crushing tissue against the ribcage—tested for high-impact running and D–J cups.',
      buyUrl: 'https://link.amazon/B06CnajCJ',
      buyLabel: 'View on Amazon',
      guideUrl: '/tools/sports-bra-impact-calculator/',
      guideLabel: 'Impact Calculator'
    },
    {
      id: 'wacoal-strapless',
      brand: 'Wacoal',
      name: 'Red Carpet Convertible Strapless (854119)',
      tier: 'everyday',
      tierLabel: 'Evening & Bridal · $70–$85',
      needs: ['strapless', 'fuller', 'everyday'],
      architecture: 'Medical-grade silicone grip strips · Hidden interior stays · Full band anchor',
      why: 'Stays anchored all evening up to H cup without constant tugging—pair with a firmer sister band if you are between bands.',
      buyUrl: 'https://link.amazon/B0d0C5t12',
      buyLabel: 'View on Amazon',
      guideUrl: '/tools/strapless-bra-size-calculator/',
      guideLabel: 'Strapless Calc'
    },
    {
      id: 'glamorise-wirefree',
      brand: 'Glamorise',
      name: 'MagicLift Full-Figure Wirefree (#1003)',
      tier: 'everyday',
      tierLabel: 'Wire-Free Support · $40–$55',
      needs: ['wireless', 'fuller'],
      architecture: 'Cushioned crisscross inner sling · Wide stay-put comfort straps',
      why: 'Delivers lifted separation without metal underwires—beloved for travel, long desk days, and sensitive ribcages.',
      buyUrl: 'https://link.amazon/B09zDWPGq',
      buyLabel: 'View on Amazon',
      guideUrl: '/guide/comfortable-wireless-bras/',
      guideLabel: 'Wire-Free Guide'
    },
    {
      id: 'kindred-nursing',
      brand: 'Kindred Bravely',
      name: 'Sublime Hands-Free Nursing & Pumping Bra',
      tier: 'everyday',
      tierLabel: 'Maternity & Postpartum · $50–$65',
      needs: ['maternity', 'wireless'],
      architecture: 'Dual-layer EasyClip flange access · Busty & Super-Busty cup ranges',
      why: 'Adapts gracefully to fluctuating postpartum volume without rigid wires pressing sensitive milk ducts.',
      buyUrl: 'https://link.amazon/B0b1UzTTe',
      buyLabel: 'View on Amazon',
      guideUrl: '/tools/maternity-nursing-bra-calculator/',
      guideLabel: 'Nursing Calc'
    },
    {
      id: 'empreinte-cassiopee',
      brand: 'Empreinte / PrimaDonna',
      name: 'French & Belgian Couture Fuller-Bust Engineering',
      tier: 'engineering',
      tierLabel: 'Couture Engineering · $150–$220',
      needs: ['fuller', 'everyday', 'minimizer'],
      architecture: 'Hand-graded molded French embroidery · Seamless deep projection · Sculptural lift',
      why: 'When everyday $70 bras still feel heavy or wide-wired, French & Belgian couture construction transforms posture and dress drape.',
      buyUrl: '/guide/luxury-ergonomic-lingerie-brands/',
      buyLabel: 'Explore Couture Guide',
      isInternal: true,
      guideUrl: '/playbook/',
      guideLabel: '15-Brand Playbook'
    },
    {
      id: 'eres-studio-pia',
      brand: 'Eres & Studio Pia',
      name: 'Minimalist Peau Douce & Adjustable Silk Lingerie',
      tier: 'luxury',
      tierLabel: 'Atelier Investment · $250+',
      needs: ['shallow', 'wireless', 'everyday', 'strapless', 'fuller'],
      architecture: 'Second-skin French jersey · Multi-point adjustable silk straps up to G cup',
      why: 'Investment wardrobe icons prized for undetectable comfort, fine-tuned strap geometry, and timeless silhouette clarity.',
      buyUrl: '/guide/luxury-ergonomic-lingerie-brands/',
      buyLabel: 'Read Luxury Edit',
      isInternal: true,
      guideUrl: '/tools/lingerie-wishlist/',
      guideLabel: 'Build Wishlist'
    },
    {
      id: 'empreinte-couture-set',
      brand: 'Empreinte / PrimaDonna',
      name: 'Matched French Couture Fuller-Bust Set (Bra + Brief)',
      tier: 'luxury',
      tierLabel: 'Atelier Investment · $280–$380',
      needs: ['fuller', 'minimizer', 'everyday'],
      architecture: 'Hand-graded deep-cup embroidery · High-tensile tulle wing for D–I support',
      why: 'The pinnacle functional couture investment for fuller busts—engineered to relieve shoulder tension while sculpting an effortless silhouette.',
      buyUrl: '/guide/luxury-ergonomic-lingerie-brands/',
      buyLabel: 'Explore Couture Guide',
      isInternal: true,
      guideUrl: '/playbook/',
      guideLabel: '15-Brand Playbook'
    }
  ];

  function initBraMatcher() {
    var root = document.getElementById('home-bra-matcher');
    if (!root) return;

    var state = { need: 'everyday', tier: 'all', contextNote: '' };
    var grid = document.getElementById('haBraGrid');
    var ctxBanner = document.getElementById('haBraContext');
    var nextWrap = document.getElementById('haBraNextWrap');
    var needBtns = root.querySelectorAll('[data-bra-need]');
    var tierBtns = root.querySelectorAll('[data-bra-tier]');

    function renderBras(isInteraction) {
      var usedFallback = false;
      var matched = BRA_CATALOG.filter(function (b) {
        var needOk = state.need === 'all' || b.needs.indexOf(state.need) !== -1;
        var tierOk = state.tier === 'all' || b.tier === state.tier;
        return needOk && tierOk;
      });
      if (!matched.length && state.tier !== 'all') {
        usedFallback = true;
        matched = BRA_CATALOG.filter(function (b) { return b.needs.indexOf(state.need) !== -1; });
      }
      if (!matched.length) matched = BRA_CATALOG.slice(0, 3);
      var show = matched.slice(0, 4);

      if (ctxBanner) {
        var bannerMsg = state.contextNote || '';
        if (usedFallback) {
          bannerMsg = (bannerMsg ? bannerMsg + ' · ' : '') + 'No exact picks in this tier for that specialty cut — showing closest curated matches across tiers.';
        }
        if (bannerMsg) {
          ctxBanner.textContent = bannerMsg;
          ctxBanner.hidden = false;
        } else {
          ctxBanner.hidden = true;
        }
      }

      var html = '';
      for (var i = 0; i < show.length; i++) {
        var item = show[i];
        var extAttr = item.isInternal ? '' : ' target="_blank" rel="sponsored noopener noreferrer"';
        html +=
          '<article class="ha-bra-card">' +
            '<div class="ha-bra-top">' +
              '<span class="ha-bra-tier">' + esc(item.tierLabel) + '</span>' +
              '<span class="ha-bra-brand">' + esc(item.brand) + '</span>' +
            '</div>' +
            '<h3 class="ha-bra-name">' + esc(item.name) + '</h3>' +
            '<p class="ha-bra-arch">' + esc(item.architecture) + '</p>' +
            '<p class="ha-bra-why">' + esc(item.why) + '</p>' +
            '<div class="ha-bra-actions">' +
              '<a class="ha-bra-btn-primary" href="' + esc(item.buyUrl) + '"' + extAttr + '>' + esc(item.buyLabel) + '&nbsp;&rarr;</a>' +
              '<a class="ha-bra-btn-ghost" href="' + esc(item.guideUrl) + '">' + esc(item.guideLabel) + '</a>' +
            '</div>' +
          '</article>';
      }
      if (grid) {
        grid.setAttribute('data-count', String(show.length));
        grid.innerHTML = html;
      }

      if (isInteraction) {
        markDone('bra-matcher');
        if (nextWrap) { nextWrap.hidden = true; nextWrap.innerHTML = ''; }
      }
    }

    function selectNeed(need, shapeProfile) {
      state.need = need;
      if (shapeProfile) {
        state.contextNote = 'Matched from your ' + shapeProfile.shapeName + ' (' + shapeProfile.archetype + ') — ' + shapeProfile.cutTitle;
      } else if (userCalc) {
        state.contextNote = 'Tailored for your calculated US ' + userCalc.us + ' (' + userCalc.uk + ' UK) starting size';
      }
      needBtns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-bra-need') === need ? 'true' : 'false');
      });
      renderBras(true);
    }

    window.__bcSetBraNeed = selectNeed;

    needBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectNeed(btn.getAttribute('data-bra-need'));
      });
    });

    tierBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tier = btn.getAttribute('data-bra-tier');
        tierBtns.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderBras(true);
      });
    });

    renderBras(false);
  }

  /* ── 3. Interactive 1:1 Visual Projection & Everyday Weight Studio ────── */
  var PAIRS = {
    '34C-36B': { a: '34C', b: '36B', ccA: 390, ccB: 390, bandA: 34, bandB: 36, bustA: 37, bustB: 38, note: 'True sister sizes: identical ~390 cc cup volume, while 34C hugs 2″ snugger around the ribcage.' },
    '32DD-34D': { a: '32DD', b: '34D', ccA: 480, ccB: 480, bandA: 32, bandB: 34, bustA: 37, bustB: 38, note: 'Same ~480 cc cup volume; 32DD anchors firmer on a 32″ ribcage with narrower wire spacing.' },
    '34D-34DD': { a: '34D', b: '34DD', ccA: 480, ccB: 590, bandA: 34, bandB: 34, bustA: 38, bustB: 39, note: 'Same 34″ band, +1″ bust step: 34DD adds ~110 cc per cup (~0.46 lb pair difference).' },
    '36C-36D': { a: '36C', b: '36D', ccA: 480, ccB: 590, bandA: 36, bandB: 36, bustA: 39, bustB: 40, note: 'Same 36″ band: stepping from C to D adds deeper forward projection and wider side coverage.' }
  };

  function everydayEquiv(pairLbs) {
    if (pairLbs < 0.8) return '≈ 2 large limes';
    if (pairLbs < 1.3) return '≈ 2 ripe mangos';
    if (pairLbs < 1.9) return '≈ 2 medium grapefruits';
    if (pairLbs < 2.6) return '≈ 1.1 L bottle of sparkling water';
    return '≈ 2 small cantaloupes';
  }

  function initVisualLab() {
    var root = document.getElementById('home-visual-lab');
    if (!root) return;

    var activePair = '34C-36B';
    var projection = 0.50; // 0.32 shallow .. 0.70 projected
    var pairBtns = root.querySelectorAll('[data-vl-pair]');
    var slider = document.getElementById('haProjSlider');
    var projLabel = document.getElementById('haProjLabel');
    var svgWrap = document.getElementById('haVlSvg');
    var statA = document.getElementById('haVlStatA');
    var statB = document.getElementById('haVlStatB');
    var noteEl = document.getElementById('haVlNote');
    var eqEl = document.getElementById('haVlEquiv');
    var nextWrap = document.getElementById('haVlNextWrap');
    var touched = false;

    function drawLab() {
      var p = PAIRS[activePair] || PAIRS['34C-36B'];
      var rA = Math.pow((3 * p.ccA) / (2 * Math.PI), 1 / 3); // cm-ish nominal radius
      var rB = Math.pow((3 * p.ccB) / (2 * Math.PI), 1 / 3);
      var scale = 7.4;
      var depthFactor = 0.65 + (projection - 0.32) * 1.45; // 0.65 .. 1.20
      var widthFactor = 1.22 - (projection - 0.32) * 0.75; // wider when shallow

      var rxA = Math.round(rA * scale * depthFactor);
      var ryA = Math.round(rA * scale * widthFactor);
      var rxB = Math.round(rB * scale * depthFactor);
      var ryB = Math.round(rB * scale * widthFactor);

      var pairLbsA = ((p.ccA * 2 * 0.94) / 453.592);
      var pairLbsB = ((p.ccB * 2 * 0.94) / 453.592);
      var projDesc = projection < 0.43 ? 'Shallow · Wider Root' : (projection > 0.58 ? 'Projected · Deeper Cup' : 'Balanced · Moderate Depth');

      if (projLabel) projLabel.textContent = projDesc;
      if (statA) {
        statA.innerHTML = '<strong>' + p.a + '</strong><span>~' + p.ccA + ' cc/cup · ' + pairLbsA.toFixed(1) + ' lb pair · ' + p.bandA + '″ band</span>';
      }
      if (statB) {
        statB.innerHTML = '<strong>' + p.b + '</strong><span>~' + p.ccB + ' cc/cup · ' + pairLbsB.toFixed(1) + ' lb pair · ' + p.bandB + '″ band</span>';
      }
      if (noteEl) noteEl.textContent = p.note;
      if (eqEl) eqEl.textContent = 'Everyday carry weight (' + p.b + ' pair): ' + pairLbsB.toFixed(2) + ' lb (' + (pairLbsB * 0.4536).toFixed(2) + ' kg) ' + everydayEquiv(pairLbsB);

      if (svgWrap) {
        var cx1 = 104, cx2 = 276, cy = 84;
        var svg =
          '<svg viewBox="0 0 380 168" role="img" aria-label="1:1 scaled side-profile comparison of ' + p.a + ' and ' + p.b + '">' +
            '<rect x="1" y="1" width="378" height="166" rx="14" fill="#fffcf9" stroke="#e5d7cb"/>' +
            '<line x1="190" y1="18" x2="190" y2="150" stroke="#eadfd5" stroke-dasharray="4 4"/>' +
            '<line x1="' + cx1 + '" y1="26" x2="' + cx1 + '" y2="142" stroke="#cbb8a9" stroke-width="1.5"/>' +
            '<path d="M ' + cx1 + ' ' + (cy - ryA) + ' C ' + (cx1 + rxA * 1.32) + ' ' + (cy - ryA * 0.52) + ', ' + (cx1 + rxA * 1.32) + ' ' + (cy + ryA * 0.62) + ', ' + cx1 + ' ' + (cy + ryA) + ' Z" fill="rgba(143,74,83,0.16)" stroke="#8f4a53" stroke-width="2"/>' +
            '<text x="' + (cx1 - 8) + '" y="22" text-anchor="end" fill="#6b554b" font-size="11" font-weight="700">' + p.a + '</text>' +
            '<line x1="' + cx2 + '" y1="26" x2="' + cx2 + '" y2="142" stroke="#cbb8a9" stroke-width="1.5"/>' +
            '<path d="M ' + cx2 + ' ' + (cy - ryB) + ' C ' + (cx2 + rxB * 1.32) + ' ' + (cy - ryB * 0.52) + ', ' + (cx2 + rxB * 1.32) + ' ' + (cy + ryB * 0.62) + ', ' + cx2 + ' ' + (cy + ryB) + ' Z" fill="rgba(143,74,83,0.32)" stroke="#6e333c" stroke-width="2"/>' +
            '<text x="' + (cx2 - 8) + '" y="22" text-anchor="end" fill="#2b1d19" font-size="11" font-weight="700">' + p.b + '</text>' +
            '<text x="190" y="158" text-anchor="middle" fill="#7c665b" font-size="10">Shared 1:1 profile scale · ' + projDesc + '</text>' +
          '</svg>';
        svgWrap.innerHTML = svg;
      }
    }

    pairBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activePair = btn.getAttribute('data-vl-pair');
        pairBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        drawLab();
        if (!touched) {
          touched = true;
          markDone('visual-lab');
          if (nextWrap) { nextWrap.hidden = true; nextWrap.innerHTML = ''; }
        }
      });
    });

    if (slider) {
      slider.addEventListener('input', function () {
        projection = parseFloat(slider.value) || 0.5;
        drawLab();
        if (!touched) {
          touched = true;
          markDone('visual-lab');
          if (nextWrap) { nextWrap.hidden = true; nextWrap.innerHTML = ''; }
        }
      });
    }

    drawLab();
  }

  /* ── Sync with Hero Bra Size Calculator Event ─────────────────────────── */
  document.addEventListener('bc:size-calculated', function (ev) {
    var detail = ev && ev.detail ? ev.detail : null;
    if (!detail) return;
    userCalc = detail;
    markDone('size-calc');

    // Auto-hint smart bra matcher based on cup volume
    var cup = String(detail.cupLetter || '').toUpperCase();
    var isFuller = ['D', 'DD', 'DDD', 'E', 'F', 'FF', 'G', 'GG', 'H', 'I', 'J', 'K', 'L'].indexOf(cup) !== -1;
    var isShallow = ['AA', 'A', 'B'].indexOf(cup) !== -1;
    var suggestedNeed = isFuller ? 'fuller' : (isShallow ? 'shallow' : 'everyday');
    if (window.__bcSetBraNeed) {
      window.__bcSetBraNeed(suggestedNeed, null);
    }

    var calcNext = document.getElementById('haCalcNextStrip');
    if (calcNext) {
      calcNext.hidden = true;
      calcNext.innerHTML = '';
    }
  });

  /* ── 1-Click Quick-Try Example Measurements (adapts to in/cm) ─────────── */
  function initQuickTry() {
    var btns = document.querySelectorAll('[data-quick-ub][data-quick-b]');
    if (!btns.length) return;
    function syncLabels() {
      var unitEl = document.getElementById('unit');
      var isCm = unitEl && (unitEl.value === 'cm' || unitEl.value === 'centimeters');
      btns.forEach(function (btn) {
        var ubIn = parseFloat(btn.getAttribute('data-quick-ub'));
        var bIn = parseFloat(btn.getAttribute('data-quick-b'));
        btn.textContent = isCm
          ? Math.round(ubIn * 2.54) + ' / ' + Math.round(bIn * 2.54) + ' cm'
          : ubIn + '\u2033 / ' + bIn + '\u2033';
      });
    }
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ubEl = document.getElementById('underbust');
        var bEl = document.getElementById('bust');
        var unitEl = document.getElementById('unit');
        var form = document.getElementById('size-form');
        var isCm = unitEl && (unitEl.value === 'cm' || unitEl.value === 'centimeters');
        var ubIn = parseFloat(btn.getAttribute('data-quick-ub'));
        var bIn = parseFloat(btn.getAttribute('data-quick-b'));
        if (ubEl) {
          ubEl.value = isCm ? String((ubIn * 2.54).toFixed(1)) : String(ubIn);
          ubEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (bEl) {
          bEl.value = isCm ? String((bIn * 2.54).toFixed(1)) : String(bIn);
          bEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (window.__bcMain && typeof window.__bcMain.runCalculation === 'function' && form) {
          window.__bcMain.runCalculation(form);
        } else {
          var submitBtn = document.getElementById('calc-submit-btn');
          if (submitBtn) submitBtn.click();
        }
      });
    });
    document.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest('[data-unit-value]')) {
        setTimeout(syncLabels, 30);
      }
    });
    syncLabels();
  }

  /* ── Flagship Scroll-Spy for Sticky Studio Ribbon (#home-studio-nav) ──── */
  function initStudioScrollSpy() {
    var nav = document.getElementById('home-studio-nav');
    if (!nav || typeof IntersectionObserver === 'undefined') return;
    var pills = Array.prototype.slice.call(nav.querySelectorAll('a.ha-ribbon-pill[href^="#"]'));
    var targets = pills.map(function (a) {
      return { link: a, el: document.querySelector(a.getAttribute('href')) };
    }).filter(function (t) { return !!t.el; });
    if (!targets.length) return;

    function setActive(activeLink) {
      pills.forEach(function (a) {
        var on = a === activeLink;
        a.classList.toggle('is-primary', on);
        if (on) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }

    var obs = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (e) { return e.isIntersecting; });
      if (!visible.length) return;
      visible.sort(function (a, b) { return Math.abs(a.boundingClientRect.top - 120) - Math.abs(b.boundingClientRect.top - 120); });
      var hit = targets.find(function (t) { return t.el === visible[0].target; });
      if (hit) setActive(hit.link);
    }, { rootMargin: '-18% 0px -62% 0px', threshold: 0.05 });

    targets.forEach(function (t) { obs.observe(t.el); });
  }

  function boot() {
    initQuickTry();
    initStudioScrollSpy();
    initShapeQuiz();
    initBraMatcher();
    initVisualLab();
    renderMasterChain();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
