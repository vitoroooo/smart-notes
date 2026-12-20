import { classroomApi } from '../../api/classroom-api.js';
import { noteApi } from '../../api/note-api.js';
import { boardBand, linkButton } from '../../ui/board-band.js';
import { el } from '../../ui/dom.js';
import { emptyState, errorState, loadingState } from '../../ui/states.js';
import { feedFilters } from './feed-filters.js';
import { noteCard } from './note-card.js';

export function renderFeed(container, { query }) {
  const filters = { classroomId: query.get('kelas') ?? '', week: query.get('pertemuan') ?? '' };
  const page = el('div', { className: 'page' });
  container.append(
    boardBand({
      title: 'Catatan kelasmu',
      subtitle: 'Hasil pindai teman sekelas, terbaru di atas.',
      actions: [linkButton('#/pindai', 'Pindai catatan', 'primary')],
    }),
    page,
  );
  loadFeed(page, filters);
}

async function loadFeed(page, filters) {
  page.replaceChildren(loadingState('Memuat kelas dan catatan…'));
  try {
    const { classrooms } = await classroomApi.list();
    if (!page.isConnected) return;
    if (classrooms.length === 0) {
      page.replaceChildren(noClassroomState());
      return;
    }
    const list = el('section', { className: 'section', 'aria-label': 'Daftar catatan' });
    const onChange = (next) => {
      history.replaceState(null, '', feedHash(next));
      loadNotes(list, next);
    };
    page.replaceChildren(feedFilters(classrooms, filters, onChange), list);
    await loadNotes(list, filters);
  } catch (error) {
    if (page.isConnected) page.replaceChildren(errorState(error, () => loadFeed(page, filters)));
  }
}

async function loadNotes(list, filters) {
  list.setAttribute('aria-busy', 'true');
  list.replaceChildren(loadingState('Memuat catatan…'));
  try {
    const { notes } = await noteApi.list(filters);
    if (!list.isConnected) return;
    list.replaceChildren(notes.length ? el('ul', { className: 'note-list' }, notes.map(noteCard)) : noNotesState(filters));
  } catch (error) {
    if (list.isConnected) list.replaceChildren(errorState(error, () => loadNotes(list, filters)));
  } finally {
    list.removeAttribute('aria-busy');
  }
}

function feedHash({ classroomId, week }) {
  const params = new URLSearchParams();
  if (classroomId) params.set('kelas', classroomId);
  if (week) params.set('pertemuan', week);
  return params.size ? `#/?${params}` : '#/';
}

function noClassroomState() {
  return emptyState({
    title: 'Kamu belum bergabung ke kelas mana pun',
    body: 'Minta kode kelas dari teman, atau buat kelas untuk mata kuliahmu.',
    actions: [linkButton('#/kelas', 'Buka halaman Kelas', 'primary')],
  });
}

function noNotesState(filters) {
  const filtered = Boolean(filters.classroomId || filters.week);
  return emptyState({
    title: filtered ? 'Belum ada catatan untuk pilihan ini' : 'Belum ada catatan di kelasmu',
    body: filtered ? 'Coba pilih kelas atau pertemuan lain.' : 'Foto papan tulis atau catatanmu, lalu bagikan ke kelas.',
    actions: filtered ? [linkButton('#/', 'Tampilkan semua catatan')] : [linkButton('#/pindai', 'Pindai catatan pertama', 'primary')],
  });
}
