import { noteApi } from '../../api/note-api.js';
import { el } from '../../ui/dom.js';
import { classroomLabel, formatDate } from '../../ui/format.js';
import { protectedImage } from '../../ui/protected-image.js';

export function noteCard(note) {
  const thumb = protectedImage(noteApi.pagePath(note.id, 1, 'thumb'), {
    className: 'note-thumb', alt: '', width: 84, height: 108,
  });
  return el('li', {}, el('a', { className: 'note-card', href: `#/catatan/${note.id}` }, [
    thumb,
    el('div', { className: 'note-body' }, [
      el('p', { className: 'note-course', text: classroomLabel(note.classroom) }),
      el('h2', { className: 'note-title', text: note.title }),
      el('span', { className: 'week-label', text: `Pertemuan ${note.week}` }),
      el('p', {
        className: 'note-meta',
        text: `${note.uploader.name} · ${note.pageCount} halaman · ${formatDate(note.createdAt)}`,
      }),
    ]),
  ]));
}
