import { el } from './dom.js';

export function field(label, input, hint) {
  const children = [el('label', { htmlFor: input.id, text: label }), input];
  if (hint) {
    const hintId = `${input.id}-hint`;
    input.setAttribute('aria-describedby', hintId);
    children.push(el('p', { className: 'field-hint', id: hintId, text: hint }));
  }
  return el('div', { className: 'field' }, children);
}

export function textInput(id, props = {}) {
  return el('input', { className: 'input', id, name: id, type: 'text', ...props });
}

export function selectInput(id, options, value = '') {
  const select = el('select', { className: 'select', id, name: id },
    options.map(([optionValue, label]) => el('option', { value: optionValue, text: label })));
  select.value = value;
  return select;
}

export function formError() {
  return el('p', { className: 'form-error', role: 'alert' });
}

// Mengunci tombol selama proses dan menampilkan pesan error dari server di form.
export function bindSubmit(form, handler) {
  const button = form.querySelector('[type="submit"]');
  const error = form.querySelector('.form-error');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Memproses…';
    error.textContent = '';
    try {
      await handler();
    } catch (failure) {
      error.textContent = failure.message;
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
