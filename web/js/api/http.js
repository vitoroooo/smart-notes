import { session } from '../state/session.js';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function request(path, { method = 'GET', json, form } = {}) {
  const token = session.token();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  if (json !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    const body = json !== undefined ? JSON.stringify(json) : form;
    response = await fetch(`/api${path}`, { method, headers, body });
  } catch {
    throw new ApiError(0, 'Server tidak bisa dihubungi. Periksa koneksi Wi-Fi lalu coba lagi.');
  }
  if (response.status === 401 && token) {
    session.clear();
    window.dispatchEvent(new CustomEvent('session-expired'));
  }
  if (!response.ok) throw new ApiError(response.status, await readError(response));
  return response;
}

export const getJson = async (path) => (await request(path)).json();

export async function sendJson(path, method, json) {
  const response = await request(path, { method, json });
  return response.status === 204 ? null : response.json();
}

export const sendForm = async (path, form) => (await request(path, { method: 'POST', form })).json();

export async function getBlob(path) {
  const response = await request(path);
  return { blob: await response.blob(), filename: readFilename(response) };
}

async function readError(response) {
  try {
    return (await response.json()).error ?? `Permintaan gagal (${response.status})`;
  } catch {
    return `Permintaan gagal (${response.status})`;
  }
}

function readFilename(response) {
  const header = response.headers.get('content-disposition') ?? '';
  const match = header.match(/filename="?([^";]+)"?/i);
  return match ? match[1] : null;
}
