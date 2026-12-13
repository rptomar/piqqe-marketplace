import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { memoryStore, SessionRecord, UserRecord } from './store';

const JWT_SECRET = process.env.JWT_SECRET || 'piqqe-jwt-super-secret-key-2026';
const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_DAYS = 30; // 30 days

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number; // 900 seconds
}

export class AuthService {
  /**
   * Create new authenticated session (AUTH-03)
   */
  static createSession(user: UserRecord, ipAddress?: string, userAgent?: string): AuthTokens {
    const sessionId = crypto.randomUUID();
    const refreshToken = crypto.randomBytes(40).toString('hex');
    const now = Date.now();

    const accessToken = jwt.sign(
      {
        sub: user.id,
        mobile: user.mobile,
        sessionId,
        isStaff: user.isStaff,
        staffRole: user.staffRole,
      },
      JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRY }
    );

    const session: SessionRecord = {
      id: sessionId,
      userId: user.id,
      token: accessToken,
      refreshToken,
      userAgent,
      ipAddress,
      expiresAt: new Date(now + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000),
      createdAt: new Date(now),
    };

    memoryStore.sessions.set(sessionId, session);
    memoryStore.refreshSessions.set(refreshToken, session);

    return {
      accessToken,
      refreshToken,
      expiresIn: 15 * 60,
    };
  }

  /**
   * Rotate refresh token (AUTH-03: rotating refresh token)
   */
  static rotateSession(oldRefreshToken: string, ipAddress?: string, userAgent?: string): AuthTokens | null {
    const session = memoryStore.refreshSessions.get(oldRefreshToken);
    if (!session || session.revokedAt || session.expiresAt.getTime() < Date.now()) {
      return null;
    }

    const user = memoryStore.users.get(session.userId);
    if (!user || user.status !== 'ACTIVE') {
      return null;
    }

    // Invalidate old refresh token
    memoryStore.refreshSessions.delete(oldRefreshToken);
    memoryStore.sessions.delete(session.id);

    // Create fresh session
    return this.createSession(user, ipAddress || session.ipAddress, userAgent || session.userAgent);
  }

  /**
   * Log out session
   */
  static revokeSession(sessionId: string): boolean {
    const session = memoryStore.sessions.get(sessionId);
    if (!session) return false;
    session.revokedAt = new Date();
    memoryStore.sessions.delete(sessionId);
    memoryStore.refreshSessions.delete(session.refreshToken);
    return true;
  }

  /**
   * Log out all devices for a user (AUTH-03)
   */
  static revokeAllUserSessions(userId: string): number {
    let count = 0;
    for (const [sId, sess] of memoryStore.sessions.entries()) {
      if (sess.userId === userId) {
        sess.revokedAt = new Date();
        memoryStore.sessions.delete(sId);
        memoryStore.refreshSessions.delete(sess.refreshToken);
        count++;
      }
    }
    return count;
  }

  /**
   * Verify JWT access token
   */
  static verifyAccessToken(token: string): any {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      return null;
    }
  }
}
