import { FastifyInstance } from 'fastify';
import { inviteMemberSchema } from '@piqqe/validation';
import { TeamService, TenantAccessError } from '../services/team';
import { WalletService } from '../services/wallet';
import { AuthService } from '../services/auth';
import { memoryStore } from '../services/store';

export async function teamRoutes(fastify: FastifyInstance) {
  // Extract authenticated user
  const getUserFromRequest = (req: any) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      const decoded = AuthService.verifyAccessToken(token);
      if (decoded && decoded.sub) {
        return memoryStore.users.get(decoded.sub) || null;
      }
    }
    return null;
  };

  /**
   * GET /v1/organisations/:id/members - List team members (TEAM-04, SEC-02)
   */
  fastify.get('/organisations/:id/members', async (req, reply) => {
    const user = getUserFromRequest(req);
    if (!user) {
      return reply.status(401).send({ error: 'Authentication required' });
    }

    const { id } = req.params as { id: string };

    try {
      const members = TeamService.listMembers({
        userId: user.id,
        organisationId: id,
      });
      return reply.send({ members });
    } catch (err: any) {
      if (err instanceof TenantAccessError) {
        return reply.status(403).send({ error: err.message, code: err.code });
      }
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * POST /v1/organisations/:id/invites - Invite team member (TEAM-01, TEAM-02)
   */
  fastify.post('/organisations/:id/invites', async (req, reply) => {
    const user = getUserFromRequest(req);
    if (!user) {
      return reply.status(401).send({ error: 'Authentication required' });
    }

    const { id } = req.params as { id: string };
    const parseRes = inviteMemberSchema.safeParse(req.body);
    if (!parseRes.success) {
      return reply.status(400).send({
        error: 'Invalid invitation payload',
        details: parseRes.error.flatten().fieldErrors,
      });
    }

    try {
      const res = TeamService.inviteMember({
        inviterUserId: user.id,
        organisationId: id,
        mobile: parseRes.data.mobile,
        email: parseRes.data.email,
        role: parseRes.data.role,
      });
      return reply.status(201).send(res);
    } catch (err: any) {
      if (err instanceof TenantAccessError) {
        return reply.status(403).send({ error: err.message, code: err.code });
      }
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * DELETE /v1/organisations/:id/members/:memberId - Remove team member (TEAM-03)
   */
  fastify.delete('/organisations/:id/members/:memberId', async (req, reply) => {
    const user = getUserFromRequest(req);
    if (!user) {
      return reply.status(401).send({ error: 'Authentication required' });
    }

    const { id, memberId } = req.params as { id: string; memberId: string };

    try {
      const res = TeamService.removeMember({
        removerUserId: user.id,
        organisationId: id,
        membershipId: memberId,
      });
      return reply.send(res);
    } catch (err: any) {
      if (err instanceof TenantAccessError) {
        return reply.status(403).send({ error: err.message, code: err.code });
      }
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * GET /v1/organisations/:id/wallet - View wallet and ledger (PAY-01, PAY-05, SEC-02)
   * Strictly enforces tenant boundary check!
   */
  fastify.get('/organisations/:id/wallet', async (req, reply) => {
    const user = getUserFromRequest(req);
    if (!user) {
      return reply.status(401).send({ error: 'Authentication required' });
    }

    const { id } = req.params as { id: string };

    try {
      // Must have TOPUP_WALLET or OWNER/ADMIN role
      TeamService.assertTenantAccess({
        userId: user.id,
        organisationId: id,
        action: 'TOPUP_WALLET',
      });

      const walletData = WalletService.getWalletDetails(id);
      return reply.send(walletData);
    } catch (err: any) {
      if (err instanceof TenantAccessError) {
        return reply.status(403).send({ error: err.message, code: err.code });
      }
      return reply.status(400).send({ error: err.message });
    }
  });

  /**
   * POST /v1/organisations/:id/wallet/topup - Top up wallet (PAY-01)
   */
  fastify.post('/organisations/:id/wallet/topup', async (req, reply) => {
    const user = getUserFromRequest(req);
    if (!user) {
      return reply.status(401).send({ error: 'Authentication required' });
    }

    const { id } = req.params as { id: string };
    const body = req.body as any;

    try {
      TeamService.assertTenantAccess({
        userId: user.id,
        organisationId: id,
        action: 'TOPUP_WALLET',
      });

      const entry = WalletService.topUp({
        organisationId: id,
        amountPaise: body.amountPaise || 500000, // Rs 5,000 in paise default
        amountCredits: body.amountCredits || 5, // 5 leads
        referenceId: body.paymentId || `pay_mock_${Date.now()}`,
      });

      return reply.send({ success: true, ledgerEntry: entry });
    } catch (err: any) {
      if (err instanceof TenantAccessError) {
        return reply.status(403).send({ error: err.message, code: err.code });
      }
      return reply.status(400).send({ error: err.message });
    }
  });
}
