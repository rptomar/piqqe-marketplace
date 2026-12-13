import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { requestOtpSchema, verifyOtpSchema, selectRolesSchema, updateProfileSchema } from '@piqqe/validation';
import { OtpService } from '../services/otp';
import { AuthService } from '../services/auth';
import { AuditService } from '../services/audit';
import { memoryStore } from '../services/store';

export async function authRoutes(fastify: FastifyInstance) {
  /**
   * POST /v1/auth/otp/request
   * Send 6-digit OTP (AUTH-01)
   */
  fastify.post('/v1/auth/otp/request', async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = requestOtpSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors,
      });
    }

    const { mobile, inviteCode } = parseResult.data;
    const ipAddress = request.ip || '127.0.0.1';

    const result = OtpService.requestOtp(mobile, ipAddress);

    AuditService.log({
      actorType: 'USER',
      action: 'AUTH_OTP_REQUESTED',
      entity: 'OtpChallenge',
      entityId: mobile,
      ipAddress,
      userAgent: request.headers['user-agent'],
      afterJson: { mobile, inviteCode, success: result.success },
    });

    if (!result.success) {
      return reply.status(result.lockedRemainingSeconds ? 423 : 429).send(result);
    }

    return reply.status(200).send(result);
  });

  /**
   * POST /v1/auth/otp/verify
   * Verify OTP and issue JWT session (AUTH-01, AUTH-03, AUTH-04)
   */
  fastify.post('/v1/auth/otp/verify', async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = verifyOtpSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors,
      });
    }

    const { mobile, otp } = parseResult.data;
    const ipAddress = request.ip || '127.0.0.1';
    const userAgent = request.headers['user-agent'];

    const verifyResult = OtpService.verifyOtp(mobile, otp);

    AuditService.log({
      actorType: 'USER',
      action: verifyResult.success ? 'AUTH_OTP_VERIFIED' : 'AUTH_OTP_FAILED',
      entity: 'OtpChallenge',
      entityId: mobile,
      ipAddress,
      userAgent,
      afterJson: { success: verifyResult.success, isNewUser: verifyResult.isNewUser },
    });

    if (!verifyResult.success) {
      const statusCode = verifyResult.lockedRemainingSeconds ? 423 : 400;
      return reply.status(statusCode).send(verifyResult);
    }

    const user = memoryStore.users.get(verifyResult.userId!);
    if (!user) {
      return reply.status(500).send({ error: 'User could not be retrieved' });
    }

    // Create session tokens
    const tokens = AuthService.createSession(user, ipAddress, userAgent);

    // Set secure httpOnly cookie for refresh token
    reply.setCookie('refreshToken', tokens.refreshToken, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });

    return reply.status(200).send({
      success: true,
      user: {
        id: user.id,
        mobile: user.mobile,
        email: user.email,
        name: user.name,
        roles: user.roles || [],
        isNewUser: verifyResult.isNewUser,
      },
      tokens,
    });
  });

  /**
   * POST /v1/auth/refresh
   * Rotate refresh token and issue new access token (AUTH-03)
   */
  fastify.post('/v1/auth/refresh', async (request: FastifyRequest, reply: FastifyReply) => {
    const cookies = request.cookies;
    const body = (request.body as any) || {};
    const refreshToken = cookies.refreshToken || body.refreshToken;

    if (!refreshToken) {
      return reply.status(401).send({ error: 'No refresh token provided' });
    }

    const ipAddress = request.ip;
    const userAgent = request.headers['user-agent'];
    const newTokens = AuthService.rotateSession(refreshToken, ipAddress, userAgent);

    if (!newTokens) {
      return reply.status(401).send({ error: 'Session expired or invalid. Please sign in again.' });
    }

    reply.setCookie('refreshToken', newTokens.refreshToken, {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
    });

    return reply.status(200).send({
      success: true,
      tokens: newTokens,
    });
  });

  /**
   * POST /v1/auth/logout
   */
  fastify.post('/v1/auth/logout', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
      if (decoded && decoded.sessionId) {
        AuthService.revokeSession(decoded.sessionId);
      }
    }

    reply.clearCookie('refreshToken', { path: '/' });
    return reply.status(200).send({ success: true, message: 'Logged out successfully' });
  });

  /**
   * GET /v1/me
   * Return current user profile
   */
  fastify.get('/v1/me', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const user = memoryStore.users.get(decoded.sub);
    if (!user) {
      return reply.status(404).send({ error: 'User not found' });
    }

    return reply.status(200).send({
      user: {
        id: user.id,
        mobile: user.mobile,
        email: user.email,
        emailVerified: user.emailVerified,
        name: user.name,
        language: user.language,
        roles: user.roles || [],
        isStaff: user.isStaff,
        staffRole: user.staffRole,
      },
    });
  });

  /**
   * POST /v1/me/roles
   * Update chosen stakeholder roles (ORG-01)
   */
  fastify.post('/v1/me/roles', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Authorization header required' });
    }

    const decoded = AuthService.verifyAccessToken(authHeader.substring(7));
    if (!decoded) {
      return reply.status(401).send({ error: 'Token expired or invalid' });
    }

    const parseResult = selectRolesSchema.safeParse(request.body);
    if (!parseResult.success) {
      return reply.status(400).send({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors,
      });
    }

    const user = memoryStore.users.get(decoded.sub);
    if (!user) {
      return reply.status(404).send({ error: 'User not found' });
    }

    user.roles = parseResult.data.roles;
    user.updatedAt = new Date();
    memoryStore.users.set(user.id, user);

    AuditService.log({
      actorId: user.id,
      actorType: 'USER',
      action: 'ROLES_SELECTED',
      entity: 'User',
      entityId: user.id,
      afterJson: { roles: user.roles },
    });

    return reply.status(200).send({
      success: true,
      roles: user.roles,
    });
  });
}
