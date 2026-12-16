(() => {
  'use strict';
  function addDownload(figure) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'save-chart';
    button.textContent = 'Save chart as PNG';
    figure.after(button);
    button.addEventListener('click', async () => {
      const form = figure.closest('[data-cup-chart]')?.querySelector('form');
      if (form && !form.reportValidity()) return;
      const source = figure.querySelector('svg, img');
      const title = figure.dataset.export || 'Cup comparison';
      const note = figure.dataset.note || 'Illustrative volumes · Weight assumes 0.94 g/cc';
      button.disabled = true;
      try {
        const image = new Image();
        image.src = source.localName === 'svg'
          ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(source))
          : source.src;
        await image.decode();
        const height = Math.round(640 * image.naturalHeight / image.naturalWidth);
        const canvas = document.createElement('canvas');
        canvas.width = 1920;
        canvas.height = (height + 158) * 3;
        const ctx = canvas.getContext('2d');
        ctx.scale(3, 3);
        ctx.fillStyle = '#fdfcf9';
        ctx.fillRect(0, 0, 640, height + 158);
        ctx.fillStyle = '#204c40';
        ctx.font = 'bold 29px Georgia, serif';
        ctx.fillText(title, 22, 43, 596);
        ctx.drawImage(image, 0, 65, 640, height);
        ctx.font = '21px Arial, sans-serif';
        ctx.fillText(note, 22, height + 101, 596);
        ctx.font = 'bold 20px Arial, sans-serif';
        ctx.fillText('BreastCalculator.com', 22, height + 136);
        const link = document.createElement('a');
        link.download = 'breast-calculator-chart.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        button.textContent = 'Save chart as PNG';
      } catch {
        button.textContent = 'Could not save. Try again';
      } finally {
        button.disabled = false;
      }
    });
  }
  document.querySelectorAll('[data-cup-chart] figure, figure[data-export]').forEach(addDownload);
  document.addEventListener('volume-drawn', event => addDownload(event.target));
})();
