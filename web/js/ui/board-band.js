import { el } from './dom.js';

export function boardBand({ title, subtitle, actions = [] }) {
  return el('section', { className: 'board-band on-board' }, el('div', { className: 'board-band-inner' }, [
    el('h1', { className: 'chalk-title', tabIndex: -1, text: title }),
    subtitle ? el('p', { className: 'board-subtitle', text: subtitle }) : null,
    actions.length ? el('div', { className: 'board-actions' }, actions) : null,
  ]));
}

export function linkButton(href, label, tone = 'secondary') {
  return el('a', { className: `button button-${tone}`, href, text: label });
}
