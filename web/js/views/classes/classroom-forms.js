import { classroomApi } from '../../api/classroom-api.js';
import { el } from '../../ui/dom.js';
import { bindSubmit, field, formError, textInput } from '../../ui/form-helpers.js';
import { showToast } from '../../ui/toast.js';

export function joinClassroomForm(onJoined) {
  const code = textInput('join-code', {
    className: 'input input-code', maxLength: 6, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false,
  });
  const form = el('form', { className: 'form card', noValidate: true }, [
    el('h2', { text: 'Gabung kelas' }),
    field('Kode kelas', code, '6 karakter dari teman yang membuat kelas.'),
    formError(),
    el('button', { className: 'button button-primary', type: 'submit', text: 'Gabung ke kelas' }),
  ]);
  bindSubmit(form, async () => {
    const { classroom } = await classroomApi.join(code.value);
    form.reset();
    showToast(`Kamu bergabung ke ${classroom.courseName}.`);
    await onJoined();
  });
  return form;
}

export function createClassroomForm(onCreated) {
  const courseName = textInput('class-course-name', { placeholder: 'Contoh: Sistem Multimedia' });
  const courseCode = textInput('class-course-code', { placeholder: 'Contoh: CBK2CAB3' });
  const className = textInput('class-name');
  const form = el('form', { className: 'form', noValidate: true }, [
    field('Nama mata kuliah', courseName),
    el('div', { className: 'form-row' }, [
      field('Kode mata kuliah (opsional)', courseCode),
      field('Nama kelas (opsional)', className),
    ]),
    formError(),
    el('button', { className: 'button button-primary', type: 'submit', text: 'Buat kelas' }),
  ]);
  const details = el('details', { className: 'create-class card' }, [
    el('summary', { text: 'Buat kelas baru' }),
    form,
  ]);
  bindSubmit(form, async () => {
    const { classroom } = await classroomApi.create({
      courseName: courseName.value, courseCode: courseCode.value, className: className.value,
    });
    form.reset();
    details.open = false;
    showToast(`Kelas dibuat. Kode gabungnya ${classroom.joinCode}.`);
    await onCreated();
  });
  return details;
}
