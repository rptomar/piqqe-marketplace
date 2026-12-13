import fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import { authRoutes } from './routes/auth.routes';
import { applicationRoutes } from './routes/application.routes';
import { portfolioRoutes } from './routes/portfolio.routes';
import { kycRoutes } from './routes/kyc.routes';
import { adminRoutes } from './routes/admin.routes';
import { teamRoutes } from './routes/team.routes';
import { publicRoutes } from './routes/public.routes';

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
  app.register(applicationRoutes);
  app.register(portfolioRoutes);
  app.register(kycRoutes);
  app.register(adminRoutes, { prefix: '/v1/admin' });
  app.register(teamRoutes, { prefix: '/v1' });
  app.register(publicRoutes, { prefix: '/v1' });

  return app;
}

// Default Fastify instance export for Vercel Functions runtime
const app = buildApp();
export default app;
