/* Export a private Parisian size or shape card (PNG + QR + #hash link). */
(() => {
  'use strict';
  const card = document.querySelector('[data-size-card]');
  if (!card) return;
  const isViewer = card.tagName !== 'DIALOG';
  const preview = card.querySelector('[data-card-image]');
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const actions = card.querySelector('[data-card-actions]');
  const fileButton = card.querySelector('[data-card-native]');
  const field = card.querySelector('[data-card-link]');
  const status = card.querySelector('[data-card-status]');
  const download = card.querySelector('[data-card-download]');
  let file = null;
  let objectUrl = '';
  let revision = 0;
  let opener;

  const SHAPE_PROFILES = {
    disc: {
      key: 'disc',
      title: 'Shallower Projection',
      eyebrow: 'SILHOUETTE PROFILE',
      traits: 'Broad base · Gentle contour',
      cuts: 'Demi cup · Half-cup balconette · Open plunge',
      note: 'Look for wider wires and open upper edges that follow a broad root without gapping.'
    },
    hemisphere: {
      key: 'hemisphere',
      title: 'Balanced Contour',
      eyebrow: 'SILHOUETTE PROFILE',
      traits: 'Even fullness · Moderate root',
      cuts: 'Classic balconette · Full-cup · Smooth contour',
      note: 'Evenly distributed volume fits most classic balconette and lightly lined silhouettes.'
    },
    cone: {
      key: 'cone',
      title: 'Forward Projection',
      eyebrow: 'SILHOUETTE PROFILE',
      traits: 'Deep apex · Narrower wire base',
      cuts: 'Seamed balconette · Deep plunge · Unlined cup',
      note: 'Prioritize deeper multi-part seamed cups so the underwire stays seated in the fold.'
    },
    teardrop: {
      key: 'teardrop',
      title: 'Fuller Below',
      eyebrow: 'SILHOUETTE PROFILE',
      traits: 'Lower-pole fullness · Soft top',
      cuts: 'Shorter balconette · Stretch-lace top panel',
      note: 'Choose generous lower-cup depth with a shorter or stretch-lace upper edge.'
    },
    wideSet: {
      key: 'wideSet',
      title: 'Wider Spacing',
      eyebrow: 'SILHOUETTE PROFILE',
      traits: 'Open sternum · Side volume',
      cuts: 'Side-support sling · Wider center gore',
      note: 'Side-support panels guide tissue gently forward while a wider gore rests comfortably.'
    },
    ptotic: {
      key: 'ptotic',
      title: 'Lower-Hanging Tissue',
      eyebrow: 'SILHOUETTE PROFILE',
      traits: 'Soft lower contour · Deep cup',
      cuts: 'Seamed full cup · Firm level underband',
      note: 'A stable, level underband and seamed lower-cup architecture provide smooth lift.'
    }
  };

  const SHAPE_ALIASES = {
    shallow: 'disc',
    balanced: 'hemisphere',
    projected: 'cone',
    'full-below': 'teardrop',
    'wide-set': 'wideSet',
    wideset: 'wideSet',
    'lower-tissue': 'ptotic'
  };

  function sizesFor(value) {
    const calculator = window.BraCalculator;
    if (!calculator || !value) return null;
    const match = /^(\d{2})([A-Z]{1,3})$/.exec(value.trim().toUpperCase());
    if (!match) return null;
    const band = Number(match[1]);
    if (band < 28 || band > 72 || band % 2 || !calculator.CUP_SIZES.includes(match[2])) return null;
    return {
      ...calculator.getSisterSizeConversion(band, match[2]),
      band,
      cup: match[2],
      cupStep: calculator.CUP_SIZES.indexOf(match[2])
    };
  }

  function shapeFor(value) {
    if (!value) return null;
    const raw = value.trim();
    const mapped = SHAPE_PROFILES[raw] || SHAPE_PROFILES[SHAPE_ALIASES[raw.toLowerCase()]];
    return mapped || null;
  }

  let qrEncoder;
  let logoImage;
  const photoCache = new Map();

  function loadQrEncoder() {
    if (!qrEncoder) qrEncoder = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/assets/vendor/qrcode-generator-2.0.4.js';
      script.onload = () => typeof window.qrcode === 'function' ? resolve(window.qrcode) : reject(new Error('QR encoder missing'));
      script.onerror = () => {
        qrEncoder = undefined;
        script.remove();
        reject(new Error('QR encoder unavailable'));
      };
      document.head.append(script);
    });
    return qrEncoder;
  }

  function loadLogo() {
    if (!logoImage) logoImage = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => {
        logoImage = undefined;
        reject(new Error('Site logo unavailable'));
      };
      image.src = '/favicon-96x96.png';
    });
    return logoImage;
  }

  function loadPhoto(src) {
    if (!photoCache.has(src)) {
      photoCache.set(src, new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = src;
      }));
    }
    return photoCache.get(src);
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawCoverPhoto(ctx, img, x, y, w, h, radius, badgeText) {
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.fillStyle = '#f5ebe2';
    ctx.fill();
    ctx.clip();

    if (img && img.naturalWidth && img.naturalHeight) {
      const targetRatio = w / h;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (imgRatio > targetRatio) {
        sw = img.naturalHeight * targetRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / targetRatio;
        sy = (img.naturalHeight - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);

      // Subtle warm editorial bottom scrim for elegance & legibility
      const grad = ctx.createLinearGradient(x, y + h * 0.58, x, y + h);
      grad.addColorStop(0, 'rgba(50, 36, 30, 0)');
      grad.addColorStop(1, 'rgba(50, 36, 30, 0.42)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
    }

    if (badgeText) {
      ctx.font = '600 22px system-ui, sans-serif';
      const padX = 22;
      const tw = ctx.measureText(badgeText).width;
      const bw = Math.min(tw + padX * 2, w - 48);
      const bh = 44;
      const bx = x + 24;
      const by = y + h - bh - 22;
      roundedRectPath(ctx, bx, by, bw, bh, 22);
      ctx.fillStyle = 'rgba(252, 247, 242, 0.92)';
      ctx.fill();
      ctx.fillStyle = '#743942';
      ctx.textAlign = 'left';
      ctx.fillText(badgeText, bx + padX, by + 29, bw - padX * 2);
    }
    ctx.restore();

    // Champagne frame outline
    ctx.save();
    roundedRectPath(ctx, x, y, w, h, radius);
    ctx.strokeStyle = '#d8bfa8';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawQr(ctx, makeQr, url) {
    const qr = makeQr(0, 'M');
    qr.addData(url, 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    const border = 4;
    const unit = Math.floor(310 / (count + border * 2));
    const width = unit * (count + border * 2);
    const x = 1004 - width;
    const y = 1296 - width;

    ctx.save();
    roundedRectPath(ctx, x - 10, y - 10, width + 20, width + 20, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#d8bfa8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#2c1f19';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect(x + (border + col) * unit, y + (border + row) * unit, unit, unit);
        }
      }
    }
  }

  function paint(payload, logo, photo, makeQr, url) {
    const ctx = canvas.getContext('2d');
    const isShape = Boolean(payload.shape && !payload.sizes);

    // Warm Parisian cream background
    ctx.fillStyle = '#fcf7f2';
    ctx.fillRect(0, 0, 1080, 1350);

    // Subtle blush top wash
    const topGlow = ctx.createLinearGradient(0, 0, 1080, 420);
    topGlow.addColorStop(0, 'rgba(248, 236, 238, 0.55)');
    topGlow.addColorStop(1, 'rgba(252, 247, 242, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(28, 28, 1024, 420);

    // Double editorial champagne border
    ctx.strokeStyle = '#c4a882';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(28, 28, 1024, 1294);
    ctx.strokeStyle = '#ead9cb';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(40, 40, 1000, 1270);

    function text(value, x, y, font, color = '#32241e', align = 'left', width) {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textAlign = align;
      ctx.fillText(value, x, y, width || 940);
    }

    function rule(y) {
      ctx.strokeStyle = '#dfcbb9';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(72, y);
      ctx.lineTo(1008, y);
      ctx.stroke();
    }

    // Header
    ctx.drawImage(logo, 74, 66, 68, 68);
    text('BREAST CALCULATOR', 158, 112, 'bold 32px Georgia, serif', '#32241e');
    text(isShape ? 'ATELIER SHAPE CARD' : 'ATELIER FIT CARD', 1004, 110, '600 25px system-ui, sans-serif', '#8f4a53', 'right');
    rule(158);

    if (payload.sizes) {
      const sizes = payload.sizes;
      text(payload.shape ? 'My Bra Size & Shape' : 'My Brassiere Size', 74, 236, 'bold 56px Georgia, serif', '#32241e');

      // Whisper Blush Silk primary badge
      roundedRectPath(ctx, 72, 266, 558, 206, 20);
      ctx.fillStyle = '#f8ecee';
      ctx.fill();
      ctx.strokeStyle = '#e0bec4';
      ctx.lineWidth = 2;
      ctx.stroke();

      text('US STARTING SIZE', 104, 314, '600 26px system-ui, sans-serif', '#8f4a53');
      text(sizes.us, 102, 434, 'bold 120px Georgia, serif', '#743942', 'left', 490);

      // International equivalents
      for (const [label, size, y] of [['UK', sizes.uk, 336], ['EU', sizes.eu, 436]]) {
        text(label, 678, y, '600 30px system-ui, sans-serif', '#8b6f5f');
        text(size, 1004, y, 'bold 54px Georgia, serif', '#32241e', 'right', 250);
      }

      if (payload.shape) {
        text('Shape profile: ' + payload.shape.title + ' · ' + payload.shape.cuts, 74, 514, '500 26px system-ui, sans-serif', '#6d5549', 'left', 930);
      }
    } else if (payload.shape) {
      const sh = payload.shape;
      text('My Breast Shape Profile', 74, 232, 'bold 54px Georgia, serif', '#32241e');

      // Whisper Blush Silk shape plate
      roundedRectPath(ctx, 72, 262, 936, 214, 20);
      ctx.fillStyle = '#f8ecee';
      ctx.fill();
      ctx.strokeStyle = '#e0bec4';
      ctx.lineWidth = 2;
      ctx.stroke();

      text(sh.eyebrow, 106, 308, '600 24px system-ui, sans-serif', '#8f4a53');
      text(sh.title, 104, 378, 'bold 62px Georgia, serif', '#743942', 'left', 870);
      text(sh.traits, 106, 426, '500 28px system-ui, sans-serif', '#5c463c', 'left', 870);
      text('Atelier cuts to try: ' + sh.cuts, 106, 462, '600 24px system-ui, sans-serif', '#8f4a53', 'left', 870);
    }

    // Editorial photography plate
    const photoY = payload.sizes && payload.shape ? 542 : 510;
    const photoH = payload.sizes && payload.shape ? 364 : 396;
    const badgeLabel = isShape
      ? 'MAISON FIT SILHOUETTE · ' + payload.shape.title.toUpperCase()
      : 'ATELIER REFERENCE · FIT VARIES BY STYLE';
    drawCoverPhoto(ctx, photo, 72, photoY, 936, photoH, 22, badgeLabel);

    rule(944);

    // Footer + QR block
    text('Scan to reopen', 76, 1038, 'bold 46px Georgia, serif', '#32241e');
    text(isShape ? 'your shape card' : 'your personal card', 76, 1094, 'bold 46px Georgia, serif', '#32241e');
    text('Private link · Zero body measurements stored.', 78, 1158, '30px system-ui, sans-serif', '#6d5549', 'left', 560);
    text('Fit varies by brand, wire & cup architecture.', 78, 1200, '28px system-ui, sans-serif', '#8b6f5f', 'left', 560);
    text('breastcalculator.com', 78, 1266, '650 34px system-ui, sans-serif', '#8f4a53');
    drawQr(ctx, makeQr, url);
  }

  async function setCard(payload) {
    const version = ++revision;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = '';
    file = null;
    preview.hidden = true;
    preview.removeAttribute('src');
    field.value = '';
    const summaryEl = card.querySelector('[data-card-summary]');
    if (summaryEl) summaryEl.textContent = '';
    const hasValid = Boolean(payload && (payload.sizes || payload.shape));
    actions.hidden = !hasValid;
    fileButton.hidden = true;
    download.removeAttribute('href');

    if (!hasValid) {
      status.textContent = 'Calculate a bra size or complete the shape profile to create a personal card.';
      return;
    }

    const params = new URLSearchParams();
    if (payload.sizes) params.set('size', payload.sizes.us);
    if (payload.shape) params.set('shape', payload.shape.key);
    const shareUrl = 'https://breastcalculator.com/bra-size-card/#' + params.toString();
    field.value = shareUrl;

    if (summaryEl) {
      if (payload.sizes && payload.shape) {
        summaryEl.textContent = 'US ' + payload.sizes.us + ' (UK ' + payload.sizes.uk + ', EU ' + payload.sizes.eu + ') · Shape profile: ' + payload.shape.title + '.';
      } else if (payload.sizes) {
        summaryEl.textContent = 'Your estimated starting size is US ' + payload.sizes.us + ', UK ' + payload.sizes.uk + ', EU ' + payload.sizes.eu + '.';
      } else {
        summaryEl.textContent = 'Your shape profile: ' + payload.shape.title + '. Suggested cuts: ' + payload.shape.cuts + '.';
      }
    }

    const photoSrc = (payload.shape && !payload.sizes)
      ? '/assets/images/atelier-shape-cover.jpg'
      : '/assets/images/home-result-bra.jpg';

    status.textContent = 'Crafting your Parisian fit card…';
    try {
      const [logo, photo, encoder] = await Promise.all([loadLogo(), loadPhoto(photoSrc), loadQrEncoder()]);
      if (version !== revision) return;
      paint(payload, logo, photo, encoder, shareUrl);
    } catch {
      if (version === revision) status.textContent = 'Could not render the card image. You can still copy your personal link above.';
      return;
    }

    const filenameSlug = payload.sizes
      ? payload.sizes.us.toLowerCase()
      : 'shape-' + payload.shape.key.toLowerCase();

    canvas.toBlob(blob => {
      if (version !== revision) return;
      if (!blob) {
        status.textContent = 'Could not save the image. You can still copy your personal link.';
        return;
      }
      status.textContent = '';
      file = new File([blob], 'breast-calculator-' + filenameSlug + '.png', { type: 'image/png' });
      objectUrl = URL.createObjectURL(file);
      preview.src = canvas.toDataURL('image/png');
      preview.hidden = false;
      download.href = objectUrl;
      download.download = file.name;
      fileButton.hidden = !(navigator.share && navigator.canShare?.({ files: [file] }));
    }, 'image/png');
  }

  function readLink() {
    const values = new URLSearchParams(location.hash.slice(1));
    const sizes = sizesFor(values.get('size') || '');
    const shape = shapeFor(values.get('shape') || '');
    const heading = document.querySelector('.site-card-viewer h1');
    if (heading) {
      heading.textContent = shape && !sizes ? 'My Breast Shape Card' : 'My Bra Size & Fit Card';
    }
    setCard(sizes || shape ? { sizes, shape } : null);
  }

  card.querySelector('[data-card-copy]').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = 'Personalized link copied.';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Select and copy the link above.';
    }
  });

  fileButton.addEventListener('click', async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: 'My Atelier Fit Card' });
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Image sharing is unavailable. Use Download PNG instead.';
    }
  });

  window.__bcOpenShapeCard = function (shapeKey, triggerEl) {
    if (isViewer) return;
    opener = triggerEl || document.activeElement;
    const shape = shapeFor(shapeKey);
    if (!shape) return;
    const titleEl = card.querySelector('#size-card-title');
    if (titleEl) titleEl.textContent = 'Your personal shape card';
    setCard({ sizes: null, shape });
    card.showModal();
  };

  if (isViewer) {
    window.addEventListener('hashchange', readLink);
    readLink();
  } else {
    const sizeTrigger = document.querySelector('[data-size-card-open]');
    if (sizeTrigger) {
      sizeTrigger.addEventListener('click', event => {
        opener = event.currentTarget;
        const sizeEl = document.getElementById('size-us');
        setCard({ sizes: sizesFor(sizeEl ? sizeEl.textContent.trim() : ''), shape: null });
        card.showModal();
      });
    }
    card.addEventListener('close', () => opener?.focus());
  }
})();
