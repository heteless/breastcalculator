/* Compare garment measurements in memory. Do not put entries in the URL. */
(() => {
  'use strict';
  const form = document.getElementById('compare-bras');
  if (!form) return;
  const unit = form.elements.unit;
  const fields = Array.from(form.querySelectorAll('input'));
  const result = document.getElementById('compare-diff');
  const pairs = [
    ['Flat band', 'longer', 'shorter'],
    ['Wire span', 'wider', 'narrower'],
    ['Cup depth', 'deeper', 'shallower']
  ];
  // Preserve the original precision when the user switches units repeatedly.
  const inches = new Map();
  const scale = () => unit.value === 'cm' ? 2.54 : 1;
  const round = n => Number(n.toFixed(2));
  function read(field) {
    inches.delete(field);
    if (field.validity.valid && field.value !== '') {
      inches.set(field, field.valueAsNumber / scale());
    }
    field.setAttribute('aria-invalid', String(!field.validity.valid));
  }
  function show() {
    const lines = [];
    pairs.forEach(([name, plus, minus], i) => {
      const a = fields[i*2], b = fields[i*2+1];
      if (!a.validity.valid || !b.validity.valid) {
        lines.push(name + ' — use a positive number up to ' + a.max + ' ' + unit.value + '.');
      } else if (inches.has(a) && inches.has(b)) {
        const d = round((inches.get(b) - inches.get(a)) * scale());
        lines.push(name + ' — ' + (d === 0 ? 'same to two decimal places.' :
          Math.abs(d) + ' ' + unit.value + ' ' + (d > 0 ? plus : minus) + '.'));
      } else if (inches.has(a) || inches.has(b)) {
        lines.push(name + ' — add the measurement for bra ' + (inches.has(a) ? 'B.' : 'A.'));
      }
    });
    const wA = inches.get(fields[2]), wB = inches.get(fields[3]);
    const dA = inches.get(fields[4]), dB = inches.get(fields[5]);
    const classifyRatio = r => r < 1.30 ? 'Shallow' : r <= 1.50 ? 'Balanced' : r <= 1.75 ? 'Projected' : 'Very Deep';
    if (wA > 0 && dA > 0 && wB > 0 && dB > 0) {
      const rA = dA / wA, rB = dB / wB, diff = round(rB - rA);
      lines.push(`Depth Ratio (Depth ÷ Width) — A: ${rA.toFixed(2)} (${classifyRatio(rA)}), B: ${rB.toFixed(2)} (${classifyRatio(rB)}), Δ = ${diff >= 0 ? '+' : ''}${diff.toFixed(2)} (${diff === 0 ? 'same projection ratio' : diff > 0 ? 'B is deeper per unit of wire width' : 'B is shallower per unit of wire width'}).`);
    } else if (wA > 0 && dA > 0) {
      const rA = dA / wA;
      lines.push(`Depth Ratio — Bra A: ${rA.toFixed(2)} (${classifyRatio(rA)}). Add Bra B width and depth to compare.`);
    } else if (wB > 0 && dB > 0) {
      const rB = dB / wB;
      lines.push(`Depth Ratio — Bra B: ${rB.toFixed(2)} (${classifyRatio(rB)}). Add Bra A width and depth to compare.`);
    }
    if (!lines.length) lines.push('Fill in both sides of any row to start.');
    result.replaceChildren(...lines.map(text => {
      const item = document.createElement('li');
      item.textContent = text;
      return item;
    }));
  }
  function convert() {
    for (const field of fields) {
      field.min = unit.value === 'cm' ? '0.0254' : '0.01';
      field.max = String(250 * scale());
      field.value = inches.has(field) ? String(Number((inches.get(field)*scale()).toFixed(4))) : '';
      field.setAttribute('aria-invalid','false');
    }
    show();
  }
  fields.forEach(field => field.addEventListener('input', () => {
    read(field);
    show();
  }));
  unit.addEventListener('change', convert);
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('reset', () => {
    inches.clear();
    setTimeout(convert, 0);
  });
  const example = document.getElementById('compare-example');
  example.addEventListener('click', () => {
    if (fields.some(f => f.value || f.validity.badInput) &&
        !window.confirm('Replace your measurements with the example?')) return;
    [26,26,5.5,6,9,8.5].forEach((n,i) => inches.set(fields[i],n));
    convert();
  });
  document.getElementById('print-bras').addEventListener('click', () => window.print());
  fields.forEach(read);
  show();
})();
