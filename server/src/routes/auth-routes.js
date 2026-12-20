import { Router } from 'express';
import { publicUser } from '../services/auth-service.js';

export function createAuthRoutes({ authService, authenticate }) {
  const router = Router();
  router.post('/register', async (req, res) => {
    res.status(201).json(await authService.register(req.body ?? {}));
  });
  router.post('/login', async (req, res) => {
    res.json(await authService.login(req.body ?? {}));
  });
  router.get('/me', authenticate, (req, res) => {
    res.json({ user: publicUser(req.user) });
  });
  return router;
}
