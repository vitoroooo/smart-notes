import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import { createLocalStorage } from '../src/storage/local-storage.js';

const root = mkdtempSync(path.join(os.tmpdir(), 'smart-notes-storage-'));
const storage = createLocalStorage(root);
after(() => rmSync(root, { recursive: true, force: true }));

test('put, get, exists, dan remove bekerja pada satu kunci', async () => {
  await storage.put('notes/abc/page-1.webp', Buffer.from('halaman'));
  assert.equal((await storage.get('notes/abc/page-1.webp')).toString(), 'halaman');
  assert.equal(await storage.exists('notes/abc/page-1.webp'), true);
  await storage.remove('notes/abc/page-1.webp');
  assert.equal(await storage.exists('notes/abc/page-1.webp'), false);
});

test('removePrefix menghapus seluruh folder catatan', async () => {
  await storage.put('notes/xyz/page-1.webp', Buffer.from('1'));
  await storage.put('notes/xyz/thumb-1.webp', Buffer.from('2'));
  await storage.removePrefix('notes/xyz');
  assert.equal(await storage.exists('notes/xyz/page-1.webp'), false);
});

test('kunci yang keluar dari folder storage ditolak', async () => {
  await assert.rejects(() => storage.put('../bocor.txt', Buffer.from('x')), /tidak valid/);
});
