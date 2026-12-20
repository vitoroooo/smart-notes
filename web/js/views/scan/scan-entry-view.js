import { el } from '../../ui/dom.js';
import { formatBytes, savingPercent } from '../../ui/format.js';
import { filterPicker } from './filter-picker.js';

const SOURCE_TEXT = {
  auto: 'Tepi kertas terdeteksi otomatis.',
  manual: 'Sudut diatur manual.',
  full: 'Tepi tidak terdeteksi, seluruh foto dipakai. Atur sudut bila perlu.',
};

function sizeText({ original, uploaded, page }) {
  return `Foto asli ${formatBytes(original)}, dikirim ${formatBytes(uploaded)}, `
    + `hasil akhir ${formatBytes(page)} (hemat ${savingPercent(original, page)}%).`;
}

export function scanEntryView({ onFilter, onAdjust, onRemove }) {
  const heading = el('h3', { text: 'Halaman' });
  const status = el('p', { className: 'scan-status', 'aria-live': 'polite' });
  const progress = el('div', { className: 'progress', 'aria-hidden': 'true' });
  const preview = el('img', { className: 'scan-preview', alt: '', hidden: true });
  const sizes = el('p', { className: 'scan-sizes muted' });
  const filters = filterPicker(onFilter);
  const adjust = el('button', { className: 'button button-secondary button-small', type: 'button', text: 'Atur sudut', onclick: onAdjust });
  const remove = el('button', { className: 'button button-danger button-small', type: 'button', text: 'Hapus halaman', onclick: onRemove });
  const element = el('li', { className: 'card scan-page' }, [
    el('div', { className: 'scan-page-head' }, [heading, status]),
    progress, preview, sizes, filters.element,
    el('div', { className: 'board-actions' }, [adjust, remove]),
  ]);

  function setControls(enabled, hasScan) {
    filters.setDisabled(!enabled || !hasScan);
    adjust.disabled = !enabled || !hasScan;
    remove.disabled = !enabled;
  }

  function settle(message, isError) {
    element.removeAttribute('aria-busy');
    progress.hidden = true;
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }

  return {
    element,
    setPosition(position) {
      heading.textContent = `Halaman ${position}`;
      preview.alt = `Hasil pindai halaman ${position}`;
    },
    showBusy(message) {
      element.setAttribute('aria-busy', 'true');
      progress.hidden = false;
      status.textContent = message;
      status.classList.remove('is-error');
      setControls(false, true);
    },
    showReady(scan, previewUrl) {
      settle(SOURCE_TEXT[scan.cornerSource] ?? '', false);
      preview.src = previewUrl;
      preview.hidden = false;
      sizes.textContent = sizeText(scan.sizes);
      filters.setValue(scan.filter);
      setControls(true, true);
    },
    showError(message, hasScan) {
      settle(message, true);
      setControls(true, hasScan);
    },
  };
}
