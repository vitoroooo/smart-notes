import { getBlob, getJson, sendJson } from './http.js';

function query(filters) {
  const params = new URLSearchParams();
  if (filters.classroomId) params.set('classroomId', filters.classroomId);
  if (filters.week) params.set('week', filters.week);
  return params.size ? `?${params}` : '';
}

export const noteApi = {
  list: (filters = {}) => getJson(`/notes${query(filters)}`),
  get: (id) => getJson(`/notes/${id}`),
  publish: (note) => sendJson('/notes', 'POST', note),
  remove: (id) => sendJson(`/notes/${id}`, 'DELETE'),
  pagePath: (id, position, variant) => `/notes/${id}/pages/${position}${variant ? `?variant=${variant}` : ''}`,
  downloadPage: (id, position) => getBlob(`/notes/${id}/pages/${position}?download=1`),
  downloadPdf: (id) => getBlob(`/notes/${id}/pdf`),
};
