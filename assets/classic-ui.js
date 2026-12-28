/* classic-ui.js
 * 微交互：Header 滚动毛玻璃、drawer body 锁滚动。
 * 纯 vanilla JS，可重复加载。
 */
(function () {
  'use strict';
  if (window.__bcClassicUiLoaded) return;
  window.__bcClassicUiLoaded = true;

  // ── Header 滚动毛玻璃 ──────────────────────────────────────────────
  function initHeaderScroll() {
    var navbar = document.querySelector('.classic-navbar') || document.querySelector('.navbar');
    if (!navbar) return;
    var threshold = 10;
    var lastState = false;
    function onScroll() {
      var scrolled = window.scrollY || window.pageYOffset || 0;
      var next = scrolled > threshold;
      if (next === lastState) return;
      lastState = next;
      if (next) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Drawer 锁滚动 ──────────────────────────────────────────────────
  function initDrawerLock() {
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t) return;
      // 兼容各种 toggle 选择器
      var toggle = t.closest && t.closest('.nav-toggle, [data-drawer-toggle], #menuToggle, button[aria-controls="drawer"]');
      if (toggle) {
        // 等框架添加 .open 后再加 body class
        setTimeout(function () {
          var open = document.querySelector('.drawer.open, .drawer.is-open');
          if (open) document.body.classList.add('drawer-open');
        }, 50);
      }
      var closer = t.closest && t.closest('.drawer-close, [data-drawer-close]');
      if (closer) {
        document.body.classList.remove('drawer-open');
      }
    });
    // 观察 drawer 状态变化
    if (typeof MutationObserver !== 'undefined') {
      var drawer = document.querySelector('.drawer');
      if (drawer) {
        var syncDrawerState = function () {
          var isOpen = drawer.classList.contains('open') || drawer.classList.contains('is-open');
          document.body.classList.toggle('drawer-open', isOpen);
          drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        };
        syncDrawerState();
        new MutationObserver(syncDrawerState).observe(drawer, { attributes: true, attributeFilter: ['class'] });
      }
      var overlay = document.querySelector('.drawer-overlay');
      if (overlay) {
        overlay.addEventListener('click', function () {
          document.body.classList.remove('drawer-open');
        });
      }
    }
  }

  // ── Header 下拉菜单：click 切换 + 外部点击关闭 + Esc 关闭 ───────────
  function initNavDropdowns() {
    var navbar = document.querySelector('.classic-navbar') || document.querySelector('.navbar');
    if (!navbar) return;
    var categories = navbar.querySelectorAll('.nav-category');
    if (!categories.length) return;

    function closeAll(except) {
      for (var i = 0; i < categories.length; i++) {
        var cat = categories[i];
        if (cat === except) continue;
        cat.classList.remove('is-open');
        var lbl = cat.querySelector('.nav-label');
        if (lbl) lbl.setAttribute('aria-expanded', 'false');
      }
    }

    // 点击 label：切换 open 状态
    navbar.addEventListener('click', function (ev) {
      var lbl = ev.target.closest && ev.target.closest('.nav-label');
      if (!lbl || !navbar.contains(lbl)) return;
      // 仅在桌面端 (≥1024px) 启用 click toggle
      if (window.matchMedia && !window.matchMedia('(min-width: 1024px)').matches) return;
      ev.preventDefault();
      var cat = lbl.closest('.nav-category');
      if (!cat) return;
      var willOpen = !cat.classList.contains('is-open');
      closeAll(cat);
      cat.classList.toggle('is-open', willOpen);
      lbl.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    // 外部点击关闭
    document.addEventListener('click', function (ev) {
      if (!navbar.contains(ev.target)) {
        closeAll(null);
      }
    });

    // Esc 关闭
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeAll(null);
    });

    // 鼠标离开整个 nav-categories 区域 100ms 后关闭（防误触）
    var hoverTimer = null;
    var navCats = navbar.querySelector('.nav-categories');
    if (navCats) {
      navCats.addEventListener('mouseleave', function () {
        clearTimeout(hoverTimer);
        hoverTimer = setTimeout(function () { closeAll(null); }, 120);
      });
      navCats.addEventListener('mouseenter', function () {
        clearTimeout(hoverTimer);
      });
    }
  }

  // ── 导航高亮：按当前路径给匹配 nav 链接加 is-active ───────────────────
  function initNavHighlight() {
    var navbar = document.querySelector('.classic-navbar') || document.querySelector('.navbar');
    if (!navbar) return;
    var links = navbar.querySelectorAll('a[href]');
    if (!links.length) return;
    var path = (window.location.pathname || '/').replace(/\/$/, '');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) continue;
      var hrefPath = href.replace(/\/$/, '');
      if (hrefPath === path || (path === '' && hrefPath === '/') || (path !== '' && hrefPath !== '' && path.indexOf(hrefPath) === 0)) {
        a.classList.add('is-active');
        a.setAttribute('aria-current', 'page');
      } else {
        a.classList.remove('is-active');
        a.removeAttribute('aria-current');
      }
    }
  }

  // ── Back to top button (global, all pages) ──────────────────────
  function initBackToTop() {
    var b = document.getElementById('footerBackToTop');
    if (!b) return;
    var show = function () {
      b.classList.toggle('bc-back-to-top-visible', window.scrollY > 600);
    };
    window.addEventListener('scroll', show, { passive: true });
    show();
    b.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Initialization deferred to idle callback to keep initial load TBT near zero
  function init() {
    initHeaderScroll();
    initDrawerLock();
    initNavDropdowns();
    initNavHighlight();
    initBackToTop();
  }
  function scheduleInit() {
    if (window.requestIdleCallback) window.requestIdleCallback(init, { timeout: 1200 });
    else setTimeout(init, 120);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleInit);
  } else {
    scheduleInit();
  }
})();
