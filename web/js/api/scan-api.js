import { getBlob, sendForm, sendJson } from './http.js';

export const scanApi = {
  upload(file, originalBytes) {
    const form = new FormData();
    form.append('originalBytes', String(originalBytes));
    form.append('image', file, 'foto.jpg');
    return sendForm('/scans', form);
  },
  update: (id, changes) => sendJson(`/scans/${id}`, 'PATCH', changes),
  remove: (id) => sendJson(`/scans/${id}`, 'DELETE'),
  preview: (id) => getBlob(`/scans/${id}/preview`),
};
