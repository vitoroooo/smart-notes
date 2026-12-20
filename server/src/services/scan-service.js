import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { badRequest, notFound } from '../utils/http-error.js';
import { DEFAULT_FILTER, parseCorners, parseFilter } from '../utils/scan-options.js';

const MAX_REPORTED_BYTES = 200 * 1024 * 1024;

export const scanView = (scan) => ({
  id: scan.id,
  filter: scan.filter,
  corners: scan.corners,
  cornerSource: scan.cornerSource,
  sizes: { original: scan.originalBytes, uploaded: scan.uploadedBytes, page: scan.pageBytes },
  page: { width: scan.pageWidth, height: scan.pageHeight },
});

export function createScanService({ scans, processor, tmpDir }) {
  const folder = (id) => path.join(tmpDir, 'scans', id);
  const file = (id, name) => path.join(folder(id), name);

  const process = (user, id, { filter, corners }) => processor.scan({
    inputPath: file(id, 'source'),
    outputDir: folder(id),
    watermark: `${user.name} · ${user.nim}`,
    filter,
    corners,
  });

  function requireOwned(user, id) {
    const scan = scans.findById(String(id));
    if (!scan || scan.userId !== user.id) throw notFound('Hasil pindai tidak ditemukan');
    return scan;
  }

  async function discard(id) {
    scans.remove(id);
    await rm(folder(id), { recursive: true, force: true });
  }

  async function purgeExpired() {
    for (const id of scans.listExpiredIds()) await discard(id);
  }

  return {
    requireOwned,
    discard,
    files: (id) => ({ page: file(id, 'page.webp'), thumb: file(id, 'thumb.webp') }),

    async create(user, upload, body) {
      if (!upload) throw badRequest('Foto wajib diunggah');
      await purgeExpired();
      const id = randomUUID();
      await mkdir(folder(id), { recursive: true });
      await writeFile(file(id, 'source'), upload.buffer);
      try {
        const result = await process(user, id, { filter: DEFAULT_FILTER });
        scans.insert({
          id, userId: user.id, filter: DEFAULT_FILTER, ...fromResult(result),
          originalBytes: reportedOriginalBytes(body.originalBytes, upload.size),
          uploadedBytes: upload.size,
        });
      } catch (error) {
        await rm(folder(id), { recursive: true, force: true });
        throw error;
      }
      return scanView(scans.findById(id));
    },

    async update(user, id, input) {
      const scan = requireOwned(user, id);
      const filter = input.filter === undefined ? scan.filter : parseFilter(input.filter);
      const manual = input.corners !== undefined;
      const corners = manual ? parseCorners(input.corners) : scan.corners;
      const result = await process(user, scan.id, { filter, corners });
      const cornerSource = manual ? 'manual' : scan.cornerSource;
      scans.update(scan.id, { filter, ...fromResult(result), cornerSource });
      return scanView(scans.findById(scan.id));
    },

    async remove(user, id) {
      await discard(requireOwned(user, id).id);
    },
  };
}

function fromResult({ corners, cornerSource, page }) {
  return { corners, cornerSource, pageBytes: page.bytes, pageWidth: page.width, pageHeight: page.height };
}

function reportedOriginalBytes(value, uploadedBytes) {
  const reported = Number(value);
  const plausible = Number.isInteger(reported) && reported >= uploadedBytes && reported <= MAX_REPORTED_BYTES;
  return plausible ? reported : uploadedBytes;
}
