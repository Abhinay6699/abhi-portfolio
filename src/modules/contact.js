// Inquiry form. With no backend, the only honest option is a mailto: hand-off, and only
// when an email address is configured. The UI never claims a message was "sent".
import { config } from '../config.js';

export function initContact() {
  const form = document.getElementById('inquiry');
  const email = config.links.email;
  if (!form || !email) return () => {};
  form.hidden = false;
  const note = document.getElementById('form-note');

  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    subject: (v) => (v.trim().length >= 3 ? '' : 'Please add a short subject.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Please write at least a sentence.'),
  };

  const onSubmit = (e) => {
    e.preventDefault();
    let first = null;
    const data = {};
    Object.keys(rules).forEach((k) => {
      const input = form.elements[k];
      const msg = rules[k](input.value);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      input.parentElement.querySelector('.err').textContent = msg;
      if (msg && !first) first = input;
      data[k] = input.value.trim();
    });
    if (first) { first.focus(); note.textContent = ''; return; }
    const body = `${data.message}\n\n— ${data.name} (${data.email})`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Your email app should open with the message ready to send. Nothing has been sent yet.';
  };
  form.addEventListener('submit', onSubmit);
  return () => form.removeEventListener('submit', onSubmit);
}
