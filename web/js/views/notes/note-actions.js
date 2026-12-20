import { noteApi } from '../../api/note-api.js';
import { confirmAction } from '../../ui/confirm-dialog.js';
import { el } from '../../ui/dom.js';
import { saveBlob } from '../../ui/download.js';
import { showToast } from '../../ui/toast.js';

export function noteActions(note) {
  const pdf = el('button', { className: 'button button-primary', type: 'button', text: 'Unduh PDF' });
  pdf.addEventListener('click', () => downloadPdf(note, pdf));
  const actions = [pdf];
  if (note.canDelete) {
    actions.push(el('button', {
      className: 'button button-secondary',
      type: 'button',
      text: 'Hapus catatan',
      onclick: () => removeNote(note),
    }));
  }
  return el('div', { className: 'board-actions' }, actions);
}

async function downloadPdf(note, button) {
  button.disabled = true;
  button.textContent = 'Menyiapkan PDF…';
  try {
    const { blob, filename } = await noteApi.downloadPdf(note.id);
    saveBlob(blob, filename ?? 'catatan.pdf');
  } catch (error) {
    showToast(error.message, { tone: 'error' });
  } finally {
    button.disabled = false;
    button.textContent = 'Unduh PDF';
  }
}

async function removeNote(note) {
  const confirmed = await confirmAction({
    title: 'Hapus catatan ini?',
    body: 'Semua halaman dan PDF-nya ikut terhapus untuk seluruh anggota kelas.',
    confirmLabel: 'Hapus catatan',
  });
  if (!confirmed) return;
  try {
    await noteApi.remove(note.id);
    showToast('Catatan dihapus.');
    location.hash = '#/';
  } catch (error) {
    showToast(error.message, { tone: 'error' });
  }
}
