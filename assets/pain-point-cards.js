/* Pain-Point Ergonomic Style & Affiliate Recommendation Engine.
 * Coexists cleanly with AdSense (zero overlap, zero CLS, warm Parisian styling).
 * Build-time sanitized config is injected into window.__BC_PAIN_CARDS_CFG;
 * when affiliate links are disabled or unpopulated, renders pure apparel-ergonomics
 * fit-cut guidance cards with zero broken or placeholder links.
 */
(() => {
  'use strict';

  const STYLE_ID = 'bc-pain-point-cards-css';
  const SLOT_ID = 'bc-pain-point-slot';

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.bc-ppc-wrap{margin:20px 0 8px;padding:18px 18px 16px;background:linear-gradient(180deg,#fffaf6 0%,#fff 100%);border:1px solid #eadcd0;border-radius:16px;text-align:left}',
      '.bc-ppc-kicker{font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:#8f4a53;font-weight:700;margin:0 0 4px}',
      '.bc-ppc-title{font-family:var(--font-serif,Georgia,serif);font-size:1.12rem;color:#32241e;margin:0 0 6px;line-height:1.3}',
      '.bc-ppc-sub{font-size:.86rem;color:#5f4a41;margin:0 0 14px;line-height:1.55}',
      '.bc-ppc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}',
      '@media(max-width:760px){.bc-ppc-grid{grid-template-columns:1fr}}',
      '.bc-ppc-card{background:#fff;border:1px solid #ece0d5;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:8px;box-shadow:0 2px 10px rgba(82,52,40,.04)}',
      '.bc-ppc-tag{display:inline-block;align-self:flex-start;font-size:.7rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#7a3e47;background:#faeff0;border:1px solid #eed5d8;border-radius:999px;padding:2px 9px}',
      '.bc-ppc-card h4{font-family:var(--font-serif,Georgia,serif);font-size:.98rem;color:#2f201b;margin:0;line-height:1.3}',
      '.bc-ppc-why{font-size:.82rem;color:#56433b;margin:0;line-height:1.5}',
      '.bc-ppc-list{margin:0;padding-left:16px;font-size:.79rem;color:#624e45;line-height:1.5}',
      '.bc-ppc-list li{margin-bottom:2px}',
      '.bc-ppc-cta{margin-top:auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 12px;border-radius:999px;font-size:.81rem;font-weight:600;text-decoration:none;border:1px solid #8f4a53;color:#8f4a53;background:#fff9f5;transition:background .15s,color .15s}',
      '.bc-ppc-cta:hover{background:#8f4a53;color:#fff}',
      '.bc-ppc-cta.is-sponsored{background:#8f4a53;color:#fff}',
      '.bc-ppc-cta.is-sponsored:hover{background:#753841}',
      '.bc-ppc-ftc{margin:12px 0 0;font-size:.74rem;color:#7a655b;line-height:1.45}'
    ].join('');
    document.head.appendChild(style);
  }

  function trackClick(bucketKey, card) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', card.isSponsored ? 'affiliate_card_click' : 'recommendation_click', {
          event_category: 'pain_point_recommendations',
          event_label: card.id,
          bucket: bucketKey,
          sponsored: card.isSponsored ? 'true' : 'false'
        });
      }
    } catch {}
  }

  function renderBucket(anchorEl, bucketKey, contextLabel) {
    const cfg = window.__BC_PAIN_CARDS_CFG;
    if (!cfg || !cfg.buckets || !cfg.buckets[bucketKey] || !anchorEl) return;
    injectStyles();

    const bucket = cfg.buckets[bucketKey];
    let slot = anchorEl.parentElement && anchorEl.parentElement.querySelector('#' + SLOT_ID);
    if (!slot) {
      slot = document.createElement('section');
      slot.id = SLOT_ID;
      slot.className = 'bc-ppc-wrap';
      slot.setAttribute('aria-label', 'Ergonomic bra cut recommendations');
      anchorEl.insertAdjacentElement('afterend', slot);
    }

    if (slot.dataset.renderedBucket === bucketKey && slot.dataset.contextLabel === (contextLabel || '')) {
      return;
    }
    slot.dataset.renderedBucket = bucketKey;
    slot.dataset.contextLabel = contextLabel || '';

    const hasSponsored = cfg.enabled && bucket.cards.some(c => c.isSponsored && c.href);
    slot.replaceChildren();

    const kicker = document.createElement('p');
    kicker.className = 'bc-ppc-kicker';
    kicker.textContent = contextLabel ? `Matched to your result · ${contextLabel}` : 'Apparel Ergonomics Fit Guidance';
    slot.appendChild(kicker);

    const h3 = document.createElement('h3');
    h3.className = 'bc-ppc-title';
    h3.textContent = bucket.heading;
    slot.appendChild(h3);

    const sub = document.createElement('p');
    sub.className = 'bc-ppc-sub';
    sub.textContent = bucket.subhead;
    slot.appendChild(sub);

    const grid = document.createElement('div');
    grid.className = 'bc-ppc-grid';

    for (const card of bucket.cards) {
      const art = document.createElement('article');
      art.className = 'bc-ppc-card';

      const tag = document.createElement('span');
      tag.className = 'bc-ppc-tag';
      tag.textContent = card.cutTag;
      art.appendChild(tag);

      const h4 = document.createElement('h4');
      h4.textContent = card.styleTitle;
      art.appendChild(h4);

      const why = document.createElement('p');
      why.className = 'bc-ppc-why';
      why.textContent = card.ergonomicWhy;
      art.appendChild(why);

      const ul = document.createElement('ul');
      ul.className = 'bc-ppc-list';
      for (const cue of card.lookFor) {
        const li = document.createElement('li');
        li.textContent = cue;
        ul.appendChild(li);
      }
      art.appendChild(ul);

      const link = document.createElement('a');
      link.className = 'bc-ppc-cta' + (card.isSponsored && card.href ? ' is-sponsored' : '');
      if (card.isSponsored && card.href) {
        link.href = card.href;
        link.target = '_blank';
        link.rel = 'sponsored noopener noreferrer';
        link.textContent = card.ctaLabel + ' ↗';
      } else {
        link.href = card.guideHref || '/guide/bra-fit-by-shape/';
        link.textContent = card.ctaLabel + ' →';
      }
      link.addEventListener('click', () => trackClick(bucketKey, card));
      art.appendChild(link);

      grid.appendChild(art);
    }

    slot.appendChild(grid);

    if (hasSponsored && cfg.disclosure) {
      const ftc = document.createElement('p');
      ftc.className = 'bc-ppc-ftc';
      ftc.textContent = cfg.disclosure;
      slot.appendChild(ftc);
    }
  }

  function detectWeightLbs(text) {
    // Prefer pair total if mentioned; otherwise double single-breast estimate
    const pairLbs = text.match(/(?:both|total|pair)[^\d]{0,24}(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?)/i);
    if (pairLbs) return parseFloat(pairLbs[1]);
    const pairKg = text.match(/(?:both|total|pair)[^\d]{0,24}(\d+(?:\.\d+)?)\s*kg/i);
    if (pairKg) return parseFloat(pairKg[1]) * 2.20462;
    const singleLbs = text.match(/(\d+(?:\.\d+)?)\s*(?:lbs?|pounds?)/i);
    if (singleLbs) return parseFloat(singleLbs[1]) * 2;
    const singleG = text.match(/(\d{3,4}(?:\.\d+)?)\s*g\b/i);
    if (singleG) return (parseFloat(singleG[1]) * 2) / 453.592;
    return null;
  }

  function mapShapeToBucket(text) {
    const t = text.toLowerCase();
    if (/east[- ]?west|side[- ]?set|wide[- ]?set|splay/.test(t)) return ['splayed_east_west', 'East-West / Wide-Set'];
    if (/shallow|athletic|slender|wide root/.test(t)) return ['shape_shallow_wide', 'Shallow / Wide Root'];
    if (/bell|teardrop|relaxed|pendulous|fuller below|bottom/.test(t)) return ['shape_fuller_below', 'Fuller Below'];
    if (/projected|round|narrow|asymmetric|archetype/.test(t)) return ['shape_projected_narrow', 'Projected Profile'];
    return ['balanced_everyday_support', 'Balanced Profile'];
  }

  function boot() {
    const path = location.pathname;

    // 1. Breast Weight Calculator
    if (path.includes('/tools/breast-weight-calculator')) {
      const rc = document.getElementById('resultContent');
      const resBox = document.getElementById('result');
      if (rc && resBox) {
        const update = () => {
          const txt = (rc.textContent || '').trim();
          if (!txt) return;
          const totalLbs = detectWeightLbs(txt);
          if (totalLbs !== null && totalLbs >= 2.0) {
            renderBucket(resBox, 'heavy_bust_support', `Est. pair ≈ ${totalLbs.toFixed(1)} lbs`);
          } else if (totalLbs !== null) {
            renderBucket(resBox, 'balanced_everyday_support', `Est. pair ≈ ${totalLbs.toFixed(1)} lbs`);
          }
        };
        new MutationObserver(update).observe(rc, { childList: true, subtree: true, characterData: true });
        setTimeout(update, 140);
      }
      return;
    }

    // 2. Breast Shape Calculator (modal result)
    if (path.includes('/tools/breast-shape-calculator')) {
      const modalContent = document.getElementById('resultModalContent');
      if (modalContent) {
        const update = () => {
          const txt = (modalContent.textContent || '').trim();
          if (txt.length < 20) return;
          const [bucketKey, label] = mapShapeToBucket(txt);
          const anchor = modalContent.lastElementChild;
          if (anchor && anchor.id !== SLOT_ID) {
            renderBucket(anchor, bucketKey, label);
          }
        };
        new MutationObserver(update).observe(modalContent, { childList: true, subtree: true });
      }
      return;
    }

    // 3. East-West & Splayed Bust Calculator
    if (path.includes('/tools/east-west-splayed-breast-calculator')) {
      const resBox = document.getElementById('result');
      if (resBox) {
        const update = () => {
          if (resBox.classList.contains('show') || (resBox.textContent || '').trim().length > 20) {
            renderBucket(resBox, 'splayed_east_west', 'Lateral Spacing Profile');
          }
        };
        new MutationObserver(update).observe(resBox, { attributes: true, childList: true, subtree: true });
        setTimeout(update, 160);
      }
      return;
    }

    // 4. Sports Bra Impact Calculator
    if (path.includes('/tools/sports-bra-impact-calculator')) {
      const resBox = document.getElementById('sportsResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'sports_high_impact', 'Impact Support Architecture');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5. Breast Pump Flange Size Calculator
    if (path.includes('/tools/breast-pump-flange-size-calculator')) {
      const resBox = document.getElementById('flangeResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'pump_flange_fit', 'Flange Clearance Match');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5b. Asymmetrical Breast Size Calculator
    if (path.includes('/tools/asymmetrical-breast-size-calculator')) {
      const resBox = document.getElementById('asymResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'asymmetrical_fit', 'Left/Right Volume Balance');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5c. Breast Lift Tape & Backless Dress Calculator
    if (path.includes('/tools/breast-lift-tape-backless-bra-calculator')) {
      const resBox = document.getElementById('tapeResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'backless_tape', 'Backless & Plunge Support');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5d. Weight Loss Bra Size Calculator
    if (path.includes('/tools/weight-loss-bra-size-calculator')) {
      const resBox = document.getElementById('wlResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'weight_loss_refit', 'Transitional Refit Strategy');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5e. Shapewear Bodysuit Size Calculator
    if (path.includes('/tools/shapewear-bodysuit-size-calculator')) {
      const resBox = document.getElementById('bodysuitResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'shapewear_bodysuit', 'Torso & Bust Sculpting Match');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5f. Minimizer Bra Size Calculator
    if (path.includes('/tools/minimizer-bra-size-calculator')) {
      const resBox = document.getElementById('minimizerResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'minimizer_support', 'Lateral Projection Trim');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5g. Flared Ribs & Wide Ribcage Bra Calculator
    if (path.includes('/tools/flared-ribs-wide-ribcage-bra-calculator')) {
      const resBox = document.getElementById('flaredResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'flared_ribs_comfort', 'Ribcage Pressure Relief');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 5h. Pilates & Yoga Sports Bra Calculator
    if (path.includes('/tools/pilates-yoga-sports-bra-calculator')) {
      const resBox = document.getElementById('pilatesResult');
      if (resBox) {
        const update = () => {
          renderBucket(resBox, 'pilates_yoga_bra', 'Studio Mobility Fit');
        };
        new MutationObserver(update).observe(resBox, { childList: true, subtree: true });
        setTimeout(update, 120);
      }
      return;
    }

    // 6. Homepage main Bra Size Calculator (#size-result / #size-us)
    const sizeResult = document.getElementById('size-result');
    const sizeUs = document.getElementById('size-us');
    if (sizeResult && sizeUs) {
      const updateHome = () => {
        if (sizeResult.hidden) return;
        const label = (sizeUs.textContent || '').trim().toUpperCase();
        if (!/^\d{2}[A-Z]+$/.test(label)) return;
        const cup = label.replace(/^\d{2}/, '');
        const heavyCups = ['D', 'DD', 'DDD', 'E', 'F', 'G', 'H', 'I', 'J'];
        const bucket = heavyCups.includes(cup) ? 'heavy_bust_support' : 'balanced_everyday_support';
        renderBucket(sizeResult, bucket, `Size ${label}`);
      };
      new MutationObserver(updateHome).observe(sizeResult, { attributes: true, childList: true, subtree: true });
      setTimeout(updateHome, 160);
      return;
    }

    // 7. All 12 /brands/* calculators ([data-brand-calc])
    const brandCalc = document.querySelector('[data-brand-calc]');
    if (brandCalc) {
      const brandSlug = (brandCalc.getAttribute('data-brand-calc') || '').toLowerCase();
      const brandBucketMap = {
        panache: ['shape_projected_narrow', 'Panache UK Deep-Cup Fit'],
        freya: ['shape_projected_narrow', 'Freya UK Projected Fit'],
        elomi: ['heavy_bust_support', 'Elomi Full-Bust Support'],
        wacoal: ['heavy_bust_support', 'Wacoal Structured Support'],
        chantelle: ['shape_fuller_below', 'Chantelle French Atelier Fit'],
        natori: ['shape_shallow_wide', 'Natori Shallow & Wide-Root Fit'],
        thirdlove: ['balanced_everyday_support', 'ThirdLove Half-Cup & Everyday Fit'],
        skims: ['balanced_everyday_support', 'Skims Smooth Everyday Fit'],
        'victorias-secret': ['balanced_everyday_support', "Victoria's Secret Fit Match"],
        aerie: ['shape_shallow_wide', 'Aerie Wireless & Demi Fit'],
        'savage-x-fenty': ['balanced_everyday_support', 'Savage X Fenty Fit Match'],
        lululemon: ['sports_high_impact', 'Lululemon Athletic Support']
      };
      const [bucket, label] = brandBucketMap[brandSlug] || ['balanced_everyday_support', 'Brand Fit Match'];
      renderBucket(brandCalc, bucket, label);
      return;
    }

    // 8. Bra Size Comparison Visualizer ([data-bra-visualizer])
    const viz = document.querySelector('[data-bra-visualizer]');
    if (viz) {
      renderBucket(viz, 'heavy_bust_support', 'Cup Depth & Support Comparison');
      return;
    }

    // 9. Commercial Ergonomics Buyer Guides ([data-pain-point-bucket])
    const guideAnchor = document.querySelector('[data-pain-point-bucket]');
    if (guideAnchor) {
      const bucket = guideAnchor.getAttribute('data-pain-point-bucket');
      const label = guideAnchor.getAttribute('data-pain-point-label') || 'Ergonomic Buyer Guide';
      if (bucket) renderBucket(guideAnchor, bucket, label);
    }
  }

  window.__bcPainPointCards = { renderBucket };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
