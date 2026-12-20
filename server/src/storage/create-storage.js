import { createLocalStorage } from './local-storage.js';

// Setiap driver mengembalikan objek dengan put, get, exists, remove, removePrefix.
// Tambahkan driver cloud (Supabase, S3, Firebase) di sini tanpa mengubah service.
const drivers = {
  local: (config) => createLocalStorage(config.storageDir),
};

export function createStorage(config) {
  const driver = drivers[config.storageDriver];
  if (!driver) throw new Error(`STORAGE_DRIVER tidak dikenal: ${config.storageDriver}`);
  return driver(config);
}
