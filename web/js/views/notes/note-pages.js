import { noteApi } from '../../api/note-api.js';
import { el } from '../../ui/dom.js';
import { saveBlob } from '../../ui/download.js';
import { formatBytes } from '../../ui/format.js';
import { protectedImage } from '../../ui/protected-image.js';
import { showToast } from '../../ui/toast.js';

export function pageList(note) {
  return el('ol', { className: 'page-list', 'aria-label': 'Halaman catatan' },
    note.pages.map((page) => pageItem(note, page)));
}

function pageItem(note, page) {
  const image = protectedImage(noteApi.pagePath(note.id, page.position), {
    alt: `Halaman ${page.position} dari catatan ${note.title}`,
    width: page.width,
    height: page.height,
  });
  const download = el('button', {
    className: 'button button-secondary button-small',
    type: 'button',
    text: 'Unduh WebP',
    'aria-label': `Unduh halaman ${page.position} sebagai WebP`,
    onclick: () => downloadPage(note, page.position),
  });
  return el('li', {}, el('figure', { className: 'page-figure' }, [
    image,
    el('figcaption', { className: 'page-caption' }, [
      el('span', { text: `Halaman ${page.position} dari ${note.pageCount} · ${formatBytes(page.bytes)}` }),
      download,
    ]),
  ]));
}

async function downloadPage(note, position) {
  try {
    const { blob, filename } = await noteApi.downloadPage(note.id, position);
    saveBlob(blob, filename ?? `halaman-${position}.webp`);
  } catch (error) {
    showToast(error.message, { tone: 'error' });
  }
}
