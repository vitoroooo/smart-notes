import multer from 'multer';
import { HttpError } from '../utils/http-error.js';

const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function createUpload({ maxUploadBytes }) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxUploadBytes, files: 1, fields: 5 },
    fileFilter: (_req, file, accept) => {
      if (ACCEPTED_TYPES.has(file.mimetype)) return accept(null, true);
      return accept(new HttpError(415, 'Format foto harus JPG, PNG, atau WebP'));
    },
  });
}
