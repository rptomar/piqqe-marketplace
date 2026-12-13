import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { buildApp } from './app';
import { memoryStore } from './services/store';

describe('Authentication API (AUTH-01..04, Acceptance Tests T1 & T2)', () => {
  const app = buildApp();

  beforeEach(() => {
    memoryStore.reset();
  });

  test('AUTH-01 / T1: Valid mobile request OTP, verify correct OTP -> user created', async () => {
    // 1. Request OTP
    const reqRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/request',
      payload: {
        mobile: '+91 9876543210',
      },
    });

    assert.strictEqual(reqRes.statusCode, 200);
    const reqData = JSON.parse(reqRes.body);
    assert.strictEqual(reqData.success, true);
    assert.ok(reqData.testOtp, 'Test OTP provided in dev/test mode');

    // 2. Verify OTP
    const verifyRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/verify',
      payload: {
        mobile: '9876543210',
        otp: reqData.testOtp,
      },
    });

    assert.strictEqual(verifyRes.statusCode, 200);
    const verifyData = JSON.parse(verifyRes.body);
    assert.strictEqual(verifyData.success, true);
    assert.strictEqual(verifyData.user.isNewUser, true);
    assert.ok(verifyData.tokens.accessToken, 'Access token provided');
    assert.ok(verifyData.tokens.refreshToken, 'Refresh token provided');

    // 3. User can fetch /v1/me
    const meRes = await app.inject({
      method: 'GET',
      url: '/v1/me',
      headers: {
        authorization: `Bearer ${verifyData.tokens.accessToken}`,
      },
    });
    assert.strictEqual(meRes.statusCode, 200);
    const meData = JSON.parse(meRes.body);
    assert.strictEqual(meData.user.mobile, '9876543210');
  });

  test('AUTH-01 / T2: 5 wrong attempts then 6th -> 15 min lock with remaining time shown', async () => {
    // 1. Request OTP
    const reqRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/request',
      payload: { mobile: '9123456780' },
    });
    assert.strictEqual(reqRes.statusCode, 200);

    // 2. Attempt 5 wrong OTPs
    for (let i = 1; i <= 4; i++) {
      const failRes = await app.inject({
        method: 'POST',
        url: '/v1/auth/otp/verify',
        payload: { mobile: '9123456780', otp: '000000' },
      });
      assert.strictEqual(failRes.statusCode, 400);
      const failData = JSON.parse(failRes.body);
      assert.strictEqual(failData.attemptsLeft, 5 - i);
    }

    // 5th wrong attempt triggers lock
    const fifthRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/verify',
      payload: { mobile: '9123456780', otp: '000000' },
    });
    assert.strictEqual(fifthRes.statusCode, 423);
    const fifthData = JSON.parse(fifthRes.body);
    assert.strictEqual(fifthData.attemptsLeft, 0);
    assert.ok(fifthData.lockedRemainingSeconds > 0);
    assert.match(fifthData.message, /locked for 15 minutes/);

    // 6th attempt is blocked immediately by lock
    const sixthRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/verify',
      payload: { mobile: '9123456780', otp: '000000' },
    });
    assert.strictEqual(sixthRes.statusCode, 423);
  });

  test('AUTH-04: Same mobile does not create second account on subsequent logins', async () => {
    // First login
    const req1 = await app.inject({ method: 'POST', url: '/v1/auth/otp/request', payload: { mobile: '9988776655' } });
    const otp1 = JSON.parse(req1.body).testOtp;
    const ver1 = await app.inject({ method: 'POST', url: '/v1/auth/otp/verify', payload: { mobile: '9988776655', otp: otp1 } });
    const user1 = JSON.parse(ver1.body).user;
    assert.strictEqual(user1.isNewUser, true);

    // Second login with same mobile
    const req2 = await app.inject({ method: 'POST', url: '/v1/auth/otp/request', payload: { mobile: '9988776655' } });
    const otp2 = JSON.parse(req2.body).testOtp;
    const ver2 = await app.inject({ method: 'POST', url: '/v1/auth/otp/verify', payload: { mobile: '9988776655', otp: otp2 } });
    const user2 = JSON.parse(ver2.body).user;
    assert.strictEqual(user2.isNewUser, false);
    assert.strictEqual(user1.id, user2.id, 'User ID matches existing account');
  });

  test('AUTH-03: Rotating refresh token issues new tokens and revokes old token', async () => {
    const req = await app.inject({ method: 'POST', url: '/v1/auth/otp/request', payload: { mobile: '9811223344' } });
    const otp = JSON.parse(req.body).testOtp;
    const ver = await app.inject({ method: 'POST', url: '/v1/auth/otp/verify', payload: { mobile: '9811223344', otp } });
    const initialTokens = JSON.parse(ver.body).tokens;

    // Refresh token rotation
    const refreshRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/refresh',
      payload: { refreshToken: initialTokens.refreshToken },
    });

    assert.strictEqual(refreshRes.statusCode, 200);
    const newTokens = JSON.parse(refreshRes.body).tokens;
    assert.notStrictEqual(newTokens.refreshToken, initialTokens.refreshToken, 'Refresh token rotated');

    // Using old refresh token must now fail
    const replayRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/refresh',
      payload: { refreshToken: initialTokens.refreshToken },
    });
    assert.strictEqual(replayRes.statusCode, 401);
  });
});
