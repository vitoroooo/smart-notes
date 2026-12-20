import { el } from './dom.js';

export function loadingState(text) {
  return el('div', { className: 'state', role: 'status' }, [
    el('p', { className: 'state-title', text }),
    el('div', { className: 'progress', 'aria-hidden': 'true' }),
  ]);
}

export function emptyState({ title, body, actions = [] }) {
  return el('div', { className: 'state' }, [
    el('p', { className: 'state-title', text: title }),
    body ? el('p', { className: 'muted', text: body }) : null,
    actions.length ? el('div', { className: 'board-actions' }, actions) : null,
  ]);
}

export function errorState(error, onRetry) {
  return el('div', { className: 'state state-error', role: 'alert' }, [
    el('p', { className: 'state-title', text: 'Data gagal dimuat' }),
    el('p', { text: error.message }),
    onRetry ? el('button', { className: 'button button-secondary', type: 'button', text: 'Coba lagi', onclick: onRetry }) : null,
  ]);
}
