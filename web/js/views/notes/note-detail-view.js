import { noteApi } from '../../api/note-api.js';
import { boardBand } from '../../ui/board-band.js';
import { el } from '../../ui/dom.js';
import { classroomLabel, formatBytes, formatDate, savingPercent } from '../../ui/format.js';
import { errorState, loadingState } from '../../ui/states.js';
import { noteActions } from './note-actions.js';
import { pageList } from './note-pages.js';

export function renderNoteDetail(container, { params }) {
  const band = boardBand({ title: 'Catatan' });
  const page = el('div', { className: 'page' });
  container.append(band, page);
  loadNote(band, page, params.id);
}

async function loadNote(band, page, id) {
  page.replaceChildren(loadingState('Memuat catatan…'));
  try {
    const { note } = await noteApi.get(id);
    if (!page.isConnected) return;
    fillBand(band, note);
    page.replaceChildren(
      el('p', { className: 'card size-summary', text: sizeSummary(note) }),
      pageList(note),
      el('a', { href: '#/', text: 'Kembali ke beranda' }),
    );
  } catch (error) {
    if (!page.isConnected) return;
    const retry = [403, 404].includes(error.status) ? null : () => loadNote(band, page, id);
    page.replaceChildren(errorState(readable(error), retry));
  }
}

function fillBand(band, note) {
  const inner = band.firstElementChild;
  inner.querySelector('h1').textContent = note.title;
  inner.append(
    el('p', { text: `${classroomLabel(note.classroom)} · Pertemuan ${note.week}` }),
    el('p', { text: `Diunggah ${note.uploader.name} (${note.uploader.nim}) · ${formatDate(note.createdAt)}` }),
    noteActions(note),
  );
}

function sizeSummary(note) {
  const { original, stored } = note.sizes;
  return `${note.pageCount} halaman. Foto asli ${formatBytes(original)} menjadi ${formatBytes(stored)} `
    + `setelah dipotong dan dikompresi ke WebP (hemat ${savingPercent(original, stored)}%).`;
}

function readable(error) {
  if (error.status === 403) return new Error('Kamu bukan anggota kelas pemilik catatan ini.');
  if (error.status === 404) return new Error('Catatan tidak ditemukan atau sudah dihapus.');
  return error;
}
