import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { loadConfig } from '../../src/config/env.js';
import { openDatabase } from '../../src/db/database.js';
import { createLocalStorage } from '../../src/storage/local-storage.js';
import { createFakeProcessor } from './fake-processor.js';

export function createTestContext({ processor = createFakeProcessor() } = {}) {
  const tmpRoot = mkdtempSync(path.join(os.tmpdir(), 'smart-notes-test-'));
  const config = loadConfig({
    JWT_SECRET: 'kunci-rahasia-khusus-test-'.padEnd(48, 'x'),
    STORAGE_DIR: path.join(tmpRoot, 'storage'),
    TMP_DIR: path.join(tmpRoot, 'tmp'),
  });
  const db = openDatabase(':memory:');
  const storage = createLocalStorage(config.storageDir);
  const app = createApp({ config, db, storage, processor });
  return {
    app, db, config, storage, processor,
    api: () => request(app),
    cleanup: () => {
      db.close();
      rmSync(tmpRoot, { recursive: true, force: true });
    },
  };
}

export async function registerUser(ctx, overrides = {}) {
  const body = { name: 'Hafizh Vito', nim: '103062500059', password: 'rahasia123', ...overrides };
  const res = await ctx.api().post('/api/auth/register').send(body).expect(201);
  return { ...res.body, auth: { Authorization: `Bearer ${res.body.token}` } };
}
