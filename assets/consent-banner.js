/* consent-banner.js
 * Lightweight GDPR / CCPA cookie consent banner for breastcalculator.com.
 * - Pure vanilla JS, zero dependencies
 * - Fixed at the bottom of the viewport (z-index 9999)
 * - Three actions: Accept All, Reject All, Settings
 * - Persists choice in a first-party cookie (cookieConsent) + mirrors to localStorage
 * - Hides permanently once a choice is made
 * - Reusable across every page; just include with <script src="/assets/consent-banner.js" defer></script>
 */
(function () {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__bcConsentBannerLoaded) return;
  window.__bcConsentBannerLoaded = true;

  var CONSENT_COOKIE = 'cookieConsent';
  var CONSENT_LS = 'bc_consent';
  var REGION_SS = 'bc_region_v1';
  var COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

  function hasGpc() {
    try { return navigator.globalPrivacyControl === true; } catch (e) { return false; }
  }

  function getCookie(name) {
    var nameEq = name + '=';
    var parts = document.cookie ? document.cookie.split(';') : [];
    for (var i = 0; i < parts.length; i++) {
      var c = parts[i].replace(/^\s+/, '');
      if (c.indexOf(nameEq) === 0) {
        return decodeURIComponent(c.substring(nameEq.length));
      }
    }
    return null;
  }

  function setCookie(name, value, maxAge) {
    var v = encodeURIComponent(value);
    var parts = [
      name + '=' + v,
      'path=/',
      'max-age=' + maxAge,
      'SameSite=Lax'
    ];
    try {
      if (location.protocol === 'https:') parts.push('Secure');
    } catch (e) {}
    document.cookie = parts.join('; ');
  }

  function applyAnalytics(allowed) {
    const template = document.getElementById('bc-pvuv');
    if (!template) return;
    if (typeof window.pvuv === 'function') {
      window.pvuv('consent', allowed ? 'granted' : 'denied');
      return;
    }
    if (!allowed || document.getElementById('bc-pvuv-live')) return;
    const source = template.content.querySelector('script');
    if (!source) return;
    const script = document.createElement('script');
    script.id = 'bc-pvuv-live';
    script.defer = true;
    script.dataset.site = source.dataset.site;
    script.dataset.api = source.dataset.api;
    script.src = source.src;
    script.onerror = () => script.remove();
    document.head.appendChild(script);
  }

  // 只统计已授权的页面类别；不保存网址、尺码、围度或点击文本。
  let measuring = false;
  function category(path) {
    if (path === '/' || path === '/bra-size-calculator/') return 'calculator';
    if (path.startsWith('/bra-size-pairs/') || path.startsWith('/bra-size-guide/compare/')) return 'comparison';
    if (path.startsWith('/bra-size-guide/')) return 'size_guide';
    if (path.startsWith('/tools/')) return 'tool';
    if (['article','articles','guide','specials','wellness'].includes(path.split('/')[1])) return 'reading';
    return '';
  }
  const pageType = category(location.pathname);
  let recordedView = false;
  function reportJourney(event,from,to) {
    if (from && to && typeof window.gtag === 'function') {
      window.gtag('event',event,{from_type:from,to_type:to,page_location:location.origin+'/',page_referrer:'',page_title:pageType});
    }
  }
  document.addEventListener('click', event => {
    if (!measuring || !pageType || event.defaultPrevented) return;
    const link = event.target.closest?.('main a[href]');
    if (!link || link.origin !== location.origin || link.pathname === location.pathname) return;
    reportJourney('internal_link_click',pageType,category(link.pathname));
  });

  function applyState(opts) {
    const ads = Boolean(opts && opts.ads);
    const analytics = Boolean(opts && opts.analytics);
    const personalized = Boolean(ads && opts && opts.personalized && !hasGpc());
    const mode = !ads ? 'off' : (personalized ? 'personalized' : 'npa');
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: ads ? 'granted' : 'denied',
        ad_user_data: personalized ? 'granted' : 'denied',
        ad_personalization: personalized ? 'granted' : 'denied',
        analytics_storage: analytics ? 'granted' : 'denied'
      });
    }
    measuring = analytics;
    if (measuring && pageType && !recordedView) {
      recordedView = true;
      reportJourney('content_view', pageType, pageType);
    }
    window.__bcAdsMode = mode;
    window.__bcAdsAllowed = ads;
    window.dispatchEvent(new CustomEvent('bc:consent', {
      detail: { accepted: ads, personalized, analytics, mode }
    }));
    applyAnalytics(analytics);
  }

  function apply(value) {
    const ads = value === 'true' || value === 'ads';
    const analytics = value === 'true' || value === 'analytics';
    applyState({ ads, personalized: ads && !hasGpc(), analytics });
  }

  function detectRegion() {
    try {
      const cached = sessionStorage.getItem(REGION_SS);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed.eea === 'boolean') return Promise.resolve(parsed);
      }
    } catch {}
    if (typeof fetch !== 'function') return Promise.resolve({ eea: true, country: 'XX', fallback: true });
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
    return fetch('/api/region', {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined
    }).then(res => {
      if (!res.ok) throw new Error('region ' + res.status);
      return res.json();
    }).then(data => {
      if (!data || typeof data.eea !== 'boolean') throw new Error('invalid region');
      const region = { eea: data.eea, country: String(data.country || 'XX') };
      try { sessionStorage.setItem(REGION_SS, JSON.stringify(region)); } catch {}
      return region;
    }).catch(() => ({ eea: true, country: 'XX', fallback: true }))
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  let tcfBound = false;
  function bindTcfCmp() {
    if (tcfBound) return true;
    if (typeof window.__tcfapi !== 'function') return false;
    tcfBound = true;
    // Remove fallback banner immediately if Google Funding Choices CMP takes over.
    removeBanner();
    document.body.classList.remove('bc-cb-shown');
    try {
      window.__tcfapi('addEventListener', 2, function (tcData, ok) {
        if (!ok || !tcData || readExisting()) return;
        if (tcData.gdprApplies === false) {
          applyState({ ads: true, personalized: !hasGpc(), analytics: true });
          return;
        }
        if (tcData.eventStatus === 'tcloaded' || tcData.eventStatus === 'useractioncomplete') {
          var p = (tcData.purpose && tcData.purpose.consents) || {};
          var adsOk = p[1] === true && p[2] === true;
          var personalOk = adsOk && p[3] === true && p[4] === true;
          var analyticsOk = p[1] === true && (p[8] === true || p[7] === true || p[10] === true || adsOk);
          applyState({ ads: adsOk, personalized: personalOk, analytics: analyticsOk });
        }
      });
      return true;
    } catch {
      return false;
    }
  }

  function watchGoogleCmp() {
    if (bindTcfCmp()) return;
    if (typeof MutationObserver !== 'function' || !document.body) return;
    const obs = new MutationObserver(() => {
      if (typeof window.__tcfapi === 'function' || document.querySelector('.fc-consent-root')) {
        bindTcfCmp();
        removeBanner();
        document.body.classList.remove('bc-cb-shown');
        obs.disconnect();
      }
    });
    obs.observe(document.body, { childList: true });
    setTimeout(() => obs.disconnect(), 8000);
  }

  function persist(value) {
    try { setCookie(CONSENT_COOKIE, value, COOKIE_MAX_AGE); } catch {}
    try { localStorage.setItem(CONSENT_LS, value); } catch {}
    apply(value);
  }

  function readExisting() {
    try {
      const stored = getCookie(CONSENT_COOKIE) || localStorage.getItem(CONSENT_LS);
      if (['true','false','ads','analytics'].includes(stored)) return stored;
      const legacy = getCookie('bc_consent') || localStorage.getItem('bcConsent');
      if (legacy === 'essential' || legacy === 'rejected' || legacy === 'false') return 'false';
      // The old "all" option could indicate analytics alone. Ask again for ads.
    } catch {}
    return null;
  }

  function removeBanner() {
    var el = document.getElementById('bc-cookie-banner');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function injectStyles() {
    if (document.getElementById('bc-cookie-banner-styles')) return;
    var css = [
      '#bc-cookie-banner{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#fdf8f5;border-top:1px solid #e8ddd0;font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#3a2f25;box-shadow:0 -4px 18px rgba(91,70,54,.08);}',
      '#bc-cookie-banner .bc-cb-inner{max-width:1100px;margin:0 auto;padding:14px 18px;display:flex;flex-direction:column;gap:12px;align-items:stretch;}',
      '@media (min-width:720px){#bc-cookie-banner .bc-cb-inner{flex-direction:row;align-items:center;gap:20px;}}',
      '#bc-cookie-banner .bc-cb-text{font-size:13.5px;line-height:1.55;color:#5b4636;flex:1 1 auto;min-width:0;}',
      '#bc-cookie-banner .bc-cb-text a{color:#7a6455;text-decoration:underline;text-underline-offset:3px;}',
      '#bc-cookie-banner .bc-cb-text a:hover{color:#6b5344;}',
      '#bc-cookie-banner .bc-cb-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;flex:0 0 auto;}',
      '#bc-cookie-banner button{font-family:inherit;font-size:13px;line-height:1;padding:9px 16px;border-radius:6px;cursor:pointer;transition:background .2s ease,color .2s ease,border-color .2s ease;min-height:36px;}',
      '#bc-cookie-banner .bc-cb-reject,#bc-cookie-banner .bc-cb-settings{background:transparent;border:1px solid #d8c8b6;color:#7a6455;}',
      '#bc-cookie-banner .bc-cb-reject:hover,#bc-cookie-banner .bc-cb-settings:hover{background:#f4e3d7;border-color:#7a6455;color:#6b5344;}',
      '#bc-cookie-banner .bc-cb-accept{background:#8f4a53;border:1px solid #8f4a53;color:#fff;font-weight:600;}',
      '#bc-cookie-banner .bc-cb-accept:hover{background:#743942;border-color:#743942;}',
      '#bc-cookie-banner .bc-options label{display:inline-block;white-space:nowrap;font-size:14px;padding:8px 4px;}',
      '#bc-cookie-banner .bc-options input{width:16px;height:16px;vertical-align:middle;accent-color:#8f4a53;}',
      '#bc-cookie-banner .bc-cb-text{margin:0;}#bc-cookie-banner .bc-cb-accept{font-weight:500;}',
      '#bc-cookie-banner{max-height:85dvh;overflow-y:auto;padding-bottom:env(safe-area-inset-bottom);}',
      '@media(max-width:719px){#bc-cookie-banner .bc-cb-inner{gap:6px;padding:10px 12px;}#bc-cookie-banner .bc-cb-actions{gap:6px;}#bc-cookie-banner button{flex:1;padding:8px 2px;min-height:40px;}}',
      'body.bc-cb-shown{padding-bottom:150px;}'
    ].join('');
    var style = document.createElement('style');
    style.id = 'bc-cookie-banner-styles';
    style.appendChild(document.createTextNode(css));
    document.head.appendChild(style);
  }

  function showBanner() {
    if (document.getElementById('bc-cookie-banner')) return;
    injectStyles();

    var banner = document.createElement('div');
    banner.id = 'bc-cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML = [
      '<div class="bc-cb-inner">',
      '  <p class="bc-cb-text">',
      '    Optional cookies help measure visits and personalize ads.',
      '    <a href="/privacy/">Privacy Policy</a>',
      '  </p>',
      '  <div class="bc-options" hidden><label><input type="checkbox" name="analytics"> Analytics</label> <label><input type="checkbox" name="ads"> Advertising</label></div>',
      '  <div class="bc-cb-actions">',
      '    <button type="button" class="bc-cb-reject" data-bc-cb="reject">Reject All</button>',
      '    <button type="button" class="bc-cb-settings" data-bc-cb="settings">Settings</button>',
      '    <button type="button" class="bc-cb-accept" data-bc-cb="accept">Accept All</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(banner);
    document.body.classList.add('bc-cb-shown');

    banner.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute) return;
      var action = t.getAttribute('data-bc-cb');
      if (!action) return;
      if (action === 'accept') {
        persist('true');
        removeBanner();
        document.body.classList.remove('bc-cb-shown');
      } else if (action === 'reject') {
        persist('false');
        removeBanner();
        document.body.classList.remove('bc-cb-shown');
      } else if (action === 'settings') {
        var options = banner.querySelector('.bc-options');
        var prefs = readExisting();
        options.hidden = false;
        options.querySelector('[name="ads"]').checked = prefs ? (prefs === 'true' || prefs === 'ads') : (window.__bcAdsAllowed === true);
        options.querySelector('[name="analytics"]').checked = prefs === 'true' || prefs === 'analytics';
        t.textContent = 'Save';
        t.setAttribute('data-bc-cb','save');
      } else if (action === 'save') {
        const ads = banner.querySelector('[name="ads"]').checked;
        const analytics = banner.querySelector('[name="analytics"]').checked;
        persist(ads ? (analytics ? 'true' : 'ads') : (analytics ? 'analytics' : 'false'));
        removeBanner();
        document.body.classList.remove('bc-cb-shown');
      }
    });
  }

  function init() {
    const existing = readExisting();
    if (existing) {
      apply(existing);
    } else if (!bindTcfCmp()) {
      watchGoogleCmp();
      detectRegion().then(region => {
        if (readExisting() || bindTcfCmp() || document.querySelector('.fc-consent-root')) return;
        if (region && region.eea === false) {
          applyState({ ads: true, personalized: !hasGpc(), analytics: true });
        } else {
          // Give async Google Funding Choices CMP a short window to attach before
          // showing our fallback EEA banner, preventing double consent dialogs.
          setTimeout(() => {
            if (readExisting() || bindTcfCmp() || document.querySelector('.fc-consent-root')) return;
            showBanner();
          }, 550);
        }
      });
    }
    if (measuring && pageType) {
      if (document.referrer && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
        const ref = new URL(document.referrer);
        if (ref.origin === location.origin && ref.pathname !== location.pathname) {
          reportJourney('internal_arrival',category(ref.pathname),pageType);
        }
      }
    }
    document.querySelectorAll('[data-bc-preferences]').forEach(button => {
      button.addEventListener('click', () => {
        showBanner();
        const banner = document.getElementById('bc-cookie-banner');
        if (banner.querySelector('.bc-options').hidden) banner.querySelector('[data-bc-cb=settings]').click();
        banner.querySelector('input').focus();
      });
    });
    window.addEventListener('storage', event => {
      if (event.key !== CONSENT_LS) return;
      apply(event.newValue || 'false');
      removeBanner();
      document.body.classList.remove('bc-cb-shown');
      if (!event.newValue) showBanner();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
