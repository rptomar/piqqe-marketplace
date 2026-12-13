import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { buildApp } from './app';
import { memoryStore } from './services/store';

describe('KYC & Verification Engine (KYC-01..12, VER-02/03, Acceptance Test T10)', () => {
  const app = buildApp();
  let userToken: string;
  let userId: string;

  beforeEach(async () => {
    memoryStore.reset();

    // Authenticate user
    const reqRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/request',
      payload: { mobile: '9876543210' },
    });
    const otp = JSON.parse(reqRes.body).testOtp;

    const verifyRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/verify',
      payload: { mobile: '9876543210', otp },
    });
    const data = JSON.parse(verifyRes.body);
    userToken = data.tokens.accessToken;
    userId = data.user.id;
  });

  test('KYC-01: PAN verification verifies entity type and name similarity score', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/v1/kyc/pan/verify',
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        panNumber: 'ABCCE1234F', // 'C' -> Company
        enteredName: 'Elysian Architectural Studio Private Limited',
        entityType: 'ORGANISATION',
      },
    });

    assert.strictEqual(res.statusCode, 200);
    const data = JSON.parse(res.body);
    assert.strictEqual(data.verified, true);
    assert.strictEqual(data.entityType, 'COMPANY');
    assert.ok(data.nameMatchScore >= 0.85);
  });

  test('KYC-03: DigiLocker e-KYC flow captures ONLY last 4 digits of Aadhaar (Privacy Guarantee)', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/v1/kyc/digilocker/start',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { consentGiven: true },
    });

    assert.strictEqual(res.statusCode, 200);
    const data = JSON.parse(res.body);
    assert.strictEqual(data.verified, true);
    assert.strictEqual(data.aadhaarLast4.length, 4);
    assert.ok(/^\d{4}$/.test(data.aadhaarLast4), 'Strictly 4 digits');
    assert.strictEqual((data as any).fullAadhaar, undefined, 'Full Aadhaar must never exist');
  });

  test('VER-02 & VER-03: Auto-check engine computes risk score and routes to risk tier', async () => {
    // Create and fill application
    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { role: 'STUDIO' },
    });
    const appId = JSON.parse(startRes.body).application.id;

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step5_identity`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        panNumber: 'ABCPE1234F',
        panHolderName: 'Priya Sharma',
        gstinNumber: '27ABCPE1234F1Z5',
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step7_payout`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        payoutType: 'BANK',
        accountHolderName: 'Priya Sharma',
        bankAccountNumber: '987654321012',
        confirmBankAccountNumber: '987654321012',
        ifscCode: 'HDFC0001234',
      },
    });

    // Run auto checks
    const checkRes = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/auto-check`,
      headers: { authorization: `Bearer ${userToken}` },
    });

    assert.strictEqual(checkRes.statusCode, 200);
    const checkReport = JSON.parse(checkRes.body);
    assert.strictEqual(checkReport.riskTier, 'FAST_TRACK');
    assert.strictEqual(checkReport.allPassed, true);
    assert.strictEqual(checkReport.recommendedTrustLevel, 'L2');
    assert.ok(checkReport.checks.length >= 3);
  });

  test('KYC-11: Blacklisted entity flags application for Senior Review escalation', async () => {
    // Add mobile to blacklist
    memoryStore.blacklist.set('PHONE:9876543210', {
      id: 'bl_1',
      type: 'PHONE',
      value: '9876543210',
      reason: 'Known fraudulent impersonation',
      flaggedBy: 'risk_ops',
      createdAt: new Date(),
    });

    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { role: 'STUDIO' },
    });
    const appId = JSON.parse(startRes.body).application.id;

    const checkRes = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/auto-check`,
      headers: { authorization: `Bearer ${userToken}` },
    });

    assert.strictEqual(checkRes.statusCode, 200);
    const report = JSON.parse(checkRes.body);
    assert.strictEqual(report.riskTier, 'SENIOR_REVIEW');
    assert.ok(report.flags.includes('BLACKLIST_MATCH_CRITICAL'));
    assert.ok(report.riskScore >= 80);
  });

  test('T10: GST becomes inactive at monthly re-check -> studio demoted to L1 and restricted from buying leads', async () => {
    // Create studio organisation at Trust Level L2 (Verified)
    const orgId = 'org_studio_verified_1';
    memoryStore.organisations.set(orgId, {
      id: orgId,
      ownerUserId: userId,
      type: 'STUDIO',
      legalName: 'Elysian Studio LLP',
      displayName: 'Elysian Studio',
      slug: 'elysian-studio',
      panNumber: 'ABCDE1234F',
      gstin: '27ABCDE1234F1INACT', // Configured to simulate inactive status!
      city: 'Mumbai',
      state: 'Maharashtra',
      status: 'APPROVED',
      trustLevel: 'L2', // Currently L2 Verified
      visibility: 'PUBLIC',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Run Monthly GST Re-check Cron (KYC-10, T10)
    const cronRes = await app.inject({
      method: 'POST',
      url: '/v1/cron/monthly-gst-recheck',
    });

    assert.strictEqual(cronRes.statusCode, 200);
    const cronData = JSON.parse(cronRes.body);
    assert.strictEqual(cronData.auditedCount, 1);
    assert.strictEqual(cronData.restrictedCount, 1);
    assert.strictEqual(cronData.restrictedStudios[0], orgId);

    // Verify studio trust level was demoted from L2 to L1 (T10)
    const updatedOrg = memoryStore.organisations.get(orgId);
    assert.strictEqual(updatedOrg?.trustLevel, 'L1', 'Studio demoted from L2 to L1');

    // Verify audit record logged
    const auditRecord = memoryStore.auditLogs.find((l) => l.action === 'GST_INACTIVE_DEMOTION');
    assert.ok(auditRecord, 'GST inactive demotion event logged in audit log');
    assert.strictEqual(auditRecord?.afterJson.leadPurchasingAllowed, false);
  });

  test('KYC-12: Document view URL returns 5-minute signed link and logs view in audit log', async () => {
    // 1. Upload document
    const uploadRes = await app.inject({
      method: 'POST',
      url: '/v1/documents/upload',
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        ownerRefId: 'org_123',
        type: 'GST_PROOF',
        fileName: 'gst_certificate.pdf',
      },
    });

    assert.strictEqual(uploadRes.statusCode, 201);
    const docId = JSON.parse(uploadRes.body).document.id;

    // 2. Request view link
    const viewRes = await app.inject({
      method: 'GET',
      url: `/v1/documents/${docId}/view-url`,
      headers: { authorization: `Bearer ${userToken}` },
    });

    assert.strictEqual(viewRes.statusCode, 200);
    const viewData = JSON.parse(viewRes.body);
    assert.ok(viewData.signedUrl.includes('expires=300'));
    assert.strictEqual(viewData.expiresInSeconds, 300);

    // 3. Verify view was audited (KYC-12: every view logged)
    const viewAudit = memoryStore.auditLogs.find((l) => l.action === 'DOCUMENT_VIEWED' && l.entityId === docId);
    assert.ok(viewAudit, 'Document view was recorded in audit log');
  });
});
