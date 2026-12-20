import { randomInt } from 'node:crypto';

// Tanpa I, L, O, 0, 1 supaya kode tidak salah dibaca saat didiktekan di kelas.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const LENGTH = 6;

export function generateJoinCode() {
  return Array.from({ length: LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
}

export function normalizeJoinCode(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, '').toUpperCase() : '';
}
