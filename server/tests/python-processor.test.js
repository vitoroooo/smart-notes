import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { copyFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import { loadConfig } from '../src/config/env.js';
import { createPythonProcessor } from '../src/processing/python-processor.js';

const config = loadConfig({ JWT_SECRET: 'x'.repeat(40) });
const available = existsSync(config.pythonBin);
const workDir = mkdtempSync(path.join(os.tmpdir(), 'smart-notes-python-'));
const fixture = new URL('./fixtures/paper.jpg', import.meta.url);
after(() => rmSync(workDir, { recursive: true, force: true }));

describe('processor Python asli', { skip: !available && 'processor/.venv belum dibuat' }, () => {
  const processor = createPythonProcessor(config);

  test('memindai foto kertas dan menghasilkan WebP', async () => {
    const input = path.join(workDir, 'source');
    await copyFile(fixture, input);
    const result = await processor.scan({
      inputPath: input, outputDir: workDir, filter: 'contrast', watermark: 'Hafizh · 103062500059',
    });
    assert.equal(result.cornerSource, 'auto');
    assert.ok(result.page.bytes > 0 && existsSync(result.page.path));
  });

  test('file rusak menjadi error 422', async () => {
    const broken = path.join(workDir, 'rusak');
    await writeFile(broken, 'bukan gambar');
    await assert.rejects(
      () => processor.scan({ inputPath: broken, outputDir: workDir, filter: 'bw', watermark: 'x' }),
      (error) => error.status === 422,
    );
  });

  test('menggabungkan halaman menjadi PDF', async () => {
    const output = path.join(workDir, 'catatan.pdf');
    const result = await processor.pdf({ inputs: [path.join(workDir, 'page.webp')], output });
    assert.equal(result.pages, 1);
  });
});
