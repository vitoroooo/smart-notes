import { scanApi } from '../../api/scan-api.js';
import { openCornerEditor } from '../../scanner/corner-editor.js';
import { precompress } from '../../scanner/precompress.js';
import { scanEntryView } from './scan-entry-view.js';

// Satu halaman pindai: unggah, ganti filter, atur sudut, atau buang.
export function createScanEntry({ file, onRemove, onChange }) {
  let scan = null;
  let photoBlob = null;
  let photoUrl = null;
  let previewUrl = null;
  let busy = false;

  async function run(message, task) {
    busy = true;
    view.showBusy(message);
    onChange();
    try {
      await task();
      view.showReady(scan, previewUrl);
    } catch (error) {
      view.showError(error.message, Boolean(scan));
    } finally {
      busy = false;
      onChange();
    }
  }

  async function refreshPreview() {
    const { blob } = await scanApi.preview(scan.id);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(blob);
  }

  const update = (message, changes) => run(message, async () => {
    scan = (await scanApi.update(scan.id, changes)).scan;
    await refreshPreview();
  });

  async function adjustCorners() {
    photoUrl ??= URL.createObjectURL(photoBlob);
    const corners = await openCornerEditor({ photoUrl, corners: scan.corners });
    if (corners) await update('Memotong ulang sesuai sudut baru…', { corners });
  }

  function remove() {
    if (scan) scanApi.remove(scan.id).catch(() => {});
    for (const url of [photoUrl, previewUrl]) if (url) URL.revokeObjectURL(url);
    onRemove(entry);
  }

  const view = scanEntryView({
    onFilter: (filter) => update('Menerapkan filter…', { filter }),
    onAdjust: adjustCorners,
    onRemove: remove,
  });

  const entry = {
    element: view.element,
    setPosition: view.setPosition,
    start: () => run('Mengompres dan mengunggah foto…', async () => {
      photoBlob = (await precompress(file)).blob;
      scan = (await scanApi.upload(photoBlob, file.size)).scan;
      await refreshPreview();
    }),
    busy: () => busy,
    readyScan: () => (scan && !busy ? scan : null),
  };
  return entry;
}
