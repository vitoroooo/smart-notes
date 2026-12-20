export function createUserRepository(db) {
  const insert = db.prepare('INSERT INTO users (name, nim, password_hash) VALUES (?, ?, ?)');
  const byId = db.prepare('SELECT id, name, nim, created_at AS createdAt FROM users WHERE id = ?');
  const byNim = db.prepare('SELECT id, name, nim, password_hash AS passwordHash FROM users WHERE nim = ?');

  return {
    create({ name, nim, passwordHash }) {
      const { lastInsertRowid } = insert.run(name, nim, passwordHash);
      return byId.get(lastInsertRowid);
    },
    findById: (id) => byId.get(id),
    findByNimWithPassword: (nim) => byNim.get(nim),
  };
}
