/* ==========================================================================
   fit-passport.js — Local Persistent Fit Passport + Portable Fit Code (Zero-PII)
   - Saves user-approved measurement profile to localStorage + requests W3C
     navigator.storage.persist() so mobile browsers protect local save data.
   - Generates a short, checksum-verified Fit Code (e.g. BC-32DD-320x370-ITDP-4F)
     and a 1-tap restore URL (?fit=BC-...) for seamless cross-device recall.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'bc_fit_passport_v1';
  var MAX_HISTORY = 5;

  var SHAPE_TO_CODE = {
    round: 'RND',
    teardrop: 'TDP',
    'east-west': 'EWS',
    'side-set': 'SDS',
    bell: 'BEL',
    athletic: 'ATH',
    asymmetric: 'ASY'
  };
  var CODE_TO_SHAPE = {};
  Object.keys(SHAPE_TO_CODE).forEach(function (k) { CODE_TO_SHAPE[SHAPE_TO_CODE[k]] = k; });

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function computeChecksum(core) {
    var h = 2166136261;
    for (var i = 0; i < core.length; i++) {
      h ^= core.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return (h % 1296).toString(36).toUpperCase().padStart(2, '0');
  }

  function encodeFitCode(profile) {
    var size = String(profile.us || '34D').toUpperCase().replace(/[^0-9A-Z]/g, '');
    var ub10 = Math.max(100, Math.min(2500, Math.round(Number(profile.underbust) * 10)));
    var b10 = Math.max(100, Math.min(2500, Math.round(Number(profile.bust) * 10)));
    var uCode = (profile.unit === 'cm' || profile.unit === 'centimeters') ? 'C' : 'I';
    var sCode = SHAPE_TO_CODE[profile.shape] || 'STD';
    var core = size + '-' + ub10 + 'x' + b10 + '-' + uCode + sCode;
    return 'BC-' + core + '-' + computeChecksum(core);
  }

  function decodeFitCode(raw) {
    if (!raw) return null;
    var cleaned = String(raw).trim().toUpperCase().replace(/\s+/g, '');
    var m = cleaned.match(/^BC-([0-9]{2}[A-Z]{1,4})-([0-9]{3,4})X([0-9]{3,4})-([IC])([A-Z]{3})-([0-9A-Z]{2})$/);
    if (!m) return null;
    var size = m[1];
    var ub10 = parseInt(m[2], 10);
    var b10 = parseInt(m[3], 10);
    var uCode = m[4];
    var sCode = m[5];
    var chk = m[6];
    var core = size + '-' + ub10 + 'x' + b10 + '-' + uCode + sCode;
    if (computeChecksum(core) !== chk) return null;
    var ub = Number((ub10 / 10).toFixed(1));
    var b = Number((b10 / 10).toFixed(1));
    if (!(ub >= 18 && b >= ub)) return null;
    return {
      us: size,
      underbust: ub,
      bust: b,
      unit: uCode === 'C' ? 'cm' : 'inches',
      shape: CODE_TO_SHAPE[sCode] || '',
      code: 'BC-' + core + '-' + chk
    };
  }

  function readStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { active: null, history: [] };
      var data = JSON.parse(raw);
      return {
        active: data && data.active ? data.active : null,
        history: Array.isArray(data && data.history) ? data.history.slice(0, MAX_HISTORY) : []
      };
    } catch (e) {
      return { active: null, history: [] };
    }
  }

  function writeStore(store) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clearStore() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  function getSelectedShape() {
    var activeBtn = document.querySelector('#home-shape-quiz [data-qkey="shape"] .ha-opt[aria-pressed="true"]');
    return activeBtn ? (activeBtn.getAttribute('data-val') || '') : '';
  }

  function collectCurrentProfile(detail) {
    var ubEl = document.getElementById('underbust');
    var bEl = document.getElementById('bust');
    var unitEl = document.getElementById('unit');
    var usEl = document.getElementById('size-us');
    var ub = ubEl ? parseFloat(ubEl.value) : NaN;
    var b = bEl ? parseFloat(bEl.value) : NaN;
    if (!isFinite(ub) || !isFinite(b) || b < ub) return null;
    var unit = unitEl ? (unitEl.value === 'cm' || unitEl.value === 'centimeters' ? 'cm' : 'inches') : 'inches';
    var us = (detail && detail.us) || (usEl && usEl.textContent && usEl.textContent !== '—' ? usEl.textContent.trim() : '');
    if (!us) return null;
    var shape = getSelectedShape();
    var profile = {
      us: us,
      underbust: Number(ub.toFixed(1)),
      bust: Number(b.toFixed(1)),
      unit: unit,
      shape: shape,
      ts: Date.now()
    };
    profile.code = encodeFitCode(profile);
    return profile;
  }

  function copyText(text, onOk) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onOk).catch(function () { fallbackCopy(text, onOk); });
    } else {
      fallbackCopy(text, onOk);
    }
  }

  function fallbackCopy(text, onOk) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      if (onOk) onOk();
    } catch (e) {}
  }

  function applyProfileToUI(profile, announce) {
    if (!profile) return false;
    var targetUnit = profile.unit === 'cm' ? 'cm' : 'inches';
    var unitBtn = document.querySelector('[data-unit-switch] [data-unit-value="' + targetUnit + '"]');
    if (unitBtn && unitBtn.getAttribute('aria-pressed') !== 'true') {
      unitBtn.click();
    }
    var ubEl = document.getElementById('underbust');
    var bEl = document.getElementById('bust');
    var form = document.getElementById('size-form');
    if (ubEl) {
      ubEl.value = String(profile.underbust);
      ubEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (bEl) {
      bEl.value = String(profile.bust);
      bEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (profile.shape) {
      var shapeBtn = document.querySelector('#home-shape-quiz [data-qkey="shape"] .ha-opt[data-val="' + profile.shape + '"]');
      if (shapeBtn) shapeBtn.click();
    }
    var tries = 0;
    function triggerCalc() {
      if (window.__bcMain && typeof window.__bcMain.runCalculation === 'function' && form) {
        window.__bcMain.runCalculation(form);
        if (announce && window.showToast) {
          window.showToast('Restored Fit Passport ' + profile.code, 'success');
        }
        return;
      }
      if (tries++ < 40) {
        setTimeout(triggerCalc, 75);
      } else {
        var submitBtn = document.getElementById('calc-submit-btn');
        if (submitBtn) submitBtn.click();
        if (announce && window.showToast) {
          window.showToast('Restored Fit Passport ' + profile.code, 'success');
        }
      }
    }
    setTimeout(triggerCalc, 40);
    return true;
  }

  function initFitPassport() {
    var calcCard = document.getElementById('home-calculator');
    var bar = document.getElementById('bc-passport-bar');
    var importToggle = document.getElementById('bc-passport-load-toggle');
    var importBox = document.getElementById('bc-passport-import');
    var importInput = document.getElementById('bc-passport-code-input');
    var importApply = document.getElementById('bc-passport-code-apply');
    var importErr = document.getElementById('bc-passport-code-err');
    var resultCard = document.getElementById('bc-passport-result');
    if (!calcCard || !bar || !resultCard) return;

    var latestProfile = null;

    function renderWelcomeBar() {
      var store = readStore();
      if (!store.active) {
        bar.hidden = true;
        bar.innerHTML = '';
        return;
      }
      var p = store.active;
      var unitTxt = p.unit === 'cm' ? 'cm' : '\u2033';
      var shapeTxt = p.shape ? ' \u00b7 ' + p.shape.replace('-', ' ') : '';
      bar.innerHTML =
        '<div class="bc-pp-bar-info">' +
          '<span class="bc-pp-dot" aria-hidden="true"></span>' +
          '<span>Saved Fit: <strong>US ' + esc(p.us) + '</strong> (' + esc(p.underbust) + unitTxt + ' / ' + esc(p.bust) + unitTxt + esc(shapeTxt) + ')</span>' +
        '</div>' +
        '<div class="bc-pp-bar-actions">' +
          '<button type="button" class="bc-pp-mini-btn is-accent" data-pp-restore>Restore</button>' +
          '<button type="button" class="bc-pp-mini-btn" data-pp-forget aria-label="Forget saved fit profile">Forget</button>' +
        '</div>';
      bar.hidden = false;

      var restoreBtn = bar.querySelector('[data-pp-restore]');
      var forgetBtn = bar.querySelector('[data-pp-forget]');
      if (restoreBtn) {
        restoreBtn.addEventListener('click', function () {
          applyProfileToUI(p, true);
        });
      }
      if (forgetBtn) {
        forgetBtn.addEventListener('click', function () {
          clearStore();
          renderWelcomeBar();
          renderResultPassport(latestProfile);
          if (window.showToast) window.showToast('Saved fit cleared from this device.', 'success');
        });
      }
    }

    function renderResultPassport(profile) {
      if (!profile) {
        resultCard.hidden = true;
        return;
      }
      latestProfile = profile;
      var store = readStore();
      var alreadySaved = store.active && store.active.code === profile.code;
      var restoreUrl = window.location.origin + '/?fit=' + encodeURIComponent(profile.code);

      var histHtml = '';
      if (store.history.length > 1) {
        histHtml =
          '<div class="bc-pp-history">' +
            '<span class="bc-pp-hist-label">Recent saved check-ins:</span>' +
            '<div class="bc-pp-hist-chips">' +
              store.history.map(function (h, idx) {
                var d = new Date(h.ts || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                return '<button type="button" class="bc-pp-hist-chip" data-pp-hist="' + idx + '">US ' + esc(h.us) + ' · ' + esc(d) + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
      }

      resultCard.innerHTML =
        '<div class="bc-pp-head">' +
          '<div>' +
            '<span class="bc-pp-kicker">Fit Passport · Portable ID</span>' +
            '<div class="bc-pp-code-row"><code class="bc-pp-code" id="bc-pp-code-val">' + esc(profile.code) + '</code></div>' +
          '</div>' +
          '<span class="bc-pp-status" id="bc-pp-status">' + (alreadySaved ? 'Saved on this device' : 'Browser-only · No account') + '</span>' +
        '</div>' +
        '<p class="bc-pp-desc">Save this fit locally on your phone (with persistent storage) or keep your Fit Code to restore your exact size on any device.</p>' +
        '<div class="bc-pp-actions">' +
          '<button type="button" class="bc-pp-btn is-primary" id="bc-pp-save-btn">' + (alreadySaved ? '\u2713 Saved on This Device' : 'Save to This Device') + '</button>' +
          '<button type="button" class="bc-pp-btn" id="bc-pp-copy-code">Copy Fit Code</button>' +
          '<button type="button" class="bc-pp-btn" id="bc-pp-copy-link">Copy Restore Link</button>' +
        '</div>' +
        histHtml;
      resultCard.hidden = false;

      var saveBtn = document.getElementById('bc-pp-save-btn');
      var copyCodeBtn = document.getElementById('bc-pp-copy-code');
      var copyLinkBtn = document.getElementById('bc-pp-copy-link');
      var statusEl = document.getElementById('bc-pp-status');

      if (saveBtn) {
        saveBtn.addEventListener('click', function () {
          var s = readStore();
          s.active = profile;
          s.history = [profile].concat(s.history.filter(function (x) { return x.code !== profile.code; })).slice(0, MAX_HISTORY);
          writeStore(s);
          saveBtn.textContent = '\u2713 Saved on This Device';
          renderWelcomeBar();
          if (navigator.storage && typeof navigator.storage.persist === 'function') {
            navigator.storage.persist().then(function (granted) {
              if (statusEl) statusEl.textContent = granted ? 'Saved · Protected storage' : 'Saved on this device';
            }).catch(function () {
              if (statusEl) statusEl.textContent = 'Saved on this device';
            });
          } else if (statusEl) {
            statusEl.textContent = 'Saved on this device';
          }
          if (window.showToast) window.showToast('Fit Passport saved on this device.', 'success');
        });
      }

      if (copyCodeBtn) {
        copyCodeBtn.addEventListener('click', function () {
          copyText(profile.code, function () {
            copyCodeBtn.textContent = '\u2713 Code Copied';
            setTimeout(function () { copyCodeBtn.textContent = 'Copy Fit Code'; }, 2000);
          });
        });
      }

      if (copyLinkBtn) {
        copyLinkBtn.addEventListener('click', function () {
          copyText(restoreUrl, function () {
            copyLinkBtn.textContent = '\u2713 Link Copied';
            setTimeout(function () { copyLinkBtn.textContent = 'Copy Restore Link'; }, 2000);
          });
        });
      }

      resultCard.querySelectorAll('[data-pp-hist]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          var idx = parseInt(chip.getAttribute('data-pp-hist'), 10);
          var s = readStore();
          if (s.history[idx]) applyProfileToUI(s.history[idx], true);
        });
      });
    }

    if (importToggle && importBox) {
      importToggle.addEventListener('click', function () {
        var willOpen = importBox.hidden;
        importBox.hidden = !willOpen;
        importToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        if (willOpen && importInput) importInput.focus();
      });
    }

    function handleCodeSubmit() {
      if (!importInput) return;
      var parsed = decodeFitCode(importInput.value);
      if (!parsed) {
        if (importErr) {
          importErr.textContent = 'Invalid Fit Code — double-check the BC-... code and try again.';
          importErr.hidden = false;
        }
        return;
      }
      if (importErr) importErr.hidden = true;
      importBox.hidden = true;
      if (importToggle) importToggle.setAttribute('aria-expanded', 'false');
      applyProfileToUI(parsed, true);
    }

    if (importApply) importApply.addEventListener('click', handleCodeSubmit);
    if (importInput) {
      importInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          handleCodeSubmit();
        }
      });
    }

    /* Update Fit Passport whenever a calculation completes */
    document.addEventListener('bc:size-calculated', function (ev) {
      var profile = collectCurrentProfile(ev && ev.detail);
      if (profile) renderResultPassport(profile);
    });

    /* Also hook into Reset */
    document.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest && ev.target.closest('[data-bc-action="reset"]');
      if (btn) {
        latestProfile = null;
        resultCard.hidden = true;
      }
    });

    /* Check URL ?fit=BC-... for instant cross-device restore */
    try {
      var params = new URLSearchParams(window.location.search);
      var fitParam = params.get('fit');
      if (fitParam) {
        var decoded = decodeFitCode(fitParam);
        if (decoded) {
          setTimeout(function () { applyProfileToUI(decoded, true); }, 250);
          params.delete('fit');
          var cleanUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
          window.history.replaceState({}, '', cleanUrl);
        }
      }
    } catch (e) {}

    renderWelcomeBar();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFitPassport);
  } else {
    initFitPassport();
  }

  window.BCFitPassport = { encode: encodeFitCode, decode: decodeFitCode };
})();
