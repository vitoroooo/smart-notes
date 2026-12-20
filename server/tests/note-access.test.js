import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createClassroom, joinClassroom, publishNote } from './helpers/fixtures.js';
import { createTestContext, registerUser } from './helpers/test-app.js';

const ctx = createTestContext();
let owner;
let friend;
let stranger;
let classroom;
let note;

before(async () => {
  owner = await registerUser(ctx, { nim: '103062500059', name: 'Hafizh' });
  friend = await registerUser(ctx, { nim: '103062500104', name: 'Fayyadh' });
  stranger = await registerUser(ctx, { nim: '103062500110', name: 'Davito' });
  classroom = await createClassroom(ctx, owner);
  await createClassroom(ctx, stranger, 'Struktur Data');
  await joinClassroom(ctx, friend, classroom);
  note = (await publishNote(ctx, friend, classroom)).body.note;
});
after(() => ctx.cleanup());

test('feed hanya berisi catatan dari kelas yang diikuti', async () => {
  const mine = await ctx.api().get('/api/notes').set(owner.auth);
  assert.deepEqual(mine.body.notes.map((item) => item.id), [note.id]);
  assert.equal(mine.body.notes[0].pageCount, 2);
  const theirs = await ctx.api().get('/api/notes').set(stranger.auth);
  assert.deepEqual(theirs.body.notes, []);
});

test('feed bisa difilter per pertemuan dan per kelas', async () => {
  const week5 = await ctx.api().get('/api/notes?week=5').set(owner.auth);
  const week6 = await ctx.api().get('/api/notes?week=6').set(owner.auth);
  assert.equal(week5.body.notes.length, 1);
  assert.equal(week6.body.notes.length, 0);
  const foreign = await ctx.api().get(`/api/notes?classroomId=${classroom.id}`).set(stranger.auth);
  assert.equal(foreign.status, 403);
});

test('bukan anggota tidak bisa membuka detail, halaman, atau PDF', async () => {
  for (const url of [`/api/notes/${note.id}`, `/api/notes/${note.id}/pages/1`, `/api/notes/${note.id}/pdf`]) {
    assert.equal((await ctx.api().get(url).set(stranger.auth)).status, 403, url);
  }
});

test('anggota mengunduh halaman dan thumbnail WebP', async () => {
  const page = await ctx.api().get(`/api/notes/${note.id}/pages/1`).set(owner.auth);
  assert.equal(page.status, 200);
  assert.match(page.headers['content-type'], /image\/webp/);
  const thumb = await ctx.api().get(`/api/notes/${note.id}/pages/2?variant=thumb`).set(owner.auth);
  assert.equal(thumb.body.toString(), 'thumb');
  const download = await ctx.api().get(`/api/notes/${note.id}/pages/1?download=1`).set(owner.auth);
  assert.match(download.headers['content-disposition'], /attachment; filename="?pertemuan-5-kompresi-citra-hal-1\.webp/);
  assert.equal((await ctx.api().get(`/api/notes/${note.id}/pages/9`).set(owner.auth)).status, 404);
});

test('PDF dibuat sekali lalu disimpan untuk unduhan berikutnya', async () => {
  const first = await ctx.api().get(`/api/notes/${note.id}/pdf`).set(owner.auth);
  assert.equal(first.status, 200);
  assert.match(first.headers['content-type'], /application\/pdf/);
  await ctx.api().get(`/api/notes/${note.id}/pdf`).set(friend.auth).expect(200);
  assert.equal(ctx.processor.calls.pdf.length, 1);
  assert.equal(ctx.processor.calls.pdf[0].inputs.length, 2);
});

test('hapus: anggota biasa ditolak, pemilik kelas dan pengunggah boleh', async () => {
  const member = await registerUser(ctx, { nim: '103062500111', name: 'Anggota' });
  await joinClassroom(ctx, member, classroom);
  assert.equal((await ctx.api().delete(`/api/notes/${note.id}`).set(member.auth)).status, 403);
  assert.equal((await ctx.api().delete(`/api/notes/${note.id}`).set(owner.auth)).status, 204);
  assert.equal((await ctx.api().get(`/api/notes/${note.id}`).set(owner.auth)).status, 404);
  const own = (await publishNote(ctx, friend, classroom)).body.note;
  assert.equal((await ctx.api().delete(`/api/notes/${own.id}`).set(friend.auth)).status, 204);
});
