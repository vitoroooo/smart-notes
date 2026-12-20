const SELECT_FOR_USER = `
  SELECT c.id, c.course_name AS courseName, c.course_code AS courseCode,
         c.class_name AS className, c.join_code AS joinCode, m.role,
         (SELECT COUNT(*) FROM memberships x WHERE x.classroom_id = c.id) AS memberCount,
         (SELECT COUNT(*) FROM notes n WHERE n.classroom_id = c.id) AS noteCount
  FROM classrooms c
  JOIN memberships m ON m.classroom_id = c.id AND m.user_id = @userId`;

export function createClassroomRepository(db) {
  const insert = db.prepare(`INSERT INTO classrooms (course_name, course_code, class_name, join_code, owner_id)
    VALUES (@courseName, @courseCode, @className, @joinCode, @ownerId)`);
  const byJoinCode = db.prepare('SELECT id FROM classrooms WHERE join_code = ?');
  const forUser = db.prepare(`${SELECT_FOR_USER} WHERE c.id = @classroomId`);
  const listForUser = db.prepare(`${SELECT_FOR_USER} ORDER BY c.course_name, c.class_name`);

  return {
    insert: (classroom) => Number(insert.run(classroom).lastInsertRowid),
    findByJoinCode: (joinCode) => byJoinCode.get(joinCode),
    findForUser: (classroomId, userId) => forUser.get({ classroomId, userId }),
    listForUser: (userId) => listForUser.all({ userId }),
  };
}
