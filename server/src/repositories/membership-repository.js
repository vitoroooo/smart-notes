export function createMembershipRepository(db) {
  const add = db.prepare(`INSERT OR IGNORE INTO memberships (user_id, classroom_id, role)
    VALUES (?, ?, ?)`);
  const find = db.prepare(`SELECT user_id AS userId, classroom_id AS classroomId, role
    FROM memberships WHERE user_id = ? AND classroom_id = ?`);

  return {
    add: (userId, classroomId, role) => add.run(userId, classroomId, role),
    find: (userId, classroomId) => find.get(userId, classroomId),
  };
}
