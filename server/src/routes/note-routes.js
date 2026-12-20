import { Router } from 'express';

export function createNoteRoutes({ noteService, downloadService }) {
  const router = Router();

  router.get('/', (req, res) => {
    res.json({ notes: noteService.list(req.user, req.query) });
  });

  router.post('/', async (req, res) => {
    res.status(201).json({ note: await noteService.publish(req.user, req.body ?? {}) });
  });

  router.get('/:id', (req, res) => {
    res.json({ note: noteService.detail(req.user, req.params.id) });
  });

  router.get('/:id/pages/:position', async (req, res) => {
    const { id, position } = req.params;
    const { data, filename } = await downloadService.page(req.user, id, position, req.query.variant);
    if (req.query.download === '1') res.attachment(filename);
    res.set({ 'Cache-Control': 'private, max-age=600', Vary: 'Authorization' });
    res.type('image/webp').send(data);
  });

  router.get('/:id/pdf', async (req, res) => {
    const { data, filename } = await downloadService.pdf(req.user, req.params.id);
    res.attachment(filename).type('application/pdf').send(data);
  });

  router.delete('/:id', async (req, res) => {
    await noteService.remove(req.user, req.params.id);
    res.status(204).end();
  });

  return router;
}
