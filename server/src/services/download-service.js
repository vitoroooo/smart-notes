import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { notFound } from '../utils/http-error.js';
import { slugify } from '../utils/slugify.js';

export function createDownloadService({ notes, noteService, storage, processor, tmpDir }) {
  async function buildPdf(note, pdfKey) {
    await mkdir(tmpDir, { recursive: true });
    const workDir = await mkdtemp(path.join(tmpDir, 'pdf-'));
    try {
      const inputs = [];
      for (const page of notes.listPages(note.id)) {
        const file = path.join(workDir, `page-${page.position}.webp`);
        await writeFile(file, await storage.get(page.pageKey));
        inputs.push(file);
      }
      const output = path.join(workDir, 'catatan.pdf');
      await processor.pdf({ inputs, output });
      await storage.put(pdfKey, await readFile(output));
    } finally {
      await rm(workDir, { recursive: true, force: true });
    }
  }

  return {
    async page(user, noteId, position, variant) {
      const note = noteService.requireReadable(user, noteId);
      const page = notes.findPage(note.id, Number(position));
      if (!page) throw notFound('Halaman tidak ditemukan');
      const data = await storage.get(variant === 'thumb' ? page.thumbKey : page.pageKey);
      return { data, filename: `${slugify(note.title)}-hal-${page.position}.webp` };
    },

    async pdf(user, noteId) {
      const note = noteService.requireReadable(user, noteId);
      const pdfKey = `notes/${note.storageFolder}/catatan.pdf`;
      if (!(await storage.exists(pdfKey))) await buildPdf(note, pdfKey);
      return { data: await storage.get(pdfKey), filename: `${slugify(note.title)}.pdf` };
    },
  };
}
