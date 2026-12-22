/* Universal Parisian Atelier progressive enhancement for native <select> controls.
 * - Binary (2-option) selects become velvety gliding segmented pill switches.
 * - Multi-option (3+ options) selects become a cream floating popover on desktop
 *   and a thumb-friendly rounded bottom sheet on mobile (<=640px).
 * - Original <select> stays in the DOM and stays 100% synced for all calculator JS.
 * - Pure createElement/textContent (100% Trusted Types CSP compliant).
 */
(() => {
  'use strict';
  if (window.__bcAtelierControls) return;
  window.__bcAtelierControls = true;

  const SHORT_LABELS = new Map([
    ['inches', 'in'],
    ['inches (in)', 'in'],
    ['imperial (in)', 'in'],
    ['imperial (inches)', 'in'],
    ['centimeters', 'cm'],
    ['centimeters (cm)', 'cm'],
    ['metric (cm)', 'cm'],
    ['metric (centimeters)', 'cm'],
    ['parallel ribcage', 'Parallel'],
    ['broader upper torso', 'Broader'],
    ['standard (2-step)', '2-Step'],
    ['precision (6-step)', '6-Step']
  ]);

  function shortLabel(text) {
    const clean = (text || '').trim();
    return SHORT_LABELS.get(clean.toLowerCase()) || clean;
  }

  function makeIcon(paths, size = 16) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    for (const d of paths) {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  }

  let activeMenu = null;
  function closeActiveMenu(restoreFocus) {
    if (!activeMenu) return;
    const { overlay, trigger, onKey, onScroll, onResize } = activeMenu;
    activeMenu = null;
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('scroll', onScroll, true);
    window.removeEventListener('resize', onResize);
    overlay.remove();
    if (restoreFocus && trigger.isConnected) trigger.focus();
  }

  function getLabelFor(sel) {
    if (sel.id) {
      const lbl = document.querySelector('label[for="' + CSS.escape(sel.id) + '"]');
      if (lbl) return lbl.textContent.replace(/\(optional\)/i, '').trim();
    }
    const field = sel.closest('.calc-field, .form-group, .bc-pm-field, label');
    const innerLbl = field?.querySelector('label');
    if (innerLbl) return innerLbl.textContent.replace(/\(optional\)/i, '').trim();
    return sel.getAttribute('aria-label') || 'Choose an option';
  }

  function hideNative(sel) {
    sel.classList.add('bc-atelier-native');
    sel.setAttribute('aria-hidden', 'true');
    sel.tabIndex = -1;
  }

  function upgradeBinary(sel) {
    const opts = Array.from(sel.options);
    if (opts.length !== 2) return false;
    const labels = opts.map(o => shortLabel(o.textContent));
    const longLabels = labels.some(l => l.length > 12);
    if (longLabels) return false;

    const wrap = document.createElement('div');
    wrap.className = 'bc-atelier-seg';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', getLabelFor(sel));
    wrap.dataset.segIndex = String(Math.max(0, sel.selectedIndex));

    const compact = labels.every(l => l.length <= 4);
    if (compact) wrap.classList.add('is-compact');

    const thumb = document.createElement('span');
    thumb.className = 'bc-atelier-seg-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    wrap.appendChild(thumb);

    const btns = opts.map((opt, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-atelier-ctrl', '');
      b.setAttribute('aria-label', opt.textContent.trim());
      b.textContent = labels[idx];
      b.setAttribute('aria-pressed', String(sel.selectedIndex === idx));
      b.addEventListener('click', () => {
        if (sel.selectedIndex === idx) return;
        sel.value = opt.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
      });
      wrap.appendChild(b);
      return b;
    });

    function sync() {
      const idx = Math.max(0, sel.selectedIndex);
      wrap.dataset.segIndex = String(idx);
      btns.forEach((b, i) => b.setAttribute('aria-pressed', String(i === idx)));
    }

    sel.parentNode.insertBefore(wrap, sel);
    hideNative(sel);
    sel.addEventListener('change', sync);
    return true;
  }

  function upgradeSelectMenu(sel) {
    const wrap = document.createElement('div');
    wrap.className = 'bc-atelier-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'bc-atelier-trigger';
    trigger.setAttribute('data-atelier-ctrl', '');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const textSpan = document.createElement('span');
    textSpan.className = 'bc-atelier-trigger-text';
    const chev = makeIcon(['M6 9l6 6 6-6'], 16);
    chev.classList.add('bc-atelier-chev');

    trigger.appendChild(textSpan);
    trigger.appendChild(chev);
    wrap.appendChild(trigger);

    function syncTrigger() {
      const cur = sel.options[sel.selectedIndex];
      const valText = cur ? cur.textContent.trim() : 'Select';
      textSpan.textContent = valText;
      trigger.classList.toggle('is-placeholder', !cur || cur.value === '');
    }

    function openMenu() {
      if (activeMenu?.trigger === trigger) {
        closeActiveMenu(true);
        return;
      }
      closeActiveMenu(false);

      const isMobile = window.innerWidth <= 640;
      const overlay = document.createElement('div');
      overlay.className = isMobile ? 'bc-atelier-backdrop is-sheet' : 'bc-atelier-backdrop is-popover';

      const panel = document.createElement('div');
      panel.className = 'bc-atelier-menu';
      panel.setAttribute('role', 'listbox');
      panel.setAttribute('aria-label', getLabelFor(sel));

      if (isMobile) {
        const grab = document.createElement('div');
        grab.className = 'bc-atelier-grab';
        grab.setAttribute('aria-hidden', 'true');
        panel.appendChild(grab);

        const head = document.createElement('div');
        head.className = 'bc-atelier-sheet-head';
        const title = document.createElement('span');
        title.textContent = getLabelFor(sel);
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'bc-atelier-sheet-close';
        closeBtn.setAttribute('data-atelier-ctrl', '');
        closeBtn.setAttribute('aria-label', 'Close menu');
        closeBtn.textContent = '×';
        closeBtn.addEventListener('click', () => closeActiveMenu(true));
        head.appendChild(title);
        head.appendChild(closeBtn);
        panel.appendChild(head);
      }

      const list = document.createElement('div');
      list.className = 'bc-atelier-list';

      let searchInput = null;
      let emptyNote = null;
      const groupRows = [];
      const optionEntries = [];

      if (sel.options.length >= 10) {
        const searchWrap = document.createElement('div');
        searchWrap.className = 'bc-atelier-search-wrap';
        searchInput = document.createElement('input');
        searchInput.type = 'search';
        searchInput.className = 'bc-atelier-search';
        searchInput.placeholder = 'Search options\u2026';
        searchInput.setAttribute('aria-label', 'Filter ' + getLabelFor(sel));
        searchInput.setAttribute('autocomplete', 'off');
        searchInput.setAttribute('spellcheck', 'false');
        searchWrap.appendChild(searchInput);
        panel.appendChild(searchWrap);
      }

      let selectedRow = null;
      const optionButtons = [];

      function addOptionRow(opt, groupEl) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bc-atelier-opt';
        btn.setAttribute('data-atelier-ctrl', '');
        btn.setAttribute('role', 'option');
        const active = opt.index === sel.selectedIndex;
        btn.setAttribute('aria-selected', String(active));
        if (opt.disabled) btn.disabled = true;

        const lbl = document.createElement('span');
        lbl.className = 'bc-atelier-opt-text';
        lbl.textContent = opt.textContent.trim();
        btn.appendChild(lbl);

        if (active) {
          const check = makeIcon(['M5 12.5l4.2 4.2L19 7'], 15);
          check.classList.add('bc-atelier-check');
          btn.appendChild(check);
          selectedRow = btn;
        }

        btn.addEventListener('click', () => {
          if (opt.disabled) return;
          sel.selectedIndex = opt.index;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          syncTrigger();
          closeActiveMenu(true);
        });
        list.appendChild(btn);
        optionButtons.push(btn);
        optionEntries.push({ btn, text: opt.textContent.trim().toLowerCase(), groupEl });
      }

      for (const child of sel.children) {
        if (child.tagName === 'OPTGROUP') {
          const grpLbl = document.createElement('div');
          grpLbl.className = 'bc-atelier-group';
          grpLbl.textContent = child.label;
          list.appendChild(grpLbl);
          groupRows.push(grpLbl);
          for (const opt of child.children) {
            if (opt.tagName === 'OPTION') addOptionRow(opt, grpLbl);
          }
        } else if (child.tagName === 'OPTION') {
          addOptionRow(child, null);
        }
      }

      if (searchInput) {
        emptyNote = document.createElement('p');
        emptyNote.className = 'bc-atelier-empty';
        emptyNote.textContent = 'No matching options.';
        emptyNote.hidden = true;
        list.appendChild(emptyNote);

        searchInput.addEventListener('input', () => {
          const q = searchInput.value.trim().toLowerCase();
          let visibleCount = 0;
          const visibleGroups = new Set();
          for (const entry of optionEntries) {
            const match = !q || entry.text.includes(q);
            entry.btn.hidden = !match;
            if (match) {
              visibleCount++;
              if (entry.groupEl) visibleGroups.add(entry.groupEl);
            }
          }
          for (const grp of groupRows) grp.hidden = !visibleGroups.has(grp);
          emptyNote.hidden = visibleCount > 0;
        });
      }

      panel.appendChild(list);
      overlay.appendChild(panel);
      document.body.appendChild(overlay);

      if (!isMobile) {
        const rect = trigger.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom - 16;
        const spaceAbove = rect.top - 16;
        const menuWidth = Math.max(rect.width, 224);
        const left = Math.min(Math.max(12, rect.left), window.innerWidth - menuWidth - 12);
        panel.style.width = menuWidth + 'px';
        panel.style.left = left + 'px';
        if (spaceBelow < 240 && spaceAbove > spaceBelow) {
          panel.style.bottom = (window.innerHeight - rect.top + 6) + 'px';
          panel.style.maxHeight = Math.min(340, spaceAbove) + 'px';
        } else {
          panel.style.top = (rect.bottom + 6) + 'px';
          panel.style.maxHeight = Math.min(340, Math.max(180, spaceBelow)) + 'px';
        }
      }

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeActiveMenu(true);
      });

      const visibleButtons = () => optionButtons.filter(b => !b.hidden && !b.disabled);
      const getFocusable = () => Array.from(panel.querySelectorAll('button:not([hidden]):not(:disabled), input:not([hidden]):not(:disabled)'));

      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeActiveMenu(true);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
          const vis = visibleButtons();
          if (!vis.length) return;
          if ((e.key === 'Home' || e.key === 'End') && document.activeElement === searchInput) return;
          const idx = vis.indexOf(document.activeElement);
          let next = 0;
          if (e.key === 'ArrowDown') next = idx < 0 ? 0 : (idx + 1) % vis.length;
          else if (e.key === 'ArrowUp') next = idx <= 0 ? vis.length - 1 : idx - 1;
          else if (e.key === 'End') next = vis.length - 1;
          e.preventDefault();
          vis[next].focus();
        } else if (e.key === 'Tab') {
          if (isMobile) {
            const items = getFocusable();
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          } else {
            closeActiveMenu(false);
          }
        }
      };
      const onScroll = (e) => {
        if (!isMobile && !panel.contains(e.target)) closeActiveMenu(false);
      };
      const onResize = () => closeActiveMenu(false);

      document.addEventListener('keydown', onKey, true);
      window.addEventListener('scroll', onScroll, true);
      window.addEventListener('resize', onResize);
      trigger.setAttribute('aria-expanded', 'true');
      activeMenu = { overlay, trigger, onKey, onScroll, onResize };
      if (selectedRow) selectedRow.scrollIntoView({ block: 'nearest' });
      (searchInput && !isMobile ? searchInput : (selectedRow || optionButtons[0]))?.focus({ preventScroll: true });
    }

    trigger.addEventListener('click', openMenu);
    sel.parentNode.insertBefore(wrap, sel);
    hideNative(sel);
    syncTrigger();
    sel.addEventListener('change', syncTrigger);
    new MutationObserver(syncTrigger).observe(sel, { childList: true, subtree: true, attributes: true });
  }

  function enhanceAll() {
    if (document.body.dataset.atelierEmbed === '1') return;
    document.querySelectorAll('select').forEach(sel => {
      if (sel.dataset.bcAtelierDone === '1' || sel.dataset.noAtelier === '1') return;
      if (sel.multiple || sel.size > 1 || sel.disabled) return;
      if (sel.id === 'unit' && document.querySelector('[data-unit-switch]')) return;
      if (sel.classList.contains('sr-only') || sel.closest('.sr-only')) return;
      if (sel.options.length < 2) return;
      sel.dataset.bcAtelierDone = '1';
      if (!upgradeBinary(sel)) upgradeSelectMenu(sel);
    });
  }

  function enhanceSummaries() {
    document.querySelectorAll('[data-precision-mode] > summary').forEach(sum => {
      if (sum.querySelector('.bc-sum-badge')) return;
      const badge = document.createElement('span');
      badge.className = 'bc-sum-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.appendChild(makeIcon(['M3 7h18M3 12h12M3 17h18M17 10l3 2-3 2'], 15));
      sum.prepend(badge);
    });
    document.querySelectorAll('.bc-brand-field > summary').forEach(sum => {
      if (sum.querySelector('.bc-sum-badge')) return;
      const badge = document.createElement('span');
      badge.className = 'bc-sum-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.appendChild(makeIcon(['M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z', 'M7 7h.01'], 15));
      sum.prepend(badge);
    });
  }

  function initReadProgress() {
    if (document.body.dataset.atelierEmbed === '1' || document.querySelector('.bc-read-progress')) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const main = document.querySelector('main');
    if (!main) return;
    const path = location.pathname || '/';
    if (path === '/' || /^\/(privacy|terms|contact)\//.test(path)) return;
    const bar = document.createElement('div');
    bar.className = 'bc-read-progress';
    bar.setAttribute('aria-hidden', 'true');
    let ticking = false;
    function update() {
      ticking = false;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (max < 420) {
        bar.style.opacity = '0';
        return;
      }
      bar.style.opacity = '1';
      const pct = Math.min(1, Math.max(0, window.scrollY / max));
      bar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
    }
    document.body.appendChild(bar);
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  function initInlineShareTriggers() {
    document.querySelectorAll('[data-journey-share]').forEach(btn => {
      if (btn.dataset.bcShareBound === '1') return;
      btn.dataset.bcShareBound = '1';
      btn.addEventListener('click', async () => {
        const dialogBtn = document.querySelector('[data-share-open]');
        if (dialogBtn) {
          dialogBtn.click();
          return;
        }
        const canonical = document.querySelector('link[rel="canonical"]')?.href || location.href;
        const shareData = { title: document.querySelector('main h1')?.textContent.trim() || document.title, url: canonical };
        if (typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(shareData))) {
          try { await navigator.share(shareData); return; } catch (err) { if (err.name === 'AbortError') return; }
        }
        try {
          await navigator.clipboard.writeText(canonical);
          const orig = btn.textContent;
          btn.textContent = 'Link copied \u2713';
          setTimeout(() => { btn.textContent = orig; }, 2200);
        } catch {
          const orig = btn.textContent;
          btn.textContent = canonical;
          setTimeout(() => { btn.textContent = orig; }, 3500);
        }
      });
    });
  }

  function boot() {
    // Allow bra-calculator-main.js to finish populating #brand & #unit switches first.
    enhanceAll();
    enhanceSummaries();
    initReadProgress();
    initInlineShareTriggers();
    setTimeout(() => { enhanceAll(); enhanceSummaries(); initInlineShareTriggers(); }, 120);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
