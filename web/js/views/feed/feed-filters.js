import { el } from '../../ui/dom.js';
import { classroomLabel, WEEKS } from '../../ui/format.js';
import { field, selectInput } from '../../ui/form-helpers.js';

export function feedFilters(classrooms, filters, onChange) {
  const classroom = selectInput('filter-classroom', [
    ['', 'Semua kelas'],
    ...classrooms.map((item) => [String(item.id), classroomLabel(item)]),
  ], filters.classroomId);
  const week = selectInput('filter-week', [
    ['', 'Semua pertemuan'],
    ...WEEKS.map((number) => [String(number), `Pertemuan ${number}`]),
  ], filters.week);
  const emit = () => onChange({ classroomId: classroom.value, week: week.value });
  classroom.addEventListener('change', emit);
  week.addEventListener('change', emit);
  return el('form', {
    className: 'filters',
    role: 'search',
    'aria-label': 'Saring catatan',
    onsubmit: (event) => event.preventDefault(),
  }, [field('Kelas', classroom), field('Pertemuan', week)]);
}
