import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { 
  StakeholderRole,
  STAKEHOLDER_ROLES, 
  ROLE_STEP_REQUIREMENTS, 
  SPECIALTIES, 
  DESIGN_STYLES, 
  CONTRACTOR_TRADES, 
  SUPPLIER_CATEGORIES, 
  INDIAN_MAJOR_CITIES, 
  BUDGET_BANDS,
  calculateProfileStrength 
} from '@piqqe/validation';
import { AuthService } from '../services/auth';
import { ApplicationService } from '../services/application';
import { memoryStore } from '../services/store';

export async function applicationRoutes(fastify: FastifyInstance) {
  /**
   * GET /v1/config/wizard
   * Returns taxonomies and role-driven step requirements (WIZ-05, ORG-03)
   */
  fastify.get('/v1/config/wizard', async () => {
    return {
      taxonomies: {
        specialties: SPECIALTIES,
        styles: DESIGN_STYLES,
        contractorTrades: CONTRACTOR_TRADES,
        supplierCategories: SUPPLIER_CATEGORIES,
        cities: INDIAN_MAJOR_CITIES,
        budgetBands: BUDGET_BANDS,
      },
      roles: STAKEHOLDER_ROLES,
      roleStepRequirements: ROLE_STEP_REQUIREMENTS,
    };
  });

  /**
   * POST /v1/applications
   * Start or resume an onboarding application
   */
  fastify.post('/v1/applications', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const body = request.body as { role: StakeholderRole; entityType?: 'ORGANISATION' | 'INDIVIDUAL' };
    if (!body || !body.role) {
      return reply.status(400).send({ error: 'Role is required to start onboarding' });
    }

    try {
      const app = ApplicationService.createOrResumeApplication({
        userId: decoded.sub,
        role: body.role,
        entityType: body.entityType || 'ORGANISATION',
      });

      const strength = calculateProfileStrength(app.role, app.stepData);

      return reply.status(200).send({
        success: true,
        application: app,
        profileStrength: strength,
      });
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * GET /v1/applications/:id
   * Get application details and current progress
   */
  fastify.get('/v1/applications/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const app = memoryStore.applications.get(request.params.id);
    if (!app) {
      return reply.status(404).send({ error: 'Application not found' });
    }

    // Tenant isolation check
    if (app.userId !== decoded.sub && !decoded.isStaff) {
      return reply.status(403).send({ error: 'Forbidden: Access denied' });
    }

    const strength = calculateProfileStrength(app.role, app.stepData);

    return reply.status(200).send({
      success: true,
      application: app,
      profileStrength: strength,
      requirements: ROLE_STEP_REQUIREMENTS[app.role],
    });
  });

  /**
   * PUT /v1/applications/:id/steps/:stepKey
   * Autosave endpoint with inline validation (WIZ-01, WIZ-03)
   */
  fastify.put('/v1/applications/:id/steps/:stepKey', async (
    request: FastifyRequest<{ Params: { id: string; stepKey: string } }>,
    reply: FastifyReply
  ) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    try {
      const result = ApplicationService.saveStep({
        applicationId: request.params.id,
        stepKey: request.params.stepKey,
        stepData: request.body || {},
        userId: decoded.sub,
      });

      return reply.status(result.success ? 200 : 422).send(result);
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * POST /v1/applications/:id/submit
   * Step-gated application submission (WIZ-04, VER-01, VER-05)
   */
  fastify.post('/v1/applications/:id/submit', async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const result = ApplicationService.submitApplication(request.params.id, decoded.sub);
    if (!result.success) {
      return reply.status(400).send(result);
    }

    return reply.status(200).send(result);
  });

  /**
   * GET /v1/organisations/check-slug
   * Slug checker with suggested alternative (ORG-02)
   */
  fastify.get('/v1/organisations/check-slug', async (request: FastifyRequest<{ Querystring: { slug?: string } }>, reply: FastifyReply) => {
    const slug = request.query.slug?.trim().toLowerCase();
    if (!slug) {
      return reply.status(400).send({ error: 'Slug parameter is required' });
    }

    const available = ApplicationService.isSlugAvailable(slug);
    let suggestion: string | undefined = undefined;

    if (!available) {
      suggestion = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
    }

    return reply.status(200).send({
      slug,
      available,
      suggestion,
    });
  });

  /**
   * GET /v1/organisations/check-gstin
   * Check if GSTIN already registered (ORG-04)
   */
  fastify.get('/v1/organisations/check-gstin', async (request: FastifyRequest<{ Querystring: { gstin?: string } }>, reply: FastifyReply) => {
    const gstin = request.query.gstin?.trim().toUpperCase();
    if (!gstin) {
      return reply.status(400).send({ error: 'GSTIN parameter is required' });
    }

    const duplicate = ApplicationService.isGstinDuplicate(gstin);

    return reply.status(200).send({
      gstin,
      isDuplicate: duplicate,
      message: duplicate ? 'This GSTIN is already registered to another studio' : 'GSTIN is available',
    });
  });

  /**
   * POST /v1/applications/:id/appeal
   * Member submits 1 appeal against rejection (VER-06, Acceptance Test T7)
   */
  fastify.post('/v1/applications/:id/appeal', async (request: FastifyRequest<{ Params: { id: string }; Body: { appealReason?: string } }>, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const appealReason = request.body?.appealReason?.trim();
    if (!appealReason || appealReason.length < 5) {
      return reply.status(400).send({ error: 'Please provide a clear explanation for your appeal (min 5 chars).' });
    }

    try {
      const { AdminService } = await import('../services/admin');
      const updatedApp = AdminService.handleAppeal({
        appId: request.params.id,
        userId: decoded.sub,
        appealReason,
      });

      return reply.send({
        success: true,
        message: 'Appeal submitted successfully. Your application has returned to the priority review queue.',
        application: updatedApp,
      });
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * POST /v1/applications/:id/resubmit
   * Member resubmits after addressing NEEDS_INFO fix requests (WIZ-01, VER-01)
   */
  fastify.post('/v1/applications/:id/resubmit', async (request: FastifyRequest<{ Params: { id: string }; Body: { updatedData?: Record<string, any> } }>, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    try {
      const { AdminService } = await import('../services/admin');
      const updatedApp = AdminService.handleResubmit({
        appId: request.params.id,
        userId: decoded.sub,
        updatedData: request.body?.updatedData,
      });

      return reply.send({
        success: true,
        message: 'Application resubmitted successfully for review.',
        application: updatedApp,
      });
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });
}

