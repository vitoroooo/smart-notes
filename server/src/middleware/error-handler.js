import multer from 'multer';
import { HttpError } from '../utils/http-error.js';

export function apiNotFound(_req, res) {
  res.status(404).json({ error: 'Endpoint tidak ditemukan' });
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof HttpError) return res.status(error.status).json({ error: error.message });
  if (error instanceof multer.MulterError) {
    const tooLarge = error.code === 'LIMIT_FILE_SIZE';
    return res.status(tooLarge ? 413 : 400)
      .json({ error: tooLarge ? 'Ukuran foto terlalu besar' : 'Upload foto tidak valid' });
  }
  if (error.type === 'entity.parse.failed') return res.status(400).json({ error: 'Format JSON tidak valid' });
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Data terlalu besar' });
  console.error(error);
  return res.status(500).json({ error: 'Terjadi kesalahan di server' });
}
