import fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { authRoutes } from './routes/auth.routes';

export function buildApp(): FastifyInstance {
  const app = fastify({
    logger: process.env.NODE_ENV === 'test' ? false : true,
    trustProxy: true,
  });

  // Register plugins
  app.register(cors, {
    origin: (origin, cb) => {
      // In dev or railway/vercel previews, allow localhost & all brand domains
      cb(null, true);
    },
    credentials: true,
  });

  app.register(cookie, {
    secret: process.env.COOKIE_SECRET || 'piqqe-cookie-secret-key-32chars-min',
  });

  // Health check endpoint
  app.get('/health', async () => {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'piqqe-api',
      version: '1.0.0',
    };
  });

  // Register routes
  app.register(authRoutes);
  app.register(require('./routes/application.routes').applicationRoutes);
  app.register(require('./routes/portfolio.routes').portfolioRoutes);
  app.register(require('./routes/kyc.routes').kycRoutes);
  app.register(require('./routes/admin.routes').adminRoutes, { prefix: '/v1/admin' });
  app.register(require('./routes/team.routes').teamRoutes, { prefix: '/v1' });
  app.register(require('./routes/public.routes').publicRoutes, { prefix: '/v1' });

  return app;
}
