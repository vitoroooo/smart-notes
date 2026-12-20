import { createRouter } from './router.js';
import { routes } from './routes.js';
import { session } from './state/session.js';
import { showToast } from './ui/toast.js';

const outlet = document.getElementById('main');
const nav = document.querySelector('.app-nav');
const account = document.querySelector('.account');

function updateChrome(route) {
  const user = session.user();
  document.body.classList.toggle('signed-in', Boolean(user));
  nav.hidden = !user;
  account.hidden = !user;
  account.querySelector('.account-name').textContent = user?.name ?? '';
  for (const link of nav.querySelectorAll('a')) {
    if (link.dataset.nav === route.nav) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

document.querySelector('[data-action="logout"]').addEventListener('click', () => {
  session.clear();
  location.hash = '#/masuk';
  showToast('Kamu sudah keluar.');
});

document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  outlet.focus();
});

window.addEventListener('session-expired', () => {
  location.hash = '#/masuk';
  showToast('Sesi berakhir, silakan masuk lagi.', { tone: 'error' });
});

createRouter({ routes, outlet, onChange: updateChrome }).start();
