import { noteApi } from '../../api/note-api.js';
import { el } from '../../ui/dom.js';
import { formatBytes } from '../../ui/format.js';
import { formError } from '../../ui/form-helpers.js';
import { showToast } from '../../ui/toast.js';

const LABEL = 'Terbitkan ke kelas';

function missingDetail({ classroomId, title, week }) {
  if (!classroomId) return 'Pilih kelas tujuan terlebih dahulu.';
  if (title.length < 3) return 'Judul minimal 3 karakter.';
  if (!week) return 'Pilih pertemuan ke berapa.';
  return null;
}

export function publishSection({ meta, workspace }) {
  const summary = el('p', { className: 'muted' });
  const error = formError();
  const button = el('button', { className: 'button button-primary', type: 'button', text: LABEL });

  function update() {
    const scans = workspace.readyScans();
    const total = scans.reduce((sum, scan) => sum + scan.sizes.page, 0);
    summary.textContent = scans.length
      ? `${scans.length} halaman siap dibagikan, total ${formatBytes(total)}.`
      : 'Tambahkan minimal satu halaman sebelum menerbitkan.';
    button.hidden = workspace.count() === 0;
    button.disabled = scans.length === 0 || workspace.busy();
  }

  button.addEventListener('click', async () => {
    const details = meta.read();
    error.textContent = missingDetail(details) ?? '';
    if (error.textContent) return;
    button.disabled = true;
    button.textContent = 'Menerbitkan…';
    try {
      const scanIds = workspace.readyScans().map((scan) => scan.id);
      const { note } = await noteApi.publish({ ...details, scanIds });
      showToast('Catatan diterbitkan ke kelas.');
      location.hash = `#/catatan/${note.id}`;
    } catch (failure) {
      error.textContent = failure.message;
      button.textContent = LABEL;
      update();
    }
  });

  update();
  return {
    element: el('section', { className: 'section publish-section', 'aria-label': 'Terbitkan catatan' }, [summary, error, button]),
    update,
  };
}
