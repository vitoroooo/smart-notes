import { classroomApi } from '../../api/classroom-api.js';
import { boardBand } from '../../ui/board-band.js';
import { el } from '../../ui/dom.js';
import { emptyState, errorState, loadingState } from '../../ui/states.js';
import { classroomCard } from './classroom-card.js';
import { createClassroomForm, joinClassroomForm } from './classroom-forms.js';

export function renderClasses(container) {
  const list = el('section', { className: 'section', 'aria-labelledby': 'my-classes-title' });
  const refresh = () => loadClassrooms(list);
  container.append(
    boardBand({
      title: 'Kelas',
      subtitle: 'Gabung dengan kode dari teman, atau buat kelas untuk mata kuliahmu.',
    }),
    el('div', { className: 'page' }, [joinClassroomForm(refresh), list, createClassroomForm(refresh)]),
  );
  refresh();
}

async function loadClassrooms(list) {
  const heading = el('h2', { id: 'my-classes-title', text: 'Kelas saya' });
  list.replaceChildren(heading, loadingState('Memuat kelas…'));
  try {
    const { classrooms } = await classroomApi.list();
    if (!list.isConnected) return;
    const content = classrooms.length
      ? el('ul', { className: 'classroom-list' }, classrooms.map(classroomCard))
      : emptyState({
        title: 'Belum ada kelas',
        body: 'Masukkan kode dari temanmu, atau buat kelas baru lewat formulir di bawah.',
      });
    list.replaceChildren(heading, content);
  } catch (error) {
    if (list.isConnected) list.replaceChildren(heading, errorState(error, () => loadClassrooms(list)));
  }
}
