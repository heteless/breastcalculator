/* Parisian Atelier Fit Passport — Zero-Upload PNG Result Card + QR + Forum Summary.
 * Runs 100% locally in the browser. Never uploads body measurements or calculated results.
 */
(() => {
  'use strict';

  const CANONICAL_HOST = 'https://breastcalculator.com';
  let qrPromise = null;

  function loadQr() {
    if (typeof window.qrcode === 'function') return Promise.resolve(window.qrcode);
    if (!qrPromise) {
      qrPromise = new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = '/assets/vendor/qrcode-generator-2.0.4.js';
        s.onload = () => resolve(typeof window.qrcode === 'function' ? window.qrcode : null);
        s.onerror = () => { qrPromise = null; resolve(null); };
        document.head.appendChild(s);
      });
    }
    return qrPromise;
  }

  function cleanText(el) {
    return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function getCanonicalUrl() {
    const link = document.querySelector('link[rel="canonical"]');
    try {
      const u = new URL(link ? link.href : window.location.href);
      const out = new URL(CANONICAL_HOST);
      out.pathname = u.pathname;
      return out.href;
    } catch {
      return CANONICAL_HOST + window.location.pathname;
    }
  }

  function slugFromPath() {
    const parts = window.location.pathname.replace(/^\/|\/$/g, '').split('/').filter(Boolean);
    return (parts[parts.length - 1] || 'fit-passport').replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = current + ' ' + words[i];
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        lines.push(current);
        current = words[i];
        if (lines.length >= maxLines - 1) {
          const rest = [current].concat(words.slice(i + 1)).join(' ');
          let trimmed = rest;
          while (trimmed.length > 4 && ctx.measureText(trimmed + '…').width > maxWidth) {
            trimmed = trimmed.slice(0, -1).trim();
          }
          lines.push(trimmed === rest ? trimmed : trimmed + '…');
          return lines;
        }
      }
    }
    lines.push(current);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function renderPassportBlob(payload) {
    const W = 1080;
    const H = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Warm Parisian cream parchment ground
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#fffaf6');
    grad.addColorStop(0.55, '#fcf4ee');
    grad.addColorStop(1, '#f7ebe4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle decorative corner champagne frames
    ctx.strokeStyle = '#c9ae8c';
    ctx.lineWidth = 3;
    roundRect(ctx, 36, 36, W - 72, H - 72, 24);
    ctx.stroke();

    ctx.strokeStyle = '#e7d5c8';
    ctx.lineWidth = 1.5;
    roundRect(ctx, 50, 50, W - 100, H - 100, 18);
    ctx.stroke();

    // Top maison header
    ctx.fillStyle = '#8f4a53';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BREAST CALCULATOR  ·  ATELIER FIT ENGINEERING', W / 2, 114);

    // Subtle hairline ornament
    ctx.strokeStyle = '#d7b89c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 136);
    ctx.lineTo(W / 2 + 140, 136);
    ctx.stroke();

    // Kicker pill
    const kicker = (payload.kicker || 'FIT ENGINEERING PASSPORT').toUpperCase();
    ctx.font = '600 20px system-ui, -apple-system, sans-serif';
    const kw = Math.min(820, ctx.measureText(kicker).width + 56);
    roundRect(ctx, (W - kw) / 2, 162, kw, 44, 22);
    ctx.fillStyle = '#f6e7ea';
    ctx.fill();
    ctx.strokeStyle = '#dfb8c0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#743942';
    ctx.fillText(kicker, W / 2, 191);

    // Tool title
    ctx.fillStyle = '#32241e';
    ctx.font = '700 40px Georgia, "Times New Roman", serif';
    const titleLines = wrapLines(ctx, payload.toolTitle || 'Atelier Fit Result', 880, 2);
    let yCursor = 266;
    titleLines.forEach((line) => {
      ctx.fillText(line, W / 2, yCursor);
      yCursor += 48;
    });

    // Blush satin primary result plate
    const plateY = yCursor + 12;
    const plateH = 236;
    roundRect(ctx, 92, plateY, W - 184, plateH, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e1c4ca';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner blush top accent stripe
    roundRect(ctx, 94, plateY + 2, W - 188, 10, 5);
    ctx.fillStyle = '#8f4a53';
    ctx.fill();

    // Primary label
    ctx.fillStyle = '#7c6256';
    ctx.font = '600 21px system-ui, -apple-system, sans-serif';
    ctx.fillText((payload.primaryLabel || 'CALCULATED RESULT').toUpperCase(), W / 2, plateY + 56);

    // Primary value (auto-fit font size)
    const primaryVal = payload.primaryValue || '—';
    let fontSize = 72;
    ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
    while (fontSize > 34 && ctx.measureText(primaryVal).width > W - 240) {
      fontSize -= 4;
      ctx.font = `700 ${fontSize}px Georgia, "Times New Roman", serif`;
    }
    ctx.fillStyle = '#743942';
    ctx.fillText(primaryVal, W / 2, plateY + 138);

    // Secondary readout inside plate
    if (payload.secondaryLine) {
      ctx.fillStyle = '#4e3b33';
      ctx.font = '600 24px system-ui, -apple-system, sans-serif';
      const secLines = wrapLines(ctx, payload.secondaryLine, W - 250, 2);
      secLines.forEach((l, idx) => {
        ctx.fillText(l, W / 2, plateY + 186 + idx * 30);
      });
    }

    // Engineering details card
    const detY = plateY + plateH + 26;
    const detH = 178;
    roundRect(ctx, 92, detY, W - 184, detH, 16);
    ctx.fillStyle = '#fbf4ef';
    ctx.fill();
    ctx.strokeStyle = '#e5d4c8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    let dy = detY + 42;
    (payload.details || []).slice(0, 3).forEach((row) => {
      if (!row || !row.value) return;
      ctx.fillStyle = '#8f4a53';
      ctx.font = '700 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(row.label + ':', 124, dy);
      const lw = ctx.measureText(row.label + ': ').width;
      ctx.fillStyle = '#32241e';
      ctx.font = '500 21px system-ui, -apple-system, sans-serif';
      const valLines = wrapLines(ctx, row.value, W - 250 - lw, 1);
      ctx.fillText(valLines[0] || '', 124 + lw, dy);
      dy += 48;
    });

    // Footer + QR Code
    const footerY = H - 220;
    ctx.strokeStyle = '#e4d1c4';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(92, footerY - 20);
    ctx.lineTo(W - 92, footerY - 20);
    ctx.stroke();

    const qrSize = 148;
    const qrX = W - 92 - qrSize;
    const qrY = footerY;

    // Draw QR code pointing to canonical URL (no raw body data)
    const makeQr = await loadQr();
    roundRect(ctx, qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#d7b89c';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (makeQr) {
      try {
        const qr = makeQr(0, 'M');
        qr.addData(payload.url, 'Byte');
        qr.make();
        const count = qr.getModuleCount();
        const cell = qrSize / count;
        ctx.fillStyle = '#5c2c34';
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              ctx.fillRect(qrX + c * cell, qrY + r * cell, Math.ceil(cell), Math.ceil(cell));
            }
          }
        }
      } catch {}
    } else {
      ctx.fillStyle = '#8f4a53';
      ctx.font = '700 24px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('BC', qrX + qrSize / 2, qrY + qrSize / 2 + 8);
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = '#32241e';
    ctx.font = '700 26px Georgia, "Times New Roman", serif';
    ctx.fillText('Private Engineering Fit Passport', 92, footerY + 34);

    ctx.fillStyle = '#6b554a';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('Computed locally in browser · Zero raw body data included', 92, footerY + 72);

    ctx.fillStyle = '#8f4a53';
    ctx.font = '600 20px ui-monospace, SFMono-Regular, Consolas, monospace';
    const shortUrl = payload.url.replace(new RegExp('^https?://'), '');
    ctx.fillText(shortUrl.length > 52 ? shortUrl.slice(0, 51) + '…' : shortUrl, 92, footerY + 112);

    ctx.fillStyle = '#7c6256';
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('Scan QR to run your own free sizing calculation →', 92, footerY + 146);

    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
  }

  function buildSummaryText(p) {
    const lines = [
      `${p.toolTitle} — Atelier Fit Passport`,
      `${p.primaryLabel}: ${p.primaryValue}`
    ];
    if (p.secondaryLine) lines.push(p.secondaryLine);
    (p.details || []).forEach((d) => {
      if (d && d.value) lines.push(`${d.label}: ${d.value}`);
    });
    lines.push(`Calculate privately (zero data uploaded): ${p.url}`);
    return lines.join('\n');
  }

  function buildRedditMarkdown(p) {
    const lines = [
      `**${p.toolTitle} — Fit Check Summary**`,
      `- **${p.primaryLabel}:** ${p.primaryValue}`
    ];
    if (p.secondaryLine) lines.push(`- ${p.secondaryLine}`);
    (p.details || []).forEach((d) => {
      if (d && d.value) lines.push(`- **${d.label}:** ${d.value}`);
    });
    lines.push('', `*Calculated locally (zero measurements uploaded): [${p.toolTitle}](${p.url})*`);
    return lines.join('\n');
  }

  function createPassportBar(getPayload) {
    const bar = document.createElement('div');
    bar.className = 'bc-passport-bar';
    bar.setAttribute('data-fit-passport', '1');
    bar.innerHTML =
      '<div class="bc-passport-head">' +
        '<span class="bc-passport-kicker">Atelier Fit Passport &middot; Zero-Upload Privacy</span>' +
        '<span class="bc-passport-sub">Save a clean card, copy a summary, or paste a formatted fit check into r/ABraThatFits—zero raw body data included.</span>' +
      '</div>' +
      '<div class="bc-passport-actions">' +
        '<button type="button" class="bc-passport-btn bc-passport-btn-primary" data-fp-png>Save Fit Card (PNG + QR)</button>' +
        '<button type="button" class="bc-passport-btn" data-fp-copy>Copy Engineering Summary</button>' +
        '<button type="button" class="bc-passport-btn" data-fp-reddit>Copy Reddit / ABTF Check</button>' +
      '</div>' +
      '<p class="bc-passport-status" role="status" aria-live="polite" data-fp-status></p>';

    const statusEl = bar.querySelector('[data-fp-status]');
    const pngBtn = bar.querySelector('[data-fp-png]');
    const copyBtn = bar.querySelector('[data-fp-copy]');
    const redditBtn = bar.querySelector('[data-fp-reddit]');

    function flashStatus(msg) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      clearTimeout(statusEl._t);
      statusEl._t = setTimeout(() => { statusEl.textContent = ''; }, 4200);
    }

    pngBtn.addEventListener('click', async () => {
      const payload = getPayload();
      if (!payload || !payload.primaryValue || payload.primaryValue === '—') {
        flashStatus('Enter your measurements first to generate a Fit Passport card.');
        return;
      }
      pngBtn.disabled = true;
      const oldText = pngBtn.textContent;
      pngBtn.textContent = 'Rendering card…';
      try {
        const blob = await renderPassportBlob(payload);
        if (!blob) throw new Error('Canvas export unavailable');
        const filename = 'breastcalculator-' + slugFromPath() + '-passport.png';
        const file = typeof File === 'function' ? new File([blob], filename, { type: 'image/png' }) : null;
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: payload.toolTitle + ' — Fit Passport',
              text: payload.primaryLabel + ': ' + payload.primaryValue,
              files: [file]
            });
            flashStatus('Fit Passport shared · Zero raw body data included.');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        flashStatus('Fit Passport PNG saved (1080×1080 with QR · zero raw data).');
      } catch {
        flashStatus('Could not render PNG in this browser — try Copy Engineering Summary.');
      } finally {
        pngBtn.disabled = false;
        pngBtn.textContent = oldText;
      }
    });

    copyBtn.addEventListener('click', async () => {
      const payload = getPayload();
      if (!payload || !payload.primaryValue || payload.primaryValue === '—') {
        flashStatus('Enter your measurements first to copy your summary.');
        return;
      }
      const text = buildSummaryText(payload);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        flashStatus('Engineering summary copied — ready for Reddit, WhatsApp, or boutique notes.');
      } catch {
        flashStatus('Clipboard permission blocked in this browser.');
      }
    });

    if (redditBtn) {
      redditBtn.addEventListener('click', async () => {
        const payload = getPayload();
        if (!payload || !payload.primaryValue || payload.primaryValue === '—') {
          flashStatus('Enter your measurements first to copy a fit check.');
          return;
        }
        const md = buildRedditMarkdown(payload);
        try {
          await navigator.clipboard.writeText(md);
          flashStatus('Reddit / ABTF Markdown copied · Zero raw body data included.');
        } catch {
          const ta = document.createElement('textarea');
          ta.value = md; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); flashStatus('Reddit / ABTF Markdown copied.'); } catch { flashStatus('Clipboard unavailable.'); }
          ta.remove();
        }
      });
    }

    return bar;
  }

  function insertBeforeEngagement(root, bar) {
    if (!root || root.querySelector('[data-fit-passport]')) return;
    const ugc = root.querySelector('[data-ugc-verdict]');
    const eng = root.querySelector('[data-site-engagement]');
    const anchor = ugc || eng;
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(bar, anchor);
    } else {
      root.appendChild(bar);
    }
  }

  function mountAll() {
    const url = getCanonicalUrl();
    const h1 = cleanText(document.querySelector('main h1')) || document.title;

    // 1. 12 Brand Calculators
    document.querySelectorAll('[data-brand-calc]').forEach((root) => {
      insertBeforeEngagement(root, createPassportBar(() => ({
        kicker: 'Brand Sizing Passport',
        toolTitle: h1,
        primaryLabel: cleanText(root.querySelector('[data-brand-primary-label]')) || 'Brand Starting Size',
        primaryValue: cleanText(root.querySelector('[data-brand-primary]')),
        secondaryLine: cleanText(root.querySelector('[data-brand-intl]')),
        details: [
          { label: 'Sister Sizes', value: cleanText(root.querySelector('[data-brand-sisters]')) },
          { label: 'Atelier Note', value: cleanText(root.querySelector('[data-brand-note]')).slice(0, 120) }
        ],
        url
      })));
    });

    // 2. Cup Depth Ratio Calculator
    document.querySelectorAll('[data-depth-ratio-tool]').forEach((root) => {
      insertBeforeEngagement(root, createPassportBar(() => ({
        kicker: 'Garment Geometry · Depth ÷ Width',
        toolTitle: 'Cup Depth Ratio Passport',
        primaryLabel: 'Cup Depth Ratio',
        primaryValue: cleanText(root.querySelector('[data-dr-ratio]')),
        secondaryLine: cleanText(root.querySelector('[data-dr-class]')),
        details: [
          { label: 'Formula', value: cleanText(document.querySelector('[data-dr-formula]')) },
          { label: 'Best Cuts', value: cleanText(root.querySelector('[data-dr-cuts]')) }
        ],
        url
      })));
    });

    // 3. 6-Measurement Precision Mode (on / and /bra-size-calculator/)
    document.querySelectorAll('[data-precision-mode]').forEach((root) => {
      const outBox = root.querySelector('[data-pm-output]');
      if (!outBox || root.querySelector('[data-fit-passport]')) return;
      const bar = createPassportBar(() => ({
        kicker: '6-Measurement Precision Protocol',
        toolTitle: 'Precision Bra Fit Passport',
        primaryLabel: '6-Step Starting Size',
        primaryValue: cleanText(outBox.querySelector('.bc-pm-size')),
        secondaryLine: Array.from(outBox.querySelectorAll('.bc-pm-intl span')).map(cleanText).join(' · '),
        details: [
          { label: 'Model', value: '6-measurement ribcage compressibility + leaning/lying bust protocol' },
          { label: 'Privacy', value: 'Zero body measurements stored on card' }
        ],
        url
      }));
      outBox.insertAdjacentElement('afterend', bar);
    });

    // 4. Specialty & Regional Calculators (Sports, CM, Maternity, Bralette, Teen, Swim, Strapless, EU/UK/FR Converters)
    const genericMap = [
      { sel: '[data-specialty-tool="sports"]', kicker: 'Movement Engineering · Sports Bra', label: 'Bra-Sized Sports Fit', val: '[data-sports-size]', sec: '[data-sports-intl]', d1: ['Alpha Tier', '[data-sports-alpha]'], d2: ['Construction', '[data-sports-style]'] },
      { sel: '[data-cm-tool]', kicker: 'Metric Engineering · CM to Bra', label: 'European Size', val: '[data-cm-eu]', sec: '[data-cm-us]', d1: ['Equivalents', '[data-cm-intl]'], d2: ['Formula', '[data-cm-formula]'] },
      { sel: '[data-maternity-tool]', kicker: 'Maternity & Nursing Fit', label: 'Starting Size', val: '[data-mat-size]', sec: '[data-mat-intl]', d1: ['Flex Allowance', '[data-mat-flex]'] },
      { sel: '[data-bralette-tool]', kicker: 'Wireless & Bralette Sizing', label: 'Alpha Size', val: '[data-bralette-alpha]', sec: '[data-bralette-curvy]', d1: ['Bra Equivalents', '[data-bralette-bra]'] },
      { sel: '[data-teen-tool]', kicker: 'First Bra & Comfort Sizing', label: 'Comfort Starting Size', val: '[data-teen-size]', sec: '[data-teen-alpha]' },
      { sel: '[data-swim-tool]', kicker: 'Swimwear Fit Engineering', label: 'Bra-Sized Swim Fit', val: '[data-swim-bra]', sec: '[data-swim-alpha]', d1: ['International', '[data-swim-intl]'] },
      { sel: '[data-strapless-tool]', kicker: 'Strapless Anchor Engineering', label: 'Primary Size', val: '[data-strap-primary]', sec: '[data-strap-intl]', d1: ['Anchor Sister', '[data-strap-anchor]'] },
      { sel: '[data-region-conv]', kicker: 'International Tag Conversion', label: 'Converted US Size', val: '[data-conv-us]', sec: '[data-conv-alt]', d1: ['Full Cross-Check', '[data-conv-detail]'] }
    ];

    genericMap.forEach((cfg) => {
      document.querySelectorAll(cfg.sel).forEach((root) => {
        insertBeforeEngagement(root, createPassportBar(() => ({
          kicker: cfg.kicker,
          toolTitle: h1,
          primaryLabel: cfg.label,
          primaryValue: cleanText(root.querySelector(cfg.val)),
          secondaryLine: cleanText(root.querySelector(cfg.sec)),
          details: [cfg.d1, cfg.d2].filter(Boolean).map(([lbl, s]) => ({ label: lbl, value: cleanText(root.querySelector(s)) })),
          url
        })));
      });
    });

    // 5. Classic Fit Tools (Sister Size, Converter, Fit Checker)
    document.querySelectorAll('[data-fit-tool]').forEach((root) => {
      const mode = root.dataset.fitTool;
      insertBeforeEngagement(root, createPassportBar(() => {
        const vals = Array.from(root.querySelectorAll('[data-size]')).map(cleanText).filter(Boolean);
        return {
          kicker: 'Atelier Fit Engineering',
          toolTitle: h1,
          primaryLabel: mode === 'fit' ? 'Suggested Next Size' : mode === 'sisters' ? 'Sister-Size Trio' : 'International Conversion',
          primaryValue: mode === 'fit' ? (vals[0] || '—') : vals.join(' · '),
          secondaryLine: mode === 'convert' ? 'US · UK · EU · AU Equivalent Ladder' : '',
          details: [
            { label: 'Engineering Note', value: cleanText(root.querySelector('[data-detail]')).slice(0, 130) }
          ],
          url
        };
      }));
    });

    // 6. Breast Weight & Breast Volume Calculators (observe dynamic #resultContent)
    const dynResult = document.getElementById('resultContent');
    if (dynResult && (document.getElementById('weightForm') || document.getElementById('unitToggle'))) {
      const isWeight = Boolean(document.getElementById('weightForm'));
      const attachDynamic = () => {
        if (!dynResult.querySelector('#resultValue') || dynResult.querySelector('[data-fit-passport]')) return;
        const bar = createPassportBar(() => ({
          kicker: isWeight ? 'Half-Ellipsoid Mass Model · 0.94 g/cc' : 'Volumetric Geometric Model',
          toolTitle: isWeight ? 'Breast Weight Engineering Passport' : 'Breast Volume Engineering Passport',
          primaryLabel: isWeight ? 'Estimated Mass (Per Side)' : 'Estimated Volume',
          primaryValue: cleanText(dynResult.querySelector('#resultValue')),
          secondaryLine: cleanText(dynResult.querySelector('.sub-val')),
          details: [
            { label: 'Equation', value: cleanText(dynResult.querySelector('.bc-calc-formula-line')) || (isWeight ? 'V = (2/3)πR²H · ρ = 0.94 g/cm³' : 'V = 0.5πr²h · ρ = 0.94 g/cm³') },
            { label: 'Basis', value: 'Illustrative geometric estimate · Educational use only' }
          ],
          url
        }));
        dynResult.appendChild(bar);
      };
      new MutationObserver(attachDynamic).observe(dynResult, { childList: true });
      attachDynamic();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  } else {
    mountAll();
  }
})();
