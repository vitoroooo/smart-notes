import { badRequest } from './http-error.js';

export const FILTERS = ['original', 'contrast', 'bw'];
export const DEFAULT_FILTER = 'contrast';

export function parseFilter(value) {
  if (!FILTERS.includes(value)) throw badRequest(`Filter harus salah satu dari: ${FILTERS.join(', ')}`);
  return value;
}

export function parseCorners(value) {
  const valid = Array.isArray(value) && value.length === 4 && value.every(isNormalizedPoint);
  if (!valid) throw badRequest('Sudut harus 4 titik [x, y] dengan nilai 0 sampai 1');
  return value.map(([x, y]) => [round(x), round(y)]);
}

function isNormalizedPoint(point) {
  return Array.isArray(point) && point.length === 2
    && point.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1);
}

const round = (n) => Math.round(n * 10000) / 10000;
