import { el } from '../../ui/dom.js';
import { emptyState } from '../../ui/states.js';
import { captureControls } from './capture-controls.js';
import { createScanEntry } from './scan-entry.js';

export function createScanWorkspace({ onChange }) {
  const entries = [];
  const list = el('ol', { className: 'scan-pages' });
  const empty = emptyState({
    title: 'Belum ada halaman',
    body: 'Ambil foto papan tulis atau kertas catatan. Satu foto menjadi satu halaman.',
  });
  const capture = captureControls(addFiles);

  function refresh() {
    empty.hidden = entries.length > 0;
    capture.setHasPages(entries.length > 0);
    entries.forEach((entry, index) => entry.setPosition(index + 1));
    onChange();
  }

  function removeEntry(entry) {
    entries.splice(entries.indexOf(entry), 1);
    entry.element.remove();
    refresh();
  }

  async function addFiles(files) {
    const created = files.map((file) => createScanEntry({ file, onRemove: removeEntry, onChange: refresh }));
    for (const entry of created) {
      entries.push(entry);
      list.append(entry.element);
    }
    refresh();
    for (const entry of created) await entry.start();
  }

  const readyScans = () => entries.map((entry) => entry.readyScan()).filter(Boolean);

  return {
    element: el('section', { className: 'section', 'aria-labelledby': 'scan-pages-title' }, [
      el('h2', { id: 'scan-pages-title', text: 'Halaman' }),
      empty,
      list,
      capture.element,
    ]),
    count: () => entries.length,
    busy: () => entries.some((entry) => entry.busy()),
    readyScans,
  };
}
