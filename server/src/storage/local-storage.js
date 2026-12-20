import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

export function createLocalStorage(rootDir) {
  const root = path.resolve(rootDir);
  const resolveKey = (key) => {
    const file = path.resolve(root, key);
    if (!file.startsWith(root + path.sep)) throw new Error(`Kunci storage tidak valid: ${key}`);
    return file;
  };

  return {
    async put(key, data) {
      const file = resolveKey(key);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, data);
    },
    get: (key) => readFile(resolveKey(key)),
    async exists(key) {
      try {
        await access(resolveKey(key));
        return true;
      } catch {
        return false;
      }
    },
    remove: (key) => rm(resolveKey(key), { force: true }),
    removePrefix: (prefix) => rm(resolveKey(prefix), { recursive: true, force: true }),
  };
}
