(function () {
  'use strict';

  function shareOrDownloadCanvas(canvas, filename, title, text, url, btn, defaultLabel) {
    function done(msg) {
      if (!btn) return;
      btn.textContent = msg;
      setTimeout(function () { btn.textContent = defaultLabel; }, 2000);
    }
    function downloadBlob(blob) {
      var objUrl = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(objUrl); }, 2500);
      done('9:16 Card Saved!');
    }
    if (!canvas || !canvas.toBlob) return;
    canvas.toBlob(function (blob) {
      if (!blob) return;
      try {
        var file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          navigator.share({
            title: title,
            text: text,
            url: url,
            files: [file]
          }).then(function () {
            done('Shared!');
          }).catch(function (err) {
            if (err && err.name === 'AbortError') {
              done(defaultLabel);
            } else {
              downloadBlob(blob);
            }
          });
          return;
        }
      } catch (e) {}
      downloadBlob(blob);
    }, 'image/png');
  }

  function wrapLines(ctx, text, maxWidth) {
    var words = String(text || '').split(/\s+/);
    var lines = [];
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = words[i];
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function renderAtelierReceiptCanvas(opts) {
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Warm parchment background
    var bg = ctx.createLinearGradient(0, 0, 1080, 1920);
    bg.addColorStop(0, '#f3e7dc');
    bg.addColorStop(1, '#e8d7c8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    // Centered Parisian Boutique Receipt Paper
    var rx = 110, ry = 130, rw = 860, rh = 1660;
    ctx.save();
    ctx.shadowColor = 'rgba(58, 38, 28, 0.14)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#fffdf9';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.restore();

    // Subtle serrated edge dots top & bottom
    ctx.fillStyle = '#e8d7c8';
    for (var x = rx + 18; x < rx + rw - 10; x += 34) {
      ctx.beginPath(); ctx.arc(x, ry, 9, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, ry + rh, 9, 0, Math.PI * 2); ctx.fill();
    }

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8f4a53';
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText('MAISON BREAST CALCULATOR', 540, 248);

    ctx.fillStyle = '#2d201a';
    ctx.font = '700 54px Georgia, serif';
    ctx.fillText(opts.heading || 'ATELIER FIT RECEIPT', 540, 326);

    ctx.fillStyle = '#755c50';
    ctx.font = '500 24px ui-monospace, Menlo, Consolas, monospace';
    var dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();
    ctx.fillText('EDITION NO. 2026  ·  ' + dateStr, 540, 378);

    // Dashed rule
    function dashRule(y) {
      ctx.save();
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = '#cbb7a7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx + 60, y);
      ctx.lineTo(rx + rw - 60, y);
      ctx.stroke();
      ctx.restore();
    }
    dashRule(422);

    // Highlight Badge
    ctx.fillStyle = '#faf1ea';
    ctx.fillRect(rx + 60, 460, rw - 120, 165);
    ctx.strokeStyle = '#e2cec0';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx + 60, 460, rw - 120, 165);

    ctx.fillStyle = '#8f4a53';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText((opts.badgeLabel || 'PRIMARY FIT SUMMARY').toUpperCase(), 540, 514);

    ctx.fillStyle = '#2d201a';
    ctx.font = '700 44px Georgia, serif';
    var titleLines = wrapLines(ctx, opts.headline || 'Ergonomic Fit Match', rw - 160);
    ctx.fillText(titleLines[0] || '', 540, 578);

    // Line items (privacy-safe — no raw body measurements)
    var items = opts.items || [];
    var y = 700;
    ctx.font = '600 26px ui-monospace, Menlo, Consolas, monospace';
    for (var i = 0; i < items.length && i < 5; i++) {
      var row = items[i];
      ctx.textAlign = 'left';
      ctx.fillStyle = '#6f584d';
      ctx.fillText(String(row.label || '').toUpperCase(), rx + 64, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#2d201a';
      ctx.fillText(String(row.value || ''), rx + rw - 64, y);
      y += 74;
    }

    dashRule(y + 10);

    // Editorial Fit Prescription Note
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8f4a53';
    ctx.font = '700 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('ERGONOMIC STYLE PRESCRIPTION', 540, y + 72);

    ctx.fillStyle = '#47362e';
    ctx.font = '400 30px Georgia, serif';
    var noteLines = wrapLines(ctx, opts.note || 'Stop blaming your body — 80% of band discomfort comes from one wrong sister size.', rw - 140);
    var ny = y + 126;
    for (var j = 0; j < noteLines.length && j < 4; j++) {
      ctx.fillText(noteLines[j], 540, ny);
      ny += 44;
    }

    // Barcode graphic at bottom
    var by = 1480;
    dashRule(by - 40);
    ctx.fillStyle = '#2d201a';
    var bx = 260;
    var pattern = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 6, 3, 2, 4, 2, 5, 3, 6, 2, 4, 3, 2, 5, 4, 2, 6, 2, 3, 5, 2, 4, 6, 3];
    for (var k = 0; k < pattern.length; k++) {
      var w = pattern[k] * 2.1;
      if (k % 2 === 0) ctx.fillRect(bx, by, w, 92);
      bx += w + 4;
      if (bx > 810) break;
    }

    ctx.fillStyle = '#755c50';
    ctx.font = '500 24px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText('ZERO MEASUREMENTS SHARED  ·  100% PRIVATE', 540, by + 135);

    ctx.fillStyle = '#8f4a53';
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText('BREASTCALCULATOR.COM', 540, by + 195);

    return canvas;
  }

  window.BCAtelierReceipt = {
    shareOrDownloadCanvas: shareOrDownloadCanvas,
    shareReceipt: function (opts, btn) {
      var defaultLabel = btn ? btn.textContent : 'Share 9:16 Atelier Receipt';
      var canvas = renderAtelierReceiptCanvas(opts || {});
      if (!canvas) return;
      var pageUrl = (window.location.origin || 'https://breastcalculator.com') + window.location.pathname + '?ref=receipt';
      shareOrDownloadCanvas(
        canvas,
        opts.filename || 'atelier-fit-receipt.png',
        opts.shareTitle || 'My Atelier Fit Receipt — Breast Calculator',
        opts.shareText || 'Just generated my Parisian Atelier Fit Receipt (zero measurements shown!). Try yours free:',
        pageUrl,
        btn,
        defaultLabel
      );
    },
    mountMobileThumbBar: function (cfg) {
      if (!cfg || document.getElementById('bcMobileThumbBar')) return;
      var style = document.createElement('style');
      style.textContent =
        '#bcMobileThumbBar{display:none}' +
        '@media(max-width:768px){' +
        '#bcMobileThumbBar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:88;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:999px;background:rgba(45,32,26,0.94);backdrop-filter:blur(10px);box-shadow:0 12px 30px rgba(34,20,14,0.28);transform:translateY(130%);opacity:0;pointer-events:none;transition:transform .24s ease,opacity .24s ease}' +
        '#bcMobileThumbBar.is-visible{transform:translateY(0);opacity:1;pointer-events:auto}' +
        '#bcMobileThumbBar .bc-tb-share{flex:1;min-height:42px;border:none;border-radius:999px;background:#8f4a53;color:#fff;font-weight:700;font-size:.82rem;padding:0 14px;cursor:pointer}' +
        '#bcMobileThumbBar .bc-tb-next{flex:1;min-height:42px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;background:#fff8f2;color:#32241e;font-weight:700;font-size:.82rem;padding:0 14px;text-decoration:none;white-space:nowrap}' +
        '}';
      document.head.appendChild(style);
      var bar = document.createElement('div');
      bar.id = 'bcMobileThumbBar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Quick mobile share and next tool');
      bar.innerHTML =
        '<button type="button" class="bc-tb-share">' + (cfg.shareLabel || 'Share 9:16 Card') + '</button>' +
        '<a class="bc-tb-next" href="' + cfg.nextHref + '">' + (cfg.nextLabel || 'Next Tool →') + '</a>';
      document.body.appendChild(bar);
      var shareBtn = bar.querySelector('.bc-tb-share');
      shareBtn.addEventListener('click', function () {
        if (typeof cfg.onShare === 'function') cfg.onShare(shareBtn);
      });
      function toggle() {
        var show = window.innerWidth <= 768 && window.scrollY > 280;
        bar.classList.toggle('is-visible', show);
      }
      window.addEventListener('scroll', toggle, { passive: true });
      window.addEventListener('resize', toggle, { passive: true });
      toggle();
    }
  };
})();
