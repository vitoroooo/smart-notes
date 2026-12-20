import { notFound } from '../utils/http-error.js';
import { generateJoinCode, normalizeJoinCode } from '../utils/join-code.js';
import { optionalText, requireText } from '../utils/validators.js';

const MAX_CODE_ATTEMPTS = 5;

export function createClassroomService({ db, classrooms, memberships }) {
  function uniqueJoinCode() {
    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt += 1) {
      const code = generateJoinCode();
      if (!classrooms.findByJoinCode(code)) return code;
    }
    throw new Error('Gagal membuat kode kelas unik');
  }

  const createWithOwner = db.transaction((classroom) => {
    const classroomId = classrooms.insert(classroom);
    memberships.add(classroom.ownerId, classroomId, 'owner');
    return classroomId;
  });

  return {
    list: (user) => classrooms.listForUser(user.id),

    create(user, input) {
      const classroomId = createWithOwner({
        courseName: requireText(input.courseName, 'Nama mata kuliah', { min: 3, max: 80 }),
        courseCode: optionalText(input.courseCode, 'Kode mata kuliah', { max: 20 }),
        className: optionalText(input.className, 'Nama kelas', { max: 30 }),
        joinCode: uniqueJoinCode(),
        ownerId: user.id,
      });
      return classrooms.findForUser(classroomId, user.id);
    },

    join(user, input) {
      const found = classrooms.findByJoinCode(normalizeJoinCode(input.joinCode));
      if (!found) throw notFound('Kode kelas tidak ditemukan');
      memberships.add(user.id, found.id, 'member');
      return classrooms.findForUser(found.id, user.id);
    },
  };
}
