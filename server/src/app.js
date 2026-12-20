import express from 'express';
import helmet from 'helmet';
import { createContainer } from './container.js';
import { createAuthenticate } from './middleware/authenticate.js';
import { apiNotFound, errorHandler } from './middleware/error-handler.js';
import { createApiRouter } from './routes/index.js';

const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      'img-src': ["'self'", 'data:', 'blob:'],
      'upgrade-insecure-requests': null,
    },
  },
  strictTransportSecurity: false,
});

export function createApp({ config, db, storage, processor }) {
  const container = createContainer({ config, db, storage, processor });
  const authenticate = createAuthenticate({ tokens: container.tokens, users: container.users });
  const app = express();
  app.disable('x-powered-by');
  app.use(securityHeaders);
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', createApiRouter({ container, authenticate, config }));
  app.use('/api', apiNotFound);
  app.use(express.static(config.webDir));
  app.use(errorHandler);
  return app;
}
