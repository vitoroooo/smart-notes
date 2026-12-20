import { el } from './dom.js';

const DURATION_MS = 4000;

export function showToast(message, { tone = 'info' } = {}) {
  const region = document.querySelector('.toast-region');
  const toast = el('p', { className: tone === 'error' ? 'toast toast-error' : 'toast', text: message });
  region.append(toast);
  setTimeout(() => toast.remove(), DURATION_MS);
}
