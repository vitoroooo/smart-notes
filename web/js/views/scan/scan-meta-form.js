import { el } from '../../ui/dom.js';
import { classroomLabel, WEEKS } from '../../ui/format.js';
import { field, selectInput, textInput } from '../../ui/form-helpers.js';

export function scanMetaForm(classrooms) {
  const onlyOne = classrooms.length === 1 ? String(classrooms[0].id) : '';
  const classroom = selectInput('scan-classroom', [
    ['', 'Pilih kelas'],
    ...classrooms.map((item) => [String(item.id), classroomLabel(item)]),
  ], onlyOne);
  const title = textInput('scan-title', { maxLength: 120, placeholder: 'Contoh: Kompresi citra lossy dan lossless' });
  const week = selectInput('scan-week', [
    ['', 'Pilih pertemuan'],
    ...WEEKS.map((number) => [String(number), `Pertemuan ${number}`]),
  ]);
  return {
    element: el('section', { className: 'card form', 'aria-labelledby': 'scan-meta-title' }, [
      el('h2', { id: 'scan-meta-title', text: 'Detail catatan' }),
      field('Kelas tujuan', classroom),
      field('Judul', title),
      field('Pertemuan ke', week),
    ]),
    read: () => ({
      classroomId: Number(classroom.value) || null,
      title: title.value.trim(),
      week: Number(week.value) || null,
    }),
  };
}
