import { Router } from 'express';
import { createUpload } from '../middleware/upload.js';
import { createAuthRoutes } from './auth-routes.js';
import { createClassroomRoutes } from './classroom-routes.js';
import { createNoteRoutes } from './note-routes.js';
import { createScanRoutes } from './scan-routes.js';

export function createApiRouter({ container, authenticate, config }) {
  const router = Router();
  const upload = createUpload(config);
  router.use('/auth', createAuthRoutes({ authService: container.authService, authenticate }));
  router.use('/classrooms', authenticate, createClassroomRoutes(container));
  router.use('/scans', authenticate, createScanRoutes({ scanService: container.scanService, upload }));
  router.use('/notes', authenticate, createNoteRoutes(container));
  return router;
}
