import { classroomApi } from '../../api/classroom-api.js';
import { boardBand, linkButton } from '../../ui/board-band.js';
import { el } from '../../ui/dom.js';
import { emptyState, errorState, loadingState } from '../../ui/states.js';
import { publishSection } from './publish-section.js';
import { scanMetaForm } from './scan-meta-form.js';
import { createScanWorkspace } from './scan-workspace.js';

export function renderScan(container) {
  const page = el('div', { className: 'page' });
  container.append(
    boardBand({
      title: 'Pindai catatan',
      subtitle: 'Tepi kertas dipotong otomatis, lalu dikompresi dan diberi watermark nama serta NIM-mu.',
    }),
    page,
  );
  start(page);
}

async function start(page) {
  page.replaceChildren(loadingState('Memuat kelasmu…'));
  try {
    const { classrooms } = await classroomApi.list();
    if (!page.isConnected) return;
    if (classrooms.length === 0) {
      page.replaceChildren(emptyState({
        title: 'Gabung ke kelas dulu',
        body: 'Catatan selalu dibagikan ke satu kelas. Gabung dengan kode dari teman atau buat kelas baru.',
        actions: [linkButton('#/kelas', 'Buka halaman Kelas', 'primary')],
      }));
      return;
    }
    const meta = scanMetaForm(classrooms);
    let publisher = null;
    const workspace = createScanWorkspace({ onChange: () => publisher?.update() });
    publisher = publishSection({ meta, workspace });
    page.replaceChildren(meta.element, workspace.element, publisher.element);
  } catch (error) {
    if (page.isConnected) page.replaceChildren(errorState(error, () => start(page)));
  }
}
