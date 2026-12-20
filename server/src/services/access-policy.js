import { forbidden } from '../utils/http-error.js';

export function createAccessPolicy({ memberships }) {
  return {
    requireMember(userId, classroomId) {
      const membership = memberships.find(userId, classroomId);
      if (!membership) throw forbidden('Kamu bukan anggota kelas ini');
      return membership;
    },
    canDeleteNote(userId, note) {
      if (note.uploaderId === userId) return true;
      return memberships.find(userId, note.classroomId)?.role === 'owner';
    },
  };
}
