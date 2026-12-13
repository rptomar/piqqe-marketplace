import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import crypto from 'node:crypto';
import { 
  portfolioProjectSchema, 
  parseCatalogueCsv,
  catalogueItemSchema,
  isImageHighRes 
} from '@piqqe/validation';
import { AuthService } from '../services/auth';
import { MediaService } from '../services/media';
import { memoryStore, PortfolioProjectRecord, CatalogueItemRecord } from '../services/store';
import { AuditService } from '../services/audit';

export async function portfolioRoutes(fastify: FastifyInstance) {
  /**
   * POST /v1/uploads/sign
   * Request signed upload URL (PRO-03)
   */
  fastify.post('/v1/uploads/sign', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const body = request.body as { fileName: string; mimeType: string; sizeBytes: number };
    if (!body || !body.fileName || !body.mimeType || !body.sizeBytes) {
      return reply.status(400).send({ error: 'fileName, mimeType, and sizeBytes are required' });
    }

    try {
      const result = MediaService.signUpload(body);
      return reply.status(200).send(result);
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * POST /v1/uploads/process
   * Image processing pipeline (PRO-04, T6)
   */
  fastify.post('/v1/uploads/process', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const body = request.body as { assetId?: string; url: string; width: number; height: number };
    if (!body || !body.url || !body.width || !body.height) {
      return reply.status(400).send({ error: 'url, width, and height are required' });
    }

    const result = MediaService.processImage(body);
    return reply.status(200).send(result);
  });

  /**
   * POST /v1/applications/:id/projects
   * Add a project to studio portfolio (PRO-02)
   */
  fastify.post('/v1/applications/:id/projects', async (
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

    const app = memoryStore.applications.get(request.params.id);
    if (!app) {
      return reply.status(404).send({ error: 'Application not found' });
    }
    if (app.userId !== decoded.sub) {
      return reply.status(403).send({ error: 'Access denied' });
    }

    const parseResult = portfolioProjectSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors,
      });
    }

    const data = parseResult.data;
    const projectId = data.id || crypto.randomUUID();

    const record: PortfolioProjectRecord = {
      id: projectId,
      applicationId: app.id,
      userId: decoded.sub,
      title: data.title,
      type: data.type,
      city: data.city,
      areaSqft: data.areaSqft,
      budgetBand: data.budgetBand,
      year: data.year,
      scope: data.scope,
      description: data.description,
      images: data.images,
      beforeAfterPair: data.beforeAfterPair,
      videoUrl: data.videoUrl,
      matterport3dUrl: data.matterport3dUrl,
      createdAt: new Date(),
    };

    memoryStore.portfolioProjects.set(projectId, record);

    const projectList = memoryStore.applicationProjects.get(app.id) || [];
    projectList.push(projectId);
    memoryStore.applicationProjects.set(app.id, projectList);

    // Sync to stepData.step4_portfolio
    app.stepData.step4_portfolio = {
      projectsCount: projectList.length,
      lastUpdated: new Date().toISOString(),
    };
    app.updatedAt = new Date();

    AuditService.log({
      actorId: decoded.sub,
      actorType: 'USER',
      action: 'PORTFOLIO_PROJECT_CREATED',
      entity: 'PortfolioProject',
      entityId: projectId,
      afterJson: { title: record.title, imagesCount: record.images.length },
    });

    return reply.status(201).send({
      success: true,
      project: record,
      totalProjects: projectList.length,
    });
  });

  /**
   * GET /v1/applications/:id/projects
   * List portfolio projects
   */
  fastify.get('/v1/applications/:id/projects', async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const projectIds = memoryStore.applicationProjects.get(request.params.id) || [];
    const projects = projectIds.map((id) => memoryStore.portfolioProjects.get(id)!).filter(Boolean);

    return reply.status(200).send({
      success: true,
      projects,
      totalProjects: projects.length,
    });
  });

  /**
   * DELETE /v1/applications/:id/projects/:projectId
   */
  fastify.delete('/v1/applications/:id/projects/:projectId', async (
    request: FastifyRequest<{ Params: { id: string; projectId: string } }>,
    reply: FastifyReply
  ) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const { id: appId, projectId } = request.params;
    memoryStore.portfolioProjects.delete(projectId);

    const projectIds = memoryStore.applicationProjects.get(appId) || [];
    const updated = projectIds.filter((pId) => pId !== projectId);
    memoryStore.applicationProjects.set(appId, updated);

    return reply.status(200).send({ success: true, remainingProjects: updated.length });
  });

  /**
   * POST /v1/organisations/:id/catalogue/csv-import
   * Supplier bulk CSV product import with row-level error reporting (PRO-11, Section 3 Scenario)
   */
  fastify.post('/v1/organisations/:id/catalogue/csv-import', async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const body = request.body as { csvContent: string };
    if (!body || !body.csvContent) {
      return reply.status(400).send({ error: 'csvContent string is required' });
    }

    const orgId = request.params.id;
    const report = parseCatalogueCsv(body.csvContent);

    // Save valid items
    const existingItemIds = memoryStore.orgCatalogue.get(orgId) || [];

    for (const validItem of report.validItems) {
      const itemId = crypto.randomUUID();
      const record: CatalogueItemRecord = {
        id: itemId,
        organisationId: orgId,
        name: validItem.name,
        brand: validItem.brand,
        category: validItem.category,
        unit: validItem.unit,
        priceMin: validItem.priceMin,
        priceMax: validItem.priceMax,
        moq: validItem.moq,
        leadTimeDays: validItem.leadTimeDays,
        imageUrl: validItem.imageUrl,
        createdAt: new Date(),
      };
      memoryStore.catalogueItems.set(itemId, record);
      existingItemIds.push(itemId);
    }

    memoryStore.orgCatalogue.set(orgId, existingItemIds);

    AuditService.log({
      actorType: 'USER',
      action: 'CATALOGUE_CSV_IMPORTED',
      entity: 'CatalogueItem',
      entityId: orgId,
      afterJson: {
        totalRows: report.totalRows,
        importedCount: report.importedCount,
        errorCount: report.errorCount,
      },
    });

    return reply.status(200).send(report);
  });

  /**
   * GET /v1/organisations/:id/catalogue
   * List products in catalogue
   */
  fastify.get('/v1/organisations/:id/catalogue', async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ) => {
    const orgId = request.params.id;
    const itemIds = memoryStore.orgCatalogue.get(orgId) || [];
    const items = itemIds.map((id) => memoryStore.catalogueItems.get(id)!).filter(Boolean);

    return reply.status(200).send({
      success: true,
      items,
      totalCount: items.length,
    });
  });
}
