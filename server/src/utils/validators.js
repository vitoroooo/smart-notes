import { badRequest } from './http-error.js';

export function requireText(value, label, { min = 1, max = 120 } = {}) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (text.length < min || text.length > max) {
    throw badRequest(`${label} harus ${min}-${max} karakter`);
  }
  return text;
}

export function optionalText(value, label, { max = 60 } = {}) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  return requireText(value, label, { min: 1, max });
}

export function requireInt(value, label, { min, max }) {
  const number = Number(value);
  if (value === '' || !Number.isInteger(number) || number < min || number > max) {
    throw badRequest(`${label} harus angka ${min}-${max}`);
  }
  return number;
}

export function optionalInt(value, label, range) {
  if (value === undefined || value === null || value === '') return null;
  return requireInt(value, label, range);
}

export function requireNim(value) {
  const nim = typeof value === 'string' ? value.trim() : '';
  if (!/^\d{8,15}$/.test(nim)) throw badRequest('NIM harus 8-15 digit angka');
  return nim;
}

export function requirePassword(value) {
  if (typeof value !== 'string' || value.length < 8 || value.length > 72) {
    throw badRequest('Kata sandi harus 8-72 karakter');
  }
  return value;
}
