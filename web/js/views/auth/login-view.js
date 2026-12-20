import { authApi } from '../../api/auth-api.js';
import { session } from '../../state/session.js';
import { boardBand } from '../../ui/board-band.js';
import { el } from '../../ui/dom.js';
import { bindSubmit, field, formError, textInput } from '../../ui/form-helpers.js';

export function renderLogin(container) {
  const nim = textInput('login-nim', { inputMode: 'numeric', autocomplete: 'username' });
  const password = textInput('login-password', { type: 'password', autocomplete: 'current-password' });
  const form = el('form', { className: 'form card', noValidate: true }, [
    field('NIM', nim),
    field('Kata sandi', password),
    formError(),
    el('button', { className: 'button button-primary button-block', type: 'submit', text: 'Masuk' }),
  ]);
  bindSubmit(form, async () => {
    session.save(await authApi.login(nim.value.trim(), password.value));
    location.hash = '#/';
  });

  container.append(
    boardBand({
      title: 'Masuk',
      subtitle: 'Catatan papan tulis dari teman sekelas, tersusun per mata kuliah dan pertemuan.',
    }),
    el('div', { className: 'page page-narrow' }, [
      form,
      el('p', { className: 'auth-switch' }, ['Belum punya akun? ', el('a', { href: '#/daftar', text: 'Daftar dengan NIM' })]),
    ]),
  );
}
