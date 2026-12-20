const summary = (note) => ({
  id: note.id,
  title: note.title,
  week: note.week,
  createdAt: note.createdAt,
  classroom: { id: note.classroomId, courseName: note.courseName, className: note.className },
  uploader: { name: note.uploaderName, nim: note.uploaderNim },
});

export const feedView = (row) => ({
  ...summary(row),
  pageCount: row.pageCount,
  sizes: { original: row.originalBytes, stored: row.storedBytes },
});

export function detailView(note, pages, canDelete) {
  const total = (key) => pages.reduce((sum, page) => sum + page[key], 0);
  return {
    ...summary(note),
    canDelete,
    pageCount: pages.length,
    sizes: { original: total('originalBytes'), stored: total('pageBytes') },
    pages: pages.map(({ position, width, height, pageBytes }) => ({ position, width, height, bytes: pageBytes })),
  };
}
