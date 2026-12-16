(() => {
  const form = document.querySelector('#cc-form');
  const output = document.querySelector('#cc-results');
  const {left, right, equal} = form.elements;
  function update() {
    right.disabled = equal.checked;
    right.closest('label').hidden = equal.checked;
    output.hidden = true;
    output.replaceChildren();
    if (!form.checkValidity()) return;
    const first = left.valueAsNumber;
    const second = equal.checked ? first : right.valueAsNumber;
    const rows = [['Left', first], ['Right', second], ['Both', first + second]];
    const table = document.createElement('table');
    table.innerHTML = '<thead><tr><th>Side</th><th>lb</th><th>oz</th><th>g</th><th>kg</th></tr></thead>';
    const body = table.createTBody();
    for (const [label, volume] of rows) {
      const grams = volume * 0.94;
      const pounds = grams / 453.59237;
      const row = body.insertRow();
      row.innerHTML = '<th scope="row">' + label + '</th>';
      for (const value of [pounds.toFixed(2), (pounds*16).toFixed(2), Math.round(grams), (grams/1000).toFixed(3)]) {
        row.insertCell().textContent = value;
      }
    }
    const note = document.createElement('p');
    note.textContent = equal.checked ? 'Both sides use the same volume.' : 'Each side uses its own volume.';
    const wrap = document.createElement('div');
    wrap.className = 'table-wrap';
    wrap.append(table);
    const estimate = document.createElement('strong');
    estimate.className = 'cc-total';
    const total = (first + second) * 0.94;
    estimate.textContent = (total / 453.59237).toFixed(2) + ' lb combined';
    note.textContent += ' Assumes 0.94 g/cc.';
    output.append(estimate, note, wrap);
    output.hidden = false;
  }
  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
  });
  update();
})();
