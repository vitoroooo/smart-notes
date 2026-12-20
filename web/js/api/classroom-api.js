import { getJson, sendJson } from './http.js';

export const classroomApi = {
  list: () => getJson('/classrooms'),
  create: (classroom) => sendJson('/classrooms', 'POST', classroom),
  join: (joinCode) => sendJson('/classrooms/join', 'POST', { joinCode }),
};
