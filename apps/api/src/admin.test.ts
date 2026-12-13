import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { buildApp } from './app';
import { memoryStore } from './services/store';
import { REJECTION_REASON_LABELS } from '@piqqe/validation';

describe('Admin Console, Queue & Team Permissions (Milestone 5, Acceptance Tests T7, T8, T9)', () => {
  const app = buildApp();
  let userA_Token: string;
  let userA_Id: string;
  let userB_Token: string;
  let userB_Id: string;

  beforeEach(async () => {
    memoryStore.reset();

    // User A (Org A owner)
    const reqA = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/request',
      payload: { mobile: '9876543210' },
    });
    const otpA = JSON.parse(reqA.body).testOtp;
    const verifyA = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/verify',
      payload: { mobile: '9876543210', otp: otpA },
    });
    const dataA = JSON.parse(verifyA.body);
    userA_Token = dataA.tokens.accessToken;
    userA_Id = dataA.user.id;

    // User B (Org B owner)
    const reqB = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/request',
      payload: { mobile: '9876543211' },
    });
    const otpB = JSON.parse(reqB.body).testOtp;
    const verifyB = await app.inject({
      method: 'POST',
      url: '/v1/auth/otp/verify',
      payload: { mobile: '9876543211', otp: otpB },
    });
    const dataB = JSON.parse(verifyB.body);
    userB_Token = dataB.tokens.accessToken;
    userB_Id = dataB.user.id;
  });

  test('T7: Reviewer rejects with reason code -> member sees exact reason, appeals once; second appeal is blocked', async () => {
    // 1. User A starts application
    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userA_Token}` },
      payload: { role: 'STUDIO' },
    });
    const appId = JSON.parse(startRes.body).application.id;

    // Fill minimum details and submit
    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step3_details`,
      headers: { authorization: `Bearer ${userA_Token}` },
      payload: {
        displayName: 'Atelier Luxe',
        tagline: 'Modern contemporary interiors',
        city: 'Mumbai',
        yearsOfExperience: 6,
        teamSize: 10,
        foundedYear: 2018,
        languages: ['English', 'Hindi'],
      },
    });

    // 2. Staff reviewer reviews application and issues REJECTION with reason code NAME_MISMATCH
    const rejectRes = await app.inject({
      method: 'POST',
      url: `/v1/admin/applications/${appId}/decision`,
      headers: { 'x-staff-id': 'staff_ops_01' },
      payload: {
        action: 'REJECT',
        reasonCode: 'NAME_MISMATCH',
        reviewerNotes: 'Entered studio name Atelier Luxe does not match the proprietor PAN name',
      },
    });

    assert.strictEqual(rejectRes.statusCode, 200);
    const rejectData = JSON.parse(rejectRes.body);
    assert.strictEqual(rejectData.application.status, 'REJECTED');
    assert.strictEqual(rejectData.application.rejectionCode, 'NAME_MISMATCH');

    // 3. Member logs in and checks application status - sees exact plain-language reason
    const checkAppRes = await app.inject({
      method: 'GET',
      url: `/v1/applications/${appId}`,
      headers: { authorization: `Bearer ${userA_Token}` },
    });
    assert.strictEqual(checkAppRes.statusCode, 200);
    const appData = JSON.parse(checkAppRes.body).application;
    assert.strictEqual(appData.status, 'REJECTED');
    assert.strictEqual(appData.rejectionCode, 'NAME_MISMATCH');
    assert.strictEqual(REJECTION_REASON_LABELS[appData.rejectionCode as 'NAME_MISMATCH'].title, 'Name Mismatch on Identity / Bank Documents');

    // 4. Member submits 1st Appeal
    const appealRes1 = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/appeal`,
      headers: { authorization: `Bearer ${userA_Token}` },
      payload: {
        appealReason: 'We operate as a sole proprietorship under the trade name Atelier Luxe while the legal PAN is in the owner name.',
      },
    });

    assert.strictEqual(appealRes1.statusCode, 200);
    const appealData1 = JSON.parse(appealRes1.body);
    assert.strictEqual(appealData1.success, true);
    assert.strictEqual(appealData1.application.status, 'IN_REVIEW');
    assert.strictEqual(appealData1.application.appealCount, 1);

    // 5. If rejected again, attempt to submit a 2nd appeal must be strictly BLOCKED (T7)
    await app.inject({
      method: 'POST',
      url: `/v1/admin/applications/${appId}/decision`,
      headers: { 'x-staff-id': 'staff_senior_01' },
      payload: {
        action: 'REJECT',
        reasonCode: 'NAME_MISMATCH',
        reviewerNotes: 'Sole proprietorship trade certificate still missing',
      },
    });

    const appealRes2 = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/appeal`,
      headers: { authorization: `Bearer ${userA_Token}` },
      payload: {
        appealReason: 'Second appeal attempt should be prohibited.',
      },
    });

    assert.strictEqual(appealRes2.statusCode, 400);
    const appealData2 = JSON.parse(appealRes2.body);
    assert.match(appealData2.error, /Only one appeal is permitted/);
  });

  test('T8: Cross-tenant isolation - Member of Org A requesting Org B record is blocked with 403 Forbidden and attempt logged', async () => {
    // 1. Create Org A for User A
    const orgA_id = 'org_alpha_mumbai';
    memoryStore.organisations.set(orgA_id, {
      id: orgA_id,
      ownerUserId: userA_Id,
      type: 'STUDIO',
      legalName: 'Alpha Designs Studio LLP',
      displayName: 'Alpha Designs',
      slug: 'alpha-designs',
      city: 'Mumbai',
      state: 'Maharashtra',
      status: 'APPROVED',
      trustLevel: 'L2',
      visibility: 'PUBLIC',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // 2. Create Org B for User B
    const orgB_id = 'org_beta_delhi';
    memoryStore.organisations.set(orgB_id, {
      id: orgB_id,
      ownerUserId: userB_Id,
      type: 'STUDIO',
      legalName: 'Beta Interiors Private Limited',
      displayName: 'Beta Interiors',
      slug: 'beta-interiors',
      city: 'Delhi',
      state: 'Delhi',
      status: 'APPROVED',
      trustLevel: 'L2',
      visibility: 'PUBLIC',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // 3. User A legitimately accesses Org A members and wallet
    const allowedRes = await app.inject({
      method: 'GET',
      url: `/v1/organisations/${orgA_id}/members`,
      headers: { authorization: `Bearer ${userA_Token}` },
    });
    assert.strictEqual(allowedRes.statusCode, 200);

    // 4. User A attempts to view Org B members by tampering URL ID (Cross-Tenant Attack, T8)
    const blockedMembersRes = await app.inject({
      method: 'GET',
      url: `/v1/organisations/${orgB_id}/members`,
      headers: { authorization: `Bearer ${userA_Token}` },
    });
    assert.strictEqual(blockedMembersRes.statusCode, 403);
    const blockedData = JSON.parse(blockedMembersRes.body);
    assert.strictEqual(blockedData.code, 'FORBIDDEN_CROSS_TENANT_ACCESS');

    // 5. User A attempts to view Org B financial wallet & ledger
    const blockedWalletRes = await app.inject({
      method: 'GET',
      url: `/v1/organisations/${orgB_id}/wallet`,
      headers: { authorization: `Bearer ${userA_Token}` },
    });
    assert.strictEqual(blockedWalletRes.statusCode, 403);

    // 6. Verify security violation was logged to immutable Audit Trail (SEC-07, T8)
    const securityAudit = memoryStore.auditLogs.find(
      (log) => log.action === 'CROSS_TENANT_ACCESS_BLOCKED' && log.actorId === userA_Id
    );
    assert.ok(securityAudit, 'Security violation should be recorded in audit log');
    assert.strictEqual(securityAudit.entityId, orgB_id);
  });

  test('T9: Studio application approval -> wallet created, free lead credit added once, ledger updated', async () => {
    // 1. Start studio application
    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userA_Token}` },
      payload: { role: 'STUDIO' },
    });
    const appId = JSON.parse(startRes.body).application.id;

    // Create organisation associated with user A
    const orgId = 'org_studio_vogue';
    memoryStore.organisations.set(orgId, {
      id: orgId,
      ownerUserId: userA_Id,
      type: 'STUDIO',
      legalName: 'Studio Vogue Architects',
      displayName: 'Studio Vogue',
      slug: 'studio-vogue',
      city: 'Bengaluru',
      state: 'Karnataka',
      status: 'IN_REVIEW',
      trustLevel: 'L0',
      visibility: 'HIDDEN',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const appRecord = memoryStore.applications.get(appId)!;
    appRecord.organisationId = orgId;
    appRecord.status = 'IN_REVIEW';

    // 2. Reviewer approves application
    const approveRes = await app.inject({
      method: 'POST',
      url: `/v1/admin/applications/${appId}/decision`,
      headers: { 'x-staff-id': 'staff_ops_01' },
      payload: {
        action: 'APPROVE',
        trustLevel: 'L2',
        reviewerNotes: 'Verified all documents and portfolio. Welcome to Piqqe!',
      },
    });

    assert.strictEqual(approveRes.statusCode, 200);

    // 3. Verify Organisation updated to APPROVED and trustLevel L2
    const org = memoryStore.organisations.get(orgId)!;
    assert.strictEqual(org.status, 'APPROVED');
    assert.strictEqual(org.trustLevel, 'L2');
    assert.strictEqual(org.visibility, 'PUBLIC');

    // 4. Verify Wallet created and Free Lead Credit granted (PAY-06, Acceptance Test T9)
    const walletRes = await app.inject({
      method: 'GET',
      url: `/v1/organisations/${orgId}/wallet`,
      headers: { authorization: `Bearer ${userA_Token}` },
    });

    assert.strictEqual(walletRes.statusCode, 200);
    const walletData = JSON.parse(walletRes.body);
    assert.strictEqual(walletData.wallet.balanceCredits, 1, 'Studio should receive exactly 1 free lead credit');
    assert.strictEqual(walletData.wallet.hasFreeGrant, true);
    assert.strictEqual(walletData.ledger.length, 1);
    assert.strictEqual(walletData.ledger[0].category, 'FREE_GRANT');
    assert.strictEqual(walletData.ledger[0].amountCredits, 1);

    // 5. Verify welcome notification was queued (NOT-02)
    const welcomeNotif = memoryStore.notifications.find(
      (n) => n.userId === userA_Id && n.template === 'WELCOME_APPROVED'
    );
    assert.ok(welcomeNotif, 'Welcome notification should be queued');
  });

  test('ADM-02 & VER-05: Verification queue computes SLA remaining hours and flags escalated', async () => {
    // Application 1: Fresh submission (24h SLA on track)
    const app1Id = 'app_recent';
    memoryStore.applications.set(app1Id, {
      id: app1Id,
      userId: userA_Id,
      ownerType: 'ORGANISATION',
      role: 'STUDIO',
      status: 'SUBMITTED',
      stepData: { step3_details: { displayName: 'Recent Studio', city: 'Pune' } },
      completeness: 100,
      riskScore: 10,
      flags: [],
      appealCount: 0,
      submittedAt: new Date(Date.now() - 2 * 3600 * 1000), // 2 hours ago
      slaDueAt: new Date(Date.now() + 22 * 3600 * 1000), // 22 hours left
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Application 2: Old submission (22h elapsed -> only 2h remaining -> ESCALATED)
    const app2Id = 'app_urgent';
    memoryStore.applications.set(app2Id, {
      id: app2Id,
      userId: userB_Id,
      ownerType: 'ORGANISATION',
      role: 'STUDIO',
      status: 'IN_REVIEW',
      stepData: { step3_details: { displayName: 'Urgent Studio', city: 'Mumbai' } },
      completeness: 100,
      riskScore: 40,
      flags: [],
      appealCount: 0,
      submittedAt: new Date(Date.now() - 22 * 3600 * 1000), // 22 hours ago
      slaDueAt: new Date(Date.now() + 2 * 3600 * 1000), // 2 hours left
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const queueRes = await app.inject({
      method: 'GET',
      url: '/v1/admin/queue',
      headers: { 'x-staff-id': 'staff_ops_01' },
    });

    assert.strictEqual(queueRes.statusCode, 200);
    const { queue } = JSON.parse(queueRes.body);
    assert.strictEqual(queue.length, 2);

    // Escalated item should be prioritized to top of queue
    assert.strictEqual(queue[0].id, app2Id);
    assert.strictEqual(queue[0].slaStatus, 'ESCALATED');
    assert.ok(queue[0].slaRemainingHours <= 4);

    assert.strictEqual(queue[1].id, app1Id);
    assert.strictEqual(queue[1].slaStatus, 'ON_TRACK');
    assert.ok(queue[1].slaRemainingHours > 12);
  });

  test('ADM-05: Invite code generation, listing and role assignment', async () => {
    const createRes = await app.inject({
      method: 'POST',
      url: '/v1/admin/invites',
      headers: { 'x-staff-id': 'staff_admin_01' },
      payload: {
        code: 'SUMMER-DESIGN-2026',
        role: 'ARCHITECT',
        maxUses: 25,
        expiryDays: 60,
        fastTrack: true,
      },
    });

    assert.strictEqual(createRes.statusCode, 201);
    const invite = JSON.parse(createRes.body).invite;
    assert.strictEqual(invite.code, 'SUMMER-DESIGN-2026');
    assert.strictEqual(invite.role, 'ARCHITECT');
    assert.strictEqual(invite.fastTrack, true);

    const listRes = await app.inject({
      method: 'GET',
      url: '/v1/admin/invites',
      headers: { 'x-staff-id': 'staff_admin_01' },
    });

    assert.strictEqual(listRes.statusCode, 200);
    const { invites } = JSON.parse(listRes.body);
    assert.ok(invites.some((i: any) => i.code === 'SUMMER-DESIGN-2026'));
  });
});
