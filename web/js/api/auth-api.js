import { getJson, sendJson } from './http.js';

export const authApi = {
  login: (nim, password) => sendJson('/auth/login', 'POST', { nim, password }),
  register: (name, nim, password) => sendJson('/auth/register', 'POST', { name, nim, password }),
  me: () => getJson('/auth/me'),
};
