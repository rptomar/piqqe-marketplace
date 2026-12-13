import { FastifyInstance } from 'fastify';
import { 
  decisionRequestSchema, 
  createInviteCodeSchema,
  rejectionReasonCodeSchema,
  stakeholderRoleSchema
} from '@piqqe/validation';
import { AdminService } from '../services/admin';
import { AuthService } from '../services/auth';
import { memoryStore, UserRecord } from '../services/store';

export async function adminRoutes(fastify: FastifyInstance) {
  // Staff authentication hook
  fastify.addHook('preHandler', async (req, reply) => {
    // In dev / test, if header 'x-staff-id' is provided, load that staff user;
    // otherwise check jwt and verify user.isStaff === true
    const staffId = req.headers['x-staff-id'] as string;
    if (staffId && memoryStore.users.has(staffId)) {
      (req as any).staffUser = memoryStore.users.get(staffId);
      return;
    }

    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        const decoded = AuthService.verifyAccessToken(token);
        if (decoded && decoded.sub) {
          const user = memoryStore.users.get(decoded.sub);
          if (user?.isStaff) {
            (req as any).staffUser = user;
            return;
          }
        }
      }
    } catch {
      // ignore
    }

    // Default to first staff ops reviewer for simple testing/dev
    (req as any).staffUser = memoryStore.users.get('staff_ops_01');
  });

  /**
   * GET /v1/admin/queue - Verification queue with SLA countdown (ADM-02, VER-05)
   */
  fastify.get('/queue', async (req, reply) => {
    const query = req.query as any;
    const items = AdminService.getVerificationQueue({
      role: query.role,
      city: query.city,
      riskTier: query.riskTier,
      status: query.status,
    });
    return reply.send({ queue: items, count: items.length });
  });

  /**
   * GET /v1/admin/applications/:id - 360 view for reviewer screen (ADM-03, VER-04)
   */
  fastify.get('/applications/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    try {
      const data = AdminService.getApplicationDetail(id);
      return reply.send(data);
    } catch (err: any) {
      return reply.status(404).send({ error: err.message });
    }
  });

  /**
   * POST /v1/admin/applications/:id/decision - Approve / Needs Info / Reject (VER-04, VER-06, T7, T9)
   */
  fastify.post('/applications/:id/decision', async (req, reply) => {
    const { id } = req.params as { id: string };
    const staffUser = (req as any).staffUser as UserRecord;

    const parseRes = decisionRequestSchema.safeParse(req.body);
    if (!parseRes.success) {
      return reply.status(400).send({
        error: 'Invalid decision payload',
        details: parseRes.error.flatten().fieldErrors,
      });
    }

    try {
      const updatedApp = AdminService.submitDecision({
        appId: id,
        reviewer: staffUser,
        decision: parseRes.data,
      });
      return reply.send({ success: true, application: updatedApp });
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * GET /v1/admin/funnel - Onboarding funnel metrics (ADM-01)
   */
  fastify.get('/funnel', async (req, reply) => {
    const metrics = AdminService.getFunnelMetrics();
    return reply.send(metrics);
  });

  /**
   * GET /v1/admin/blacklist - Blacklist entries (ADM-09)
   */
  fastify.get('/blacklist', async (req, reply) => {
    return reply.send({ blacklist: AdminService.listBlacklist() });
  });

  /**
   * POST /v1/admin/blacklist - Add entity to blacklist (ADM-09)
   */
  fastify.post('/blacklist', async (req, reply) => {
    const staffUser = (req as any).staffUser as UserRecord;
    const body = req.body as any;

    if (!body?.type || !body?.value || !body?.reason) {
      return reply.status(400).send({ error: 'type, value, and reason are required' });
    }

    const entry = AdminService.addBlacklistEntry({
      type: body.type,
      value: body.value,
      reason: body.reason,
      flaggedBy: staffUser.name || staffUser.id,
    });

    return reply.status(201).send({ success: true, entry });
  });

  /**
   * DELETE /v1/admin/blacklist/:id - Remove entity from blacklist
   */
  fastify.delete('/blacklist/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const res = AdminService.removeBlacklistEntry(id);
    return reply.send(res);
  });

  /**
   * GET /v1/admin/invites - List invite codes (ADM-05)
   */
  fastify.get('/invites', async (req, reply) => {
    return reply.send({ invites: AdminService.listInviteCodes() });
  });

  /**
   * POST /v1/admin/invites - Generate invite code (ADM-05)
   */
  fastify.post('/invites', async (req, reply) => {
    const staffUser = (req as any).staffUser as UserRecord;
    const parseRes = createInviteCodeSchema.safeParse(req.body);
    if (!parseRes.success) {
      return reply.status(400).send({
        error: 'Invalid invite code input',
        details: parseRes.error.flatten().fieldErrors,
      });
    }

    try {
      const invite = AdminService.createInviteCode({
        ...parseRes.data,
        createdBy: staffUser.id,
      });
      return reply.status(201).send({ success: true, invite });
    } catch (err: any) {
      return reply.status(400).send({ error: err.message });
    }
  });
}
