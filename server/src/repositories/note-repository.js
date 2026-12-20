const NOTE_COLUMNS = `n.id, n.title, n.week, n.created_at AS createdAt, n.classroom_id AS classroomId,
  n.uploader_id AS uploaderId, n.storage_folder AS storageFolder, c.course_name AS courseName,
  c.class_name AS className, u.name AS uploaderName, u.nim AS uploaderNim`;
const NOTE_JOINS = 'JOIN classrooms c ON c.id = n.classroom_id JOIN users u ON u.id = n.uploader_id';
const PAGE_COLUMNS = `position, page_key AS pageKey, thumb_key AS thumbKey, width, height,
  page_bytes AS pageBytes, original_bytes AS originalBytes`;
const FEED_LIMIT = 100;

export function createNoteRepository(db) {
  const insertNote = db.prepare(`INSERT INTO notes (classroom_id, uploader_id, title, week, storage_folder)
    VALUES (@classroomId, @uploaderId, @title, @week, @storageFolder)`);
  const insertPage = db.prepare(`INSERT INTO note_pages (note_id, position, page_key, thumb_key, width,
    height, page_bytes, original_bytes) VALUES (@noteId, @position, @pageKey, @thumbKey, @width,
    @height, @pageBytes, @originalBytes)`);
  const byId = db.prepare(`SELECT ${NOTE_COLUMNS} FROM notes n ${NOTE_JOINS} WHERE n.id = ?`);
  const pages = db.prepare(`SELECT ${PAGE_COLUMNS} FROM note_pages WHERE note_id = ? ORDER BY position`);
  const page = db.prepare(`SELECT ${PAGE_COLUMNS} FROM note_pages WHERE note_id = ? AND position = ?`);
  const remove = db.prepare('DELETE FROM notes WHERE id = ?');
  const feed = db.prepare(`SELECT ${NOTE_COLUMNS}, COUNT(p.id) AS pageCount,
      COALESCE(SUM(p.page_bytes), 0) AS storedBytes, COALESCE(SUM(p.original_bytes), 0) AS originalBytes
    FROM notes n ${NOTE_JOINS}
    JOIN memberships m ON m.classroom_id = n.classroom_id AND m.user_id = @userId
    LEFT JOIN note_pages p ON p.note_id = n.id
    WHERE (@classroomId IS NULL OR n.classroom_id = @classroomId) AND (@week IS NULL OR n.week = @week)
    GROUP BY n.id ORDER BY n.created_at DESC, n.id DESC LIMIT ${FEED_LIMIT}`);

  const saveWithPages = db.transaction((note, notePages) => {
    const noteId = Number(insertNote.run(note).lastInsertRowid);
    for (const notePage of notePages) insertPage.run({ ...notePage, noteId });
    return noteId;
  });

  return {
    saveWithPages,
    findById: (id) => byId.get(id),
    listPages: (noteId) => pages.all(noteId),
    findPage: (noteId, position) => page.get(noteId, position),
    listForUser: (filters) => feed.all(filters),
    remove: (id) => remove.run(id),
  };
}
