import { Router } from 'express';

export function createClassroomRoutes({ classroomService }) {
  const router = Router();
  router.get('/', (req, res) => {
    res.json({ classrooms: classroomService.list(req.user) });
  });
  router.post('/', (req, res) => {
    res.status(201).json({ classroom: classroomService.create(req.user, req.body ?? {}) });
  });
  router.post('/join', (req, res) => {
    res.json({ classroom: classroomService.join(req.user, req.body ?? {}) });
  });
  return router;
}
