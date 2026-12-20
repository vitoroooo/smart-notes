import { session } from './state/session.js';

function matchRoute(routes, hash) {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  for (const route of routes) {
    const found = route.pattern.exec(path || '/');
    if (found) return { route, params: found.groups ?? {}, query: new URLSearchParams(query) };
  }
  return null;
}

export function createRouter({ routes, outlet, onChange }) {
  let firstRender = true;

  function render() {
    const match = matchRoute(routes, location.hash);
    if (!match) return location.replace('#/');
    const signedIn = Boolean(session.token());
    if (match.route.auth && !signedIn) return location.replace('#/masuk');
    if (!match.route.auth && signedIn) return location.replace('#/');
    onChange(match.route);
    const container = document.createElement('div');
    outlet.replaceChildren(container);
    window.scrollTo(0, 0);
    match.route.render(container, match);
    if (!firstRender) container.querySelector('h1')?.focus();
    firstRender = false;
    return undefined;
  }

  return {
    start() {
      window.addEventListener('hashchange', render);
      render();
    },
  };
}
