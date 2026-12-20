import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createClassroom, createScan, joinClassroom, publishNote } from './helpers/fixtures.js';
import { createTestContext, registerUser } from './helpers/test-app.js';

const ctx = createTestContext();
let owner;
let friend;
let stranger;
let classroom;

before(async () => {
  owner = await registerUser(ctx, { nim: '103062500059', name: 'Hafizh' });
  friend = await registerUser(ctx, { nim: '103062500104', name: 'Fayyadh' });
  stranger = await registerUser(ctx, { nim: '103062500110', name: 'Davito' });
  classroom = await createClassroom(ctx, owner);
  await joinClassroom(ctx, friend, classroom);
});
after(() => ctx.cleanup());

test('anggota menerbitkan catatan dua halaman dari hasil pindai', async () => {
  const res = await publishNote(ctx, friend, classroom);
  assert.equal(res.status, 201);
  const { note } = res.body;
  assert.equal(note.pages.length, 2);
  assert.equal(note.uploader.name, 'Fayyadh');
  assert.equal(note.canDelete, true);
  assert.deepEqual(note.sizes, { original: 20, stored: 2400 });
});

test('hasil pindai yang sudah diterbitkan tidak bisa dipakai lagi', async () => {
  const scan = await createScan(ctx, friend);
  const body = { classroomId: classroom.id, title: 'Catatan ulang', week: 2, scanIds: [scan.id] };
  assert.equal((await ctx.api().post('/api/notes').set(friend.auth).send(body)).status, 201);
  assert.equal((await ctx.api().post('/api/notes').set(friend.auth).send(body)).status, 404);
});

test('tidak bisa menerbitkan ke kelas yang tidak diikuti', async () => {
  assert.equal((await publishNote(ctx, stranger, classroom)).status, 403);
});

test('tidak bisa memakai hasil pindai milik orang lain', async () => {
  const scan = await createScan(ctx, friend);
  const res = await ctx.api().post('/api/notes').set(owner.auth)
    .send({ classroomId: classroom.id, title: 'Curian', week: 1, scanIds: [scan.id] });
  assert.equal(res.status, 404);
});

test('input terbit yang tidak valid ditolak', async () => {
  assert.equal((await publishNote(ctx, friend, classroom, { week: 17 })).status, 400);
  assert.equal((await publishNote(ctx, friend, classroom, { title: ' ' })).status, 400);
  assert.equal((await publishNote(ctx, friend, classroom, { scanIds: [] })).status, 400);
});
