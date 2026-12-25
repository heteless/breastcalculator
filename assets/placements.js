/* Manual units only. Never request, refresh or retry a slot on resize. */
(() => {
  'use strict';
  if (window.__bcPlacements) return;
  const mode = document.documentElement.dataset.adMode;
  if (mode !== 'production' || !['breastcalculator.com','www.breastcalculator.com'].includes(location.hostname)) return;
  const client = document.currentScript?.dataset?.client || 'ca-pub-7388117485013143';
  const schedule = window.requestIdleCallback
    ? fn => window.requestIdleCallback(fn, { timeout: 1500 })
    : fn => setTimeout(fn, 150);
  schedule(() => {
  const spaces = [...document.querySelectorAll('aside[data-ad-slot]')];
  if (!spaces.length || window.__bcPlacements) return;
  window.__bcPlacements = true;
  let enabled = false;
  let personalized = window.__bcAdsMode === 'personalized';
  let library;
  const retired = new WeakSet();
  const pending = new WeakSet();
  function syncPrivacyFlag() {
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.requestNonPersonalizedAds = personalized ? 0 : 1;
  }
  // Let an already visible empty unit leave the viewport before collapsing
  // it. Avoid removing a large block above the reader's scroll position.
  const vacancy = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting || entry.boundingClientRect.top < 0) continue;
      entry.target.hidden = true;
      vacancy.unobserve(entry.target);
    }
  }) : null;
  function release(space) {
    retired.add(space);
    near?.unobserve(space);
    const top = space.getBoundingClientRect().top;
    if (top >= innerHeight) space.hidden = true;
    else {
      space.classList.add('bc-vacant');
      vacancy?.observe(space);
    }
  }
  function provider() {
    syncPrivacyFlag();
    const existing = document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]');
    if (existing) {
      if (!library) library = Promise.resolve();
      return library;
    }
    if (!library) library = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    return library;
  }
  function railFits() {
    const wide = document.body.classList.contains('home-page') || document.body.classList.contains('library-page');
    return window.innerWidth >= (wide ? 1360 : 1140);
  }
  function minWidthFor(space) {
    return space.dataset.layout === 'rail' ? 150 : 250;
  }
  function eligible(space) {
    if (space.dataset.layout === 'rail') return railFits();
    return space.parentElement && space.parentElement.clientWidth >= 250;
  }
  for (const space of spaces) {
    const closeBtn = space.querySelector('[data-ad-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        retired.add(space);
        near?.unobserve(space);
        vacancy?.unobserve(space);
        space.hidden = true;
      });
    }
  }
  async function request(space) {
    const minW = minWidthFor(space);
    if (!enabled || pending.has(space) || retired.has(space) ||
        space.hidden || space.clientWidth < minW) return;
    pending.add(space);
    near?.unobserve(space);
    try {
      await provider();
      if (!enabled || space.hidden || space.clientWidth < minW) {
        pending.delete(space);
        if (enabled && !retired.has(space)) near?.observe(space);
        return;
      }
      const unit = document.createElement('ins');
      unit.className = 'adsbygoogle';
      unit.dataset.adClient = client;
      unit.dataset.adSlot = space.dataset.adSlot;
      if (space.dataset.layout === 'article') {
        unit.style.cssText = 'display:block;text-align:center';
        unit.dataset.adFormat = 'fluid';
        unit.dataset.adLayout = 'in-article';
      } else if (space.dataset.layout === 'rail') {
        const railHeight = window.innerHeight >= 760 ? 600 : 300;
        unit.style.cssText = 'display:block;width:160px;height:' + railHeight + 'px';
      } else {
        unit.style.cssText = 'display:block';
        unit.dataset.adFormat = 'auto';
        unit.dataset.fullWidthResponsive = 'true';
      }
      const status = new MutationObserver(() => {
        const value = unit.dataset.adStatus;
        if (!value) return;
        status.disconnect();
        if (value === 'unfilled') release(space);
      });
      status.observe(unit, {attributes:true, attributeFilter:['data-ad-status']});
      space.append(unit);
      syncPrivacyFlag();
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      release(space);
    }
  }
  const near = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) request(entry.target);
  }, {rootMargin:'1400px 0px'}) : null;

  let engaged = false;
  let pendingEnable = false;
  function markEngaged() {
    if (engaged) return;
    engaged = true;
    if (pendingEnable) {
      pendingEnable = false;
      activateSlots();
    }
  }
  ['pointerdown', 'touchstart', 'keydown', 'scroll', 'mousemove'].forEach(ev => {
    window.addEventListener(ev, markEngaged, { once: true, passive: true });
  });
  window.addEventListener('load', () => { setTimeout(markEngaged, 7500); }, { once: true });

  function activateSlots() {
    if (!enabled) return;
    provider().catch(() => {});
    for (const space of spaces) {
      if (retired.has(space) || space.querySelector('ins') || !eligible(space)) continue;
      space.hidden = false;
      if (space.dataset.layout === 'rail') request(space);
      else if (near) near.observe(space);
      else request(space);
    }
  }

  function setEnabled(allowed) {
    if (allowed === enabled) return;
    enabled = allowed;
    if (!enabled) {
      pendingEnable = false;
      near?.disconnect();
      for (const space of spaces) {
        const unit = space.querySelector('ins');
        if (unit) {
          // Discard a mounted frame on revocation. Never request that slot again
          // in this document, even if the visitor later changes their choice.
          retired.add(space);
          unit.remove();
        }
        vacancy?.unobserve(space);
        space.hidden = true;
      }
      return;
    }
    if (engaged) activateSlots();
    else pendingEnable = true;
  }
  window.addEventListener('bc:consent', e => {
    if (typeof e.detail?.personalized === 'boolean') {
      personalized = e.detail.personalized;
      if (enabled) syncPrivacyFlag();
    } else if (e.detail?.mode) {
      personalized = e.detail.mode === 'personalized';
      if (enabled) syncPrivacyFlag();
    }
    if (typeof e.detail?.accepted === 'boolean') setEnabled(e.detail.accepted);
  });
  setEnabled(window.__bcAdsAllowed === true);
  });
})();
