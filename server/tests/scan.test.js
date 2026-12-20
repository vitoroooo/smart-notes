import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createTestContext, registerUser } from './helpers/test-app.js';

const ctx = createTestContext();
let owner;
let scan;
const photo = { filename: 'foto.jpg', contentType: 'image/jpeg' };
const upload = (session) => ctx.api().post('/api/scans').set(session.auth)
  .field('originalBytes', '5000').attach('image', Buffer.from('jpeg-palsu'), photo);

before(async () => {
  owner = await registerUser(ctx, { nim: '103062500059', name: 'Hafizh' });
  const res = await upload(owner);
  assert.equal(res.status, 201);
  scan = res.body.scan;
});
after(() => ctx.cleanup());

test('unggah foto menghasilkan sudut, filter default, dan ukuran tiap tahap', () => {
  assert.equal(scan.cornerSource, 'auto');
  assert.equal(scan.filter, 'contrast');
  assert.deepEqual(scan.sizes, { original: 5000, uploaded: 10, page: 1200 });
  assert.equal(ctx.processor.calls.scan[0].watermark, 'Hafizh · 103062500059');
});

test('pratinjau hanya bisa dibuka pemiliknya', async () => {
  const mine = await ctx.api().get(`/api/scans/${scan.id}/preview`).set(owner.auth);
  assert.equal(mine.status, 200);
  assert.match(mine.headers['content-type'], /image\/webp/);
  const other = await registerUser(ctx, { nim: '103062500104' });
  assert.equal((await ctx.api().get(`/api/scans/${scan.id}/preview`).set(other.auth)).status, 404);
});

test('ganti filter memproses ulang memakai sudut yang tersimpan', async () => {
  const res = await ctx.api().patch(`/api/scans/${scan.id}`).set(owner.auth).send({ filter: 'bw' });
  assert.equal(res.body.scan.filter, 'bw');
  assert.equal(res.body.scan.cornerSource, 'auto');
  assert.deepEqual(ctx.processor.calls.scan.at(-1).corners, scan.corners);
});

test('sudut manual mengubah sumber sudut menjadi manual', async () => {
  const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const res = await ctx.api().patch(`/api/scans/${scan.id}`).set(owner.auth).send({ corners });
  assert.equal(res.body.scan.cornerSource, 'manual');
  assert.deepEqual(res.body.scan.corners, corners);
});

test('filter dan sudut yang tidak valid ditolak', async () => {
  const patch = (body) => ctx.api().patch(`/api/scans/${scan.id}`).set(owner.auth).send(body);
  assert.equal((await patch({ filter: 'sepia' })).status, 400);
  assert.equal((await patch({ corners: [[0, 0], [1, 0]] })).status, 400);
  assert.equal((await patch({ corners: [[0, 0], [2, 0], [1, 1], [0, 1]] })).status, 400);
});

test('unggah tanpa foto atau dengan format lain ditolak', async () => {
  assert.equal((await ctx.api().post('/api/scans').set(owner.auth)).status, 400);
  const text = await ctx.api().post('/api/scans').set(owner.auth)
    .attach('image', Buffer.from('halo'), { filename: 'catatan.txt', contentType: 'text/plain' });
  assert.equal(text.status, 415);
});

test('hasil pindai bisa dibuang', async () => {
  const created = (await upload(owner)).body.scan;
  assert.equal((await ctx.api().delete(`/api/scans/${created.id}`).set(owner.auth)).status, 204);
  assert.equal((await ctx.api().get(`/api/scans/${created.id}/preview`).set(owner.auth)).status, 404);
});
