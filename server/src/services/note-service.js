import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { badRequest, forbidden, notFound } from '../utils/http-error.js';
import { optionalInt, requireInt, requireText } from '../utils/validators.js';
import { detailView, feedView } from './note-views.js';

const ID_RANGE = { min: 1, max: 2 ** 31 - 1 };
const WEEK_RANGE = { min: 1, max: 16 };
const MAX_PAGES = 20;

export function createNoteService({ notes, access, scanService, storage }) {
  function requireReadable(user, noteId) {
    const id = Number(noteId);
    const note = Number.isInteger(id) ? notes.findById(id) : undefined;
    if (!note) throw notFound('Catatan tidak ditemukan');
    access.requireMember(user.id, note.classroomId);
    return note;
  }

  function detail(user, noteId) {
    const note = requireReadable(user, noteId);
    return detailView(note, notes.listPages(note.id), access.canDeleteNote(user.id, note));
  }

  async function copyScansToStorage(folder, scans) {
    const pages = [];
    for (const [index, scan] of scans.entries()) {
      const position = index + 1;
      const files = scanService.files(scan.id);
      const pageKey = `notes/${folder}/page-${position}.webp`;
      const thumbKey = `notes/${folder}/thumb-${position}.webp`;
      await storage.put(pageKey, await readFile(files.page));
      await storage.put(thumbKey, await readFile(files.thumb));
      pages.push({
        position, pageKey, thumbKey, width: scan.pageWidth, height: scan.pageHeight,
        pageBytes: scan.pageBytes, originalBytes: scan.originalBytes,
      });
    }
    return pages;
  }

  return {
    requireReadable,
    detail,

    list(user, query) {
      const classroomId = optionalInt(query.classroomId, 'Kelas', ID_RANGE);
      if (classroomId) access.requireMember(user.id, classroomId);
      const week = optionalInt(query.week, 'Pertemuan', WEEK_RANGE);
      return notes.listForUser({ userId: user.id, classroomId, week }).map(feedView);
    },

    async publish(user, input) {
      const classroomId = requireInt(input.classroomId, 'Kelas', ID_RANGE);
      access.requireMember(user.id, classroomId);
      const title = requireText(input.title, 'Judul', { min: 3, max: 120 });
      const week = requireInt(input.week, 'Pertemuan', WEEK_RANGE);
      const scans = requireScanIds(input.scanIds).map((id) => scanService.requireOwned(user, id));
      const folder = randomUUID();
      let noteId;
      try {
        const pages = await copyScansToStorage(folder, scans);
        noteId = notes.saveWithPages({ classroomId, uploaderId: user.id, title, week, storageFolder: folder }, pages);
      } catch (error) {
        await storage.removePrefix(`notes/${folder}`);
        throw error;
      }
      await Promise.all(scans.map((scan) => scanService.discard(scan.id)));
      return detail(user, noteId);
    },

    async remove(user, noteId) {
      const note = requireReadable(user, noteId);
      if (!access.canDeleteNote(user.id, note)) {
        throw forbidden('Hanya pengunggah atau pemilik kelas yang bisa menghapus catatan');
      }
      notes.remove(note.id);
      await storage.removePrefix(`notes/${note.storageFolder}`);
    },
  };
}

function requireScanIds(value) {
  const ids = Array.isArray(value) ? [...new Set(value.map(String))] : [];
  if (ids.length < 1 || ids.length > MAX_PAGES) {
    throw badRequest(`Catatan harus berisi 1-${MAX_PAGES} halaman`);
  }
  return ids;
}
