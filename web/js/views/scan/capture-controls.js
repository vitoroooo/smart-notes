import { el } from '../../ui/dom.js';

function fileInput(id, props) {
  return el('input', { id, type: 'file', accept: 'image/*', className: 'visually-hidden capture-input', ...props });
}

// Input file disembunyikan secara visual tapi tetap bisa difokus; label tampil sebagai tombol.
export function captureControls(onFiles) {
  const camera = fileInput('scan-camera', { capture: 'environment' });
  const gallery = fileInput('scan-gallery', { multiple: true });
  const cameraLabel = el('label', { htmlFor: 'scan-camera', className: 'button button-primary', text: 'Ambil foto' });
  const galleryLabel = el('label', { htmlFor: 'scan-gallery', className: 'button button-secondary', text: 'Pilih dari galeri' });
  for (const input of [camera, gallery]) {
    input.addEventListener('change', () => {
      const files = [...input.files];
      input.value = '';
      if (files.length) onFiles(files);
    });
  }
  return {
    element: el('div', { className: 'capture-controls' }, [camera, cameraLabel, gallery, galleryLabel]),
    setHasPages(hasPages) {
      cameraLabel.textContent = hasPages ? 'Foto halaman berikutnya' : 'Ambil foto';
      cameraLabel.className = `button ${hasPages ? 'button-secondary' : 'button-primary'}`;
    },
  };
}
