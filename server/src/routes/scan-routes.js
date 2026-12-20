import { Router } from 'express';

export function createScanRoutes({ scanService, upload }) {
  const router = Router();

  router.post('/', upload.single('image'), async (req, res) => {
    res.status(201).json({ scan: await scanService.create(req.user, req.file, req.body ?? {}) });
  });

  router.patch('/:id', async (req, res) => {
    res.json({ scan: await scanService.update(req.user, req.params.id, req.body ?? {}) });
  });

  router.get('/:id/preview', (req, res) => {
    const scan = scanService.requireOwned(req.user, req.params.id);
    const files = scanService.files(scan.id);
    res.set('Cache-Control', 'no-store');
    res.sendFile(req.query.variant === 'thumb' ? files.thumb : files.page);
  });

  router.delete('/:id', async (req, res) => {
    await scanService.remove(req.user, req.params.id);
    res.status(204).end();
  });

  return router;
}
