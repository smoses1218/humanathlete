(() => {
  const form = document.getElementById('order-form');
  const items = document.getElementById('order-items');
  const add = document.getElementById('add-item');
  const total = document.getElementById('order-total');
  const status = document.getElementById('order-status');
  const template = items.firstElementChild.cloneNode(true);
  const SHIPPING = 999; // cents
  const money = cents => '$' + (cents / 100).toFixed(2);
  const rows = () => [...items.children];
  const itemSelect = row => row.querySelector('[data-part="Item"]');

  function refresh() {
    let sum = 0;
    rows().forEach((row, i) => {
      row.querySelectorAll('[data-part]').forEach(el => { el.name = `${el.dataset.part} ${i + 1}`; });
      row.querySelector('legend').textContent = `Item ${i + 1}`;
      row.querySelector('.remove').hidden = rows().length === 1;
      const price = Number(itemSelect(row).selectedOptions[0].dataset.price || 0);
      const qty = Math.max(0, parseInt(row.querySelector('[data-part="Quantity"]').value, 10) || 0);
      sum += price * 100 * qty;
    });
    const text = sum ? money(sum + SHIPPING) : '';
    total.textContent = text ? `Total: ${text}, including $9.99 shipping` : 'Choose an item to see your total.';
    form.elements['Total with shipping'].value = text;
  }

  function addRow(item) {
    const row = template.cloneNode(true);
    items.append(row);
    if (item) itemSelect(row).value = item;
    refresh();
    return row;
  }

  add.hidden = false;
  add.addEventListener('click', () => itemSelect(addRow()).focus());
  items.addEventListener('click', e => {
    if (!e.target.matches('.remove')) return;
    e.target.closest('fieldset').remove();
    refresh();
    add.focus();
  });
  form.addEventListener('input', refresh);

  // "Order this" buttons put their item in the form.
  document.querySelectorAll('[data-item]').forEach(link => link.addEventListener('click', () => {
    const name = link.dataset.item;
    if (rows().some(r => itemSelect(r).value === name)) return;
    const empty = rows().find(r => !itemSelect(r).value);
    if (empty) { itemSelect(empty).value = name; refresh(); } else addRow(name);
  }));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    status.className = '';
    status.textContent = 'Sending your order…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      rows().slice(1).forEach(r => r.remove());
      refresh();
      status.textContent = 'Thank you! We have your order request. We’ll email you to confirm it and arrange payment.';
    } catch {
      status.className = 'error';
      status.textContent = 'Your order didn’t send. Please try again, or email snydermak04@yahoo.com.';
    }
    button.disabled = false;
    status.focus();
  });

  refresh();
})();
