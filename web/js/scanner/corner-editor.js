import { el } from '../ui/dom.js';
import { createCornerStage } from './corner-stage.js';

const FULL_FRAME = [[0, 0], [1, 0], [1, 1], [0, 1]];

export function openCornerEditor({ photoUrl, corners }) {
  return new Promise((resolve) => {
    const stage = createCornerStage(photoUrl, corners, 'corner-help');
    let result = null;
    const dialog = el('dialog', { className: 'corner-dialog', 'aria-labelledby': 'corner-title' }, [
      el('h2', { id: 'corner-title', text: 'Atur sudut halaman' }),
      el('p', {
        className: 'muted', id: 'corner-help',
        text: 'Seret titik kuning ke sudut kertas atau papan. Dengan keyboard: pilih titik, lalu tekan tombol panah (Shift untuk langkah besar).',
      }),
      stage.element,
      el('div', { className: 'board-actions' }, [
        el('button', { className: 'button button-secondary', type: 'button', text: 'Pakai seluruh foto', onclick: () => stage.setCorners(FULL_FRAME) }),
        el('button', { className: 'button button-secondary', type: 'button', text: 'Batal', onclick: () => dialog.close() }),
        el('button', {
          className: 'button button-primary', type: 'button', text: 'Terapkan sudut',
          onclick: () => {
            result = stage.corners();
            dialog.close();
          },
        }),
      ]),
    ]);
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(result);
    });
    document.body.append(dialog);
    dialog.showModal();
  });
}
