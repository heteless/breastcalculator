/* Export a size label from either calculator or from the opt-in URL fragment. */
(() => {
  'use strict';
  const card = document.querySelector('[data-size-card]');
  const calculator = window.BraCalculator;
  if (!card || !calculator) return;
  const isViewer = card.tagName !== 'DIALOG';
  const canvas = card.querySelector('canvas');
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
    return calculator.getSisterSizeConversion(band, match[2]);
  }

  function paint(sizes) {
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f6e9dd';
    ctx.fillRect(0,0,1080,1350);
    ctx.strokeStyle = '#b18b73';
    ctx.lineWidth = 3;
    ctx.strokeRect(60,60,960,1230);
    ctx.strokeStyle = '#dac2b0';
    ctx.strokeRect(81,81,918,1188);

    function text(value, x, y, font, color = '#3f2c23') {
      ctx.fillStyle = color;
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.fillText(value,x,y);
    }

    text('BREAST CALCULATOR',540,190,'600 36px system-ui, sans-serif','#674b3b');
    text('My bra size',540,322,'600 86px Georgia, serif');
    ctx.fillStyle = '#dce8df';
    ctx.fillRect(166,410,748,318);
    ctx.strokeStyle = '#98af9f';
    ctx.strokeRect(166,410,748,318);
    text('US ESTIMATE',540,500,'600 35px system-ui, sans-serif','#345647');
    text(sizes.us,540,653,'bold 136px Georgia, serif','#274a3b');
    ctx.strokeStyle = '#b48c72';
    ctx.beginPath();
    ctx.moveTo(216,800);
    ctx.lineTo(864,800);
    ctx.moveTo(540,862);
    ctx.lineTo(540,999);
    ctx.stroke();
    for (const [x,label,size] of [[350,'UK',sizes.uk],[730,'EU',sizes.eu]]) {
      text(label,x,884,'600 31px system-ui, sans-serif','#674b3b');
      text(size,x,970,'600 68px Georgia, serif');
    }
    text('Starting sizes for trying on',540,1101,'600 37px Georgia, serif');
    text('Check the size chart for your bra’s brand and style.',540,1164,'28px system-ui, sans-serif','#674b3b');
    text('breastcalculator.com',540,1230,'600 25px system-ui, sans-serif','#345647');
  }

  function setCard(sizes) {
    const version = ++revision;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = '';
    file = null;
    canvas.hidden = !sizes;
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
    status.textContent = '';
    paint(sizes);
    canvas.toBlob(blob => {
      if (version !== revision || !blob) return;
      file = new File([blob], 'breast-calculator-' + sizes.us + '.png', {type:'image/png'});
      objectUrl = URL.createObjectURL(file);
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
