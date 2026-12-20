const COLUMNS = `id, user_id AS userId, filter, corners, corner_source AS cornerSource,
  original_bytes AS originalBytes, uploaded_bytes AS uploadedBytes, page_bytes AS pageBytes,
  page_width AS pageWidth, page_height AS pageHeight, created_at AS createdAt`;

export function createScanRepository(db) {
  const insert = db.prepare(`INSERT INTO scans (id, user_id, filter, corners, corner_source,
    original_bytes, uploaded_bytes, page_bytes, page_width, page_height)
    VALUES (@id, @userId, @filter, @corners, @cornerSource, @originalBytes, @uploadedBytes,
    @pageBytes, @pageWidth, @pageHeight)`);
  const update = db.prepare(`UPDATE scans SET filter = @filter, corners = @corners,
    corner_source = @cornerSource, page_bytes = @pageBytes, page_width = @pageWidth,
    page_height = @pageHeight WHERE id = @id`);
  const byId = db.prepare(`SELECT ${COLUMNS} FROM scans WHERE id = ?`);
  const remove = db.prepare('DELETE FROM scans WHERE id = ?');
  const expired = db.prepare("SELECT id FROM scans WHERE created_at < datetime('now', ?)");
  const parse = (row) => row && { ...row, corners: JSON.parse(row.corners) };

  return {
    insert: (scan) => insert.run({ ...scan, corners: JSON.stringify(scan.corners) }),
    update: (id, changes) => update.run({ ...changes, id, corners: JSON.stringify(changes.corners) }),
    findById: (id) => parse(byId.get(id)),
    remove: (id) => remove.run(id),
    listExpiredIds: (age = '-1 day') => expired.all(age).map((row) => row.id),
  };
}
