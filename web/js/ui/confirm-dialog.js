import { el } from './dom.js';

// Dialog bawaan browser: fokus terkunci di dalam dan Escape otomatis menutup.
export function confirmAction({ title, body, confirmLabel }) {
  return new Promise((resolve) => {
    const dialog = el('dialog', { className: 'confirm-dialog', 'aria-labelledby': 'confirm-title' }, [
      el('h2', { id: 'confirm-title', text: title }),
      el('p', { className: 'muted confirm-body', text: body }),
      el('form', { method: 'dialog', className: 'board-actions' }, [
        el('button', { className: 'button button-secondary', value: 'cancel', text: 'Batal' }),
        el('button', { className: 'button button-danger', value: 'confirm', text: confirmLabel }),
      ]),
    ]);
    dialog.addEventListener('close', () => {
      resolve(dialog.returnValue === 'confirm');
      dialog.remove();
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
