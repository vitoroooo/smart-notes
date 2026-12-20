import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const serverRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const projectRoot = path.resolve(serverRoot, '..');

export function loadConfig(env = process.env) {
  const processorDir = path.resolve(env.PROCESSOR_DIR || path.join(projectRoot, 'processor'));
  return {
    port: Number(env.PORT ?? 3000),
    host: env.HOST ?? '0.0.0.0',
    jwtSecret: requireSecret(env.JWT_SECRET),
    jwtExpiresIn: env.JWT_EXPIRES_IN ?? '7d',
    databaseFile: resolveFromServer(env.DATABASE_FILE ?? 'data/smart-notes.db'),
    storageDriver: env.STORAGE_DRIVER ?? 'local',
    storageDir: resolveFromServer(env.STORAGE_DIR ?? 'data/storage'),
    tmpDir: resolveFromServer(env.TMP_DIR ?? 'tmp'),
    webDir: path.join(projectRoot, 'web'),
    processorDir,
    pythonBin: env.PYTHON_BIN || defaultPythonBin(processorDir),
    maxUploadBytes: Number(env.MAX_UPLOAD_MB ?? 10) * 1024 * 1024,
  };
}

function resolveFromServer(value) {
  return value === ':memory:' ? value : path.resolve(serverRoot, value);
}

function requireSecret(secret) {
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET wajib diisi minimal 32 karakter. Jalankan: npm run init-env');
  }
  return secret;
}

function defaultPythonBin(processorDir) {
  const candidates = [
    path.join(processorDir, '.venv', 'Scripts', 'python.exe'),
    path.join(processorDir, '.venv', 'bin', 'python'),
  ];
  return candidates.find((candidate) => existsSync(candidate)) ?? 'python';
}
