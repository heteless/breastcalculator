/* Cross-tool localStorage parameter handoff (100% in-browser, zero uploads).
 * Syncs { underbust, bust, size, unit } across Home, Weight, Volume, Shape,
 * Visualizer, and East-West calculators so visitors avoid re-typing values.
 */
(() => {
  'use strict';
  const KEY = 'bc_shared_fit_v1';
  const BANDS = [28, 30, 32, 34, 36, 38, 40, 42, 44];
  const CUPS = ['AA', 'A', 'B', 'C', 'D', 'DD', 'DDD', 'G', 'H', 'I', 'J'];

  function readState() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function writeState(patch) {
    try {
      const next = Object.assign(readState(), patch, { updatedAt: Date.now() });
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  }

  function boot() {
    const state = readState();

    // 1. Homepage / standard underbust + bust calculator inputs
    const ub = document.getElementById('underbust') || document.getElementById('underbust-input');
    const bt = document.getElementById('bust') || document.getElementById('bust-input');
    const unitSel = document.getElementById('unit-select') || document.getElementById('unitToggle') || document.getElementById('weightUnit');

    if (ub && !ub.value && Number.isFinite(state.underbust) && state.underbust > 0) {
      ub.value = String(state.underbust);
    }
    if (bt && !bt.value && Number.isFinite(state.bust) && state.bust > 0) {
      bt.value = String(state.bust);
    }
    if (ub) {
      ub.addEventListener('change', () => {
        const v = parseFloat(ub.value);
        if (Number.isFinite(v) && v > 0) writeState({ underbust: v, unit: unitSel ? unitSel.value : (state.unit || 'in') });
      });
    }
    if (bt) {
      bt.addEventListener('change', () => {
        const v = parseFloat(bt.value);
        if (Number.isFinite(v) && v > 0) writeState({ bust: v, unit: unitSel ? unitSel.value : (state.unit || 'in') });
      });
    }
    if (unitSel) {
      unitSel.addEventListener('change', () => {
        writeState({ unit: unitSel.value });
      });
    }

    // Observe calculated US size label on homepage
    const sizeUs = document.getElementById('size-us');
    if (sizeUs) {
      const captureSize = () => {
        const s = (sizeUs.textContent || '').trim().toUpperCase();
        if (/^(28|3[02468]|4[024])(AA|A|B|C|D|DD|DDD|G|H|I|J)$/.test(s)) {
          writeState({ size: s });
        }
      };
      new MutationObserver(captureSize).observe(sizeUs, { childList: true, characterData: true, subtree: true });
    }

    // 2. Weight calculator Quick Size mode sync + Preview example auto-render
    const qBand = document.getElementById('quickBand');
    const qCup = document.getElementById('quickCup');
    const btnQ = document.getElementById('btnQuickWeight');
    if (qBand && qCup && btnQ) {
      if (state.size) {
        const m = String(state.size).match(/^(\d{2})([A-Z]+)$/);
        if (m && BANDS.includes(Number(m[1])) && CUPS.includes(m[2])) {
          qBand.value = m[1];
          qCup.value = String(CUPS.indexOf(m[2]));
        }
      }
      const saveQuickSize = () => {
        const b = Number(qBand.value);
        const c = CUPS[Number(qCup.value)];
        if (b && c) writeState({ size: `${b}${c}` });
      };
      qBand.addEventListener('change', saveQuickSize);
      qCup.addEventListener('change', saveQuickSize);
      btnQ.addEventListener('click', saveQuickSize);

      // Show non-empty preview example on initial load
      setTimeout(() => {
        const res = document.getElementById('result');
        if (res && !res.classList.contains('show')) {
          btnQ.click();
          const rc = document.getElementById('resultContent');
          if (rc && !rc.querySelector('[data-preview-banner]')) {
            const note = document.createElement('p');
            note.setAttribute('data-preview-banner', '1');
            note.style.cssText = 'text-align:center;font-size:0.78rem;color:#755b4d;background:#fbf4ee;border:1px solid #e6d6c8;border-radius:999px;padding:4px 12px;display:inline-block;margin:0 auto 10px';
            note.textContent = state.size
              ? `Synced from your saved size (${state.size}) — adjust values above`
              : 'Preview example — adjust values above';
            const wrap = document.createElement('div');
            wrap.style.textAlign = 'center';
            wrap.appendChild(note);
            rc.prepend(wrap);
          }
        }
      }, 60);
    }

    // 3. Bra Size Visualizer sync (if user has a saved size and no explicit #hash)
    const vizRoot = document.querySelector('[data-bra-visualizer]');
    if (vizRoot && state.size && !location.hash) {
      const m = String(state.size).match(/^(\d{2})([A-Z]+)$/);
      const aB = vizRoot.querySelector('[data-viz-a-band]');
      const aC = vizRoot.querySelector('[data-viz-a-cup]');
      if (m && aB && aC && BANDS.includes(Number(m[1])) && CUPS.includes(m[2])) {
        aB.value = String(BANDS.indexOf(Number(m[1])));
        aC.value = String(CUPS.indexOf(m[2]));
        aB.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    // 4. Sports Bra Impact Calculator sync
    const sbBand = document.getElementById('sbBand');
    const sbCup = document.getElementById('sbCup');
    if (sbBand && sbCup) {
      if (state.size) {
        const m = String(state.size).match(/^(\d{2})([A-Z]+)$/);
        if (m && BANDS.includes(Number(m[1])) && CUPS.includes(m[2])) {
          sbBand.value = m[1];
          sbCup.value = String(CUPS.indexOf(m[2]));
          sbBand.dispatchEvent(new Event('change', { bubbles: true }));
        }
      }
      const saveSb = () => {
        const b = Number(sbBand.value);
        const c = CUPS[Number(sbCup.value)];
        if (b && c) writeState({ size: `${b}${c}` });
      };
      sbBand.addEventListener('change', saveSb);
      sbCup.addEventListener('change', saveSb);
    }
  }

  window.__bcToolSync = { read: readState, write: writeState };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
