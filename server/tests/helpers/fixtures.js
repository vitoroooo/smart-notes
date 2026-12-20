import assert from 'node:assert/strict';

export async function createClassroom(ctx, session, courseName = 'Sistem Multimedia') {
  const res = await ctx.api().post('/api/classrooms').set(session.auth).send({ courseName });
  assert.equal(res.status, 201);
  return res.body.classroom;
}

export async function joinClassroom(ctx, session, classroom) {
  const res = await ctx.api().post('/api/classrooms/join').set(session.auth)
    .send({ joinCode: classroom.joinCode });
  assert.equal(res.status, 200);
}

export async function createScan(ctx, session) {
  const res = await ctx.api().post('/api/scans').set(session.auth)
    .attach('image', Buffer.from('jpeg-palsu'), { filename: 'foto.jpg', contentType: 'image/jpeg' });
  assert.equal(res.status, 201);
  return res.body.scan;
}

export async function publishNote(ctx, session, classroom, overrides = {}) {
  const scans = [await createScan(ctx, session), await createScan(ctx, session)];
  const body = {
    classroomId: classroom.id, title: 'Pertemuan 5: Kompresi Citra', week: 5,
    scanIds: scans.map((scan) => scan.id), ...overrides,
  };
  return ctx.api().post('/api/notes').set(session.auth).send(body);
}
