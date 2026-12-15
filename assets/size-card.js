/* Export a size label from either calculator or from the opt-in URL fragment. */
(() => {
  'use strict';
  const card = document.querySelector('[data-size-card]');
  const calculator = window.BraCalculator;
  if (!card || !calculator) return;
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

  function sizesFor(value) {
    const match = /^(\d{2})([A-Z]{1,3})$/.exec(value);
    if (!match) return null;
    const band = Number(match[1]);
    if (band < 28 || band > 72 || band % 2 || !calculator.CUP_SIZES.includes(match[2])) return null;
    return {
      ...calculator.getSisterSizeConversion(band, match[2]),
      band, cup:match[2], cupStep:calculator.CUP_SIZES.indexOf(match[2])
    };
  }


  let qrEncoder;
  let logoImage;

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

  function drawBra(ctx, band, cupStep) {
    // Numbered bands move in two-inch label steps. The combined ordinal
    // keeps adjacent sister sizes on the same *illustrative* cup shape.
    const bandStep = (band - 28) / 2;
    const cupScale = .86 + (bandStep + cupStep) * .0075;
    const bandEnd = 310 + bandStep * 3.4;
    ctx.save();
    ctx.translate(540,731);
    ctx.scale(1.16,1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    function draw(path, fill, stroke, width = 3, dash = []) {
      const outline = new Path2D(path);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill(outline);
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.stroke(outline);
        ctx.setLineDash([]);
      }
    }
    function half() {
      draw(`M-190 13 Q-${bandEnd - 46} 12 -${bandEnd} 27 L-${bandEnd} 65
        Q-272 64 -196 99 Z`, '#dce7dd', '#655145');
      draw(`M-${bandEnd - 12} 38 Q-266 35 -199 78`, null, '#7d897d', 1.6, [5,5]);
      draw(`M-${bandEnd - 16} 30 v31 M-${bandEnd - 24} 31 v28`, null, '#8a7363', 2);
      ctx.save();
      ctx.translate(-15,0);
      ctx.scale(cupScale,cupScale);
      draw('M-163-113 L-184-185 Q-181-197-168-191 L-141-111 Z',
        '#d0dfd4','#60483a');
      draw('M-175-164 l18-5 4 13-17 5 Z M-172-157 l17-5',
        '#f8efe3','#765849',2);
      draw('M0 49 C-31 35-52 20-87-21 C-119-59-137-115-153-113 C-197-107-215-50-217-11 C-222 52-193 100-141 115 C-78 136-14 101 0 49 Z',
        '#f1dec9','#654b3d',3);
      draw('M0 49 C-31 35-52 20-87-21 C-119-59-137-115-153-113 C-185-108-202-78-211-44 C-164-53-115-15-86 1 C-57 18-35 30-2 54 Z',
        '#e0e9df','#786355',2);
      draw('M-210-43 C-159-51-117-15-86 2 C-67 14-40 28-3 52',
        null,'#897264',1.6,[5,5]);
      draw('M-210-12 C-174-15-147 6-128 33 C-115 51-108 80-111 116 M-208-5 C-177-8-153 9-135 34 C-120 55-116 79-119 115',
        null,'#8f7461',1.8);
      draw('M-215-10 C-216 61-190 100-139 115 C-83 132-18 105-2 54',
        null,'#604739',4.3);
      draw('M-211 4 C-209 63-186 97-139 110 C-83 127-28 104-9 62',
        null,'#fff7eb',1.7,[4,4]);
      ctx.restore();
    }
    ctx.save();
    ctx.scale(1,cupScale);
    draw('M-20 48 Q0 59 20 48 L52 98 Q0 78-52 98 Z','#cadccd','#60483a');
    draw('M-28 85 Q0 76 28 85',null,'#6e8272',2,[3,4]);
    ctx.restore();
    half();
    ctx.scale(-1,1);
    half();
    ctx.restore();
  }

  function drawQr(ctx, makeQr, url) {
    const qr = makeQr(0, 'M');
    qr.addData(url, 'Byte');
    qr.make();
    const count = qr.getModuleCount();
    const border = 4;
    const unit = Math.floor(360 / (count + border * 2));
    const width = unit * (count + border * 2);
    const x = 1008 - width;
    const y = 1310 - width;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, width, width);
    ctx.fillStyle = '#171713';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) ctx.fillRect(x + (border + col)*unit, y + (border + row)*unit, unit, unit);
      }
    }
  }

  function paint(sizes, logo, makeQr, url) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fcf7ee';
    ctx.fillRect(0,0,1080,1350);
    ctx.strokeStyle = '#c4aa94';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(28,28,1024,1294);

    function text(value, x, y, font, color = '#3f2c23', align = 'left', width) {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textAlign = align;
      ctx.fillText(value,x,y,width || 960);
    }
    function rule(y) {
      ctx.strokeStyle = '#d8c2b0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(68,y);
      ctx.lineTo(1012,y);
      ctx.stroke();
    }
    ctx.drawImage(logo,73,65,73,73);
    text('BREAST CALCULATOR',160,113,'bold 35px Georgia, serif');
    text('FIT CARD',1008,111,'600 29px system-ui, sans-serif','#715747','right');
    rule(163);

    text('My bra size',74,242,'bold 63px Georgia, serif');
    ctx.fillStyle = '#e1ebe3';
    ctx.fillRect(72,276,560,207);
    text('US ESTIMATE',99,325,'600 31px system-ui, sans-serif','#375747');
    text(sizes.us,98,443,'bold 123px Georgia, serif','#234539','left',495);
    for (const [label,size,y] of [['UK',sizes.uk,343],['EU',sizes.eu,444]]) {
      text(label,686,y,'600 32px system-ui, sans-serif','#725646');
      text(size,1005,y,'bold 57px Georgia, serif','#402d24','right',237);
    }
    rule(508);
    drawBra(ctx,sizes.band,sizes.cupStep);
    text('Size illustration, not to scale',540,919,'37px system-ui, sans-serif','#654f42','center',920);
    rule(948);

    text('Scan to reopen',76,1061,'bold 49px Georgia, serif');
    text('your size card',76,1117,'bold 49px Georgia, serif');
    text('Fit varies by brand and style.',79,1188,'37px system-ui, sans-serif','#614b3e','left',540);
    text('breastcalculator.com',79,1258,'650 37px system-ui, sans-serif','#2d5043');
    drawQr(ctx, makeQr, url);
  }


  async function setCard(sizes) {
    const version = ++revision;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = '';
    file = null;
    preview.hidden = true;
    preview.removeAttribute('src');
    field.value = '';
    card.querySelector('[data-card-summary]').textContent = '';
    actions.hidden = !sizes;
    fileButton.hidden = true;
    download.removeAttribute('href');
    if (!sizes) {
      status.textContent = 'Calculate a bra size to create a card.';
      return;
    }
    card.querySelector('[data-card-summary]').textContent =
      'Your estimated size is US ' + sizes.us + ', UK ' + sizes.uk + ', EU ' + sizes.eu + '.';
    field.value = 'https://breastcalculator.com/bra-size-card/#size=' + encodeURIComponent(sizes.us);
    status.textContent = 'Preparing your image…';
    try {
      const [logo, encoder] = await Promise.all([loadLogo(), loadQrEncoder()]);
      if (version !== revision) return;
      paint(sizes, logo, encoder, field.value);
    } catch {
      if (version === revision) status.textContent = 'Could not create the image. You can still copy the personal link.';
      return;
    }
    canvas.toBlob(blob => {
      if (version !== revision) return;
      if (!blob) {
        status.textContent = 'Could not save the image. You can still copy the personal link.';
        return;
      }
      status.textContent = '';
      file = new File([blob], 'breast-calculator-' + sizes.us + '.png', {type:'image/png'});
      objectUrl = URL.createObjectURL(file);
      preview.src = canvas.toDataURL('image/png');
      preview.hidden = false;
      download.href = objectUrl;
      download.download = file.name;
      fileButton.hidden = !(navigator.share && navigator.canShare?.({files:[file]}));
    }, 'image/png');
  }

  function readLink() {
    const values = new URLSearchParams(location.hash.slice(1));
    setCard(sizesFor(values.get('size') || ''));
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
      await navigator.share({files:[file],title:'My Bra Size Card'});
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = 'Image sharing is unavailable. Use Download PNG instead.';
    }
  });
  if (isViewer) {
    window.addEventListener('hashchange', readLink);
    readLink();
  } else {
    document.querySelector('[data-size-card-open]').addEventListener('click', event => {
      opener = event.currentTarget;
      setCard(sizesFor(document.getElementById('size-us').textContent.trim()));
      card.showModal();
    });
    card.addEventListener('close', () => opener?.focus());
  }
})();
