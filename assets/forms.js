// Sends a form to Formspree and reports the result in its .status line.
async function sendForm(form, { data = new FormData(form), sending, sent, failed, onSent }) {
  const button = form.querySelector('[type="submit"]');
  const status = form.querySelector('.status');
  button.disabled = true;
  status.classList.remove('error');
  status.textContent = sending;
  try {
    const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    if (onSent) onSent();
    status.textContent = sent;
  } catch {
    status.classList.add('error');
    status.textContent = failed;
  }
  button.disabled = false;
  status.focus();
}

(() => {
  const form = document.getElementById('contact-form');
  const texts = form.elements['Permission to text'];
  const phone = form.elements['Phone'];
  const sync = () => { phone.required = texts.checked; }; // a number is only needed for texting
  texts.addEventListener('change', sync);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    if (!texts.checked) data.set('Permission to text', 'No');
    sendForm(form, {
      data,
      sending: 'Sending…',
      sent: 'Thank you! We got your information and will be in touch.',
      failed: 'That didn’t send. Please try again, or email humanathleteshop@gmail.com.',
      onSent: sync,
    });
  });
})();
