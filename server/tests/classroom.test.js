import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createTestContext, registerUser } from './helpers/test-app.js';

const ctx = createTestContext();
let owner;
let friend;
let classroom;

before(async () => {
  owner = await registerUser(ctx, { nim: '103062500059', name: 'Hafizh' });
  friend = await registerUser(ctx, { nim: '103062500104', name: 'Fayyadh' });
  const res = await ctx.api().post('/api/classrooms').set(owner.auth)
    .send({ courseName: 'Sistem Multimedia', courseCode: 'CBK2CAB3', className: 'IF-48-01' });
  assert.equal(res.status, 201);
  classroom = res.body.classroom;
});
after(() => ctx.cleanup());

test('pembuat kelas menjadi pemilik dan mendapat kode gabung', () => {
  assert.equal(classroom.role, 'owner');
  assert.equal(classroom.memberCount, 1);
  assert.match(classroom.joinCode, /^[A-HJKMNP-Z2-9]{6}$/);
});

test('teman bergabung dengan kode, huruf kecil dan spasi diabaikan', async () => {
  const code = ` ${classroom.joinCode.toLowerCase()} `;
  const res = await ctx.api().post('/api/classrooms/join').set(friend.auth).send({ joinCode: code });
  assert.equal(res.status, 200);
  assert.equal(res.body.classroom.role, 'member');
});

test('bergabung dua kali tidak menggandakan anggota', async () => {
  await ctx.api().post('/api/classrooms/join').set(friend.auth).send({ joinCode: classroom.joinCode });
  const list = await ctx.api().get('/api/classrooms').set(owner.auth);
  assert.equal(list.body.classrooms[0].memberCount, 2);
});

test('kode yang tidak terdaftar ditolak', async () => {
  const res = await ctx.api().post('/api/classrooms/join').set(friend.auth).send({ joinCode: 'ZZZZZZ' });
  assert.equal(res.status, 404);
});

test('daftar kelas hanya berisi kelas yang diikuti', async () => {
  const stranger = await registerUser(ctx, { nim: '103062500110', name: 'Davito' });
  const res = await ctx.api().get('/api/classrooms').set(stranger.auth);
  assert.deepEqual(res.body.classrooms, []);
});

test('nama mata kuliah wajib dan akses tanpa token ditolak', async () => {
  const invalid = await ctx.api().post('/api/classrooms').set(owner.auth).send({ courseName: ' ' });
  assert.equal(invalid.status, 400);
  assert.equal((await ctx.api().get('/api/classrooms')).status, 401);
});
