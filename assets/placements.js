/* Manual units only. Never request, refresh or retry a slot on resize. */
(() => {
  'use strict';
  const spaces = [...document.querySelectorAll('aside[data-ad-slot]')];
  if (!spaces.length || window.__bcPlacements) return;
  window.__bcPlacements = true;
  const mode = document.documentElement.dataset.adMode;
  if (mode !== 'production' || !['breastcalculator.com','www.breastcalculator.com'].includes(location.hostname)) return;
  const client = document.currentScript.dataset.client;
  let enabled = false;
  let library;
  const retired = new WeakSet();
  const pending = new WeakSet();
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
  async function request(space) {
    if (!enabled || pending.has(space) || retired.has(space) ||
        space.hidden || space.clientWidth < 250) return;
    pending.add(space);
    near?.unobserve(space);
    try {
      await provider();
      if (!enabled || space.hidden || space.clientWidth < 250) {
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
      } else {
        unit.style.cssText = 'display:block;width:100%;height:100px';
      }
      const status = new MutationObserver(() => {
        const value = unit.dataset.adStatus;
        if (!value) return;
        status.disconnect();
        if (value === 'unfilled') release(space);
      });
      status.observe(unit, {attributes:true, attributeFilter:['data-ad-status']});
      space.append(unit);
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      release(space);
    }
  }
  const near = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) request(entry.target);
  }, {rootMargin:'450px 0px'}) : null;

  function setEnabled(allowed) {
    if (allowed === enabled) return;
    enabled = allowed;
    if (!enabled) {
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
    for (const space of spaces) {
      if (retired.has(space) || space.querySelector('ins') || space.parentElement.clientWidth < 250) continue;
      space.hidden = false;
      if (near) near.observe(space);
      else request(space);
    }
  }
  window.addEventListener('bc:consent', e => {
    if (typeof e.detail?.accepted === 'boolean') setEnabled(e.detail.accepted);
  });
  setEnabled(window.__bcAdsAllowed === true);
})();
