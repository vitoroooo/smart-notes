import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { createTestContext, registerUser } from './helpers/test-app.js';

const ctx = createTestContext();
after(() => ctx.cleanup());

test('daftar mengembalikan token dan data pengguna tanpa hash', async () => {
  const session = await registerUser(ctx, { nim: '103062500104', name: 'Fayyadh' });
  assert.ok(session.token);
  assert.deepEqual(Object.keys(session.user).sort(), ['id', 'name', 'nim']);
});

test('NIM yang sama tidak bisa didaftarkan dua kali', async () => {
  await registerUser(ctx, { nim: '103062500110' });
  const res = await ctx.api().post('/api/auth/register')
    .send({ name: 'Orang Lain', nim: '103062500110', password: 'rahasia123' });
  assert.equal(res.status, 409);
});

test('input pendaftaran yang tidak valid ditolak', async () => {
  const res = await ctx.api().post('/api/auth/register')
    .send({ name: 'A', nim: '12ab', password: 'pendek' });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /harus/);
});

test('login benar berhasil, kata sandi salah ditolak', async () => {
  await registerUser(ctx, { nim: '103062500200' });
  const ok = await ctx.api().post('/api/auth/login').send({ nim: '103062500200', password: 'rahasia123' });
  assert.equal(ok.status, 200);
  const wrong = await ctx.api().post('/api/auth/login').send({ nim: '103062500200', password: 'salah12345' });
  assert.equal(wrong.status, 401);
});

test('/me butuh token yang valid', async () => {
  const session = await registerUser(ctx, { nim: '103062500300', name: 'Davito' });
  const me = await ctx.api().get('/api/auth/me').set(session.auth);
  assert.equal(me.body.user.name, 'Davito');
  assert.equal((await ctx.api().get('/api/auth/me')).status, 401);
  const tampered = await ctx.api().get('/api/auth/me').set({ Authorization: `Bearer ${session.token}x` });
  assert.equal(tampered.status, 401);
});
