import { authApi } from '../../api/auth-api.js';
import { session } from '../../state/session.js';
import { boardBand } from '../../ui/board-band.js';
import { el } from '../../ui/dom.js';
import { bindSubmit, field, formError, textInput } from '../../ui/form-helpers.js';

export function renderRegister(container) {
  const name = textInput('register-name', { autocomplete: 'name' });
  const nim = textInput('register-nim', { inputMode: 'numeric', autocomplete: 'username' });
  const password = textInput('register-password', { type: 'password', autocomplete: 'new-password' });
  const form = el('form', { className: 'form card', noValidate: true }, [
    field('Nama lengkap', name),
    field('NIM', nim, 'Nama dan NIM tertulis sebagai watermark di setiap catatan yang kamu unggah.'),
    field('Kata sandi', password, 'Minimal 8 karakter.'),
    formError(),
    el('button', { className: 'button button-primary button-block', type: 'submit', text: 'Buat akun' }),
  ]);
  bindSubmit(form, async () => {
    session.save(await authApi.register(name.value, nim.value.trim(), password.value));
    location.hash = '#/kelas';
  });

  container.append(
    boardBand({ title: 'Daftar akun', subtitle: 'Satu akun per mahasiswa, memakai NIM.' }),
    el('div', { className: 'page page-narrow' }, [
      form,
      el('p', { className: 'auth-switch' }, ['Sudah punya akun? ', el('a', { href: '#/masuk', text: 'Masuk' })]),
    ]),
  );
}
