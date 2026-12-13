import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { buildApp } from './app';
import { memoryStore } from './services/store';

describe('Application & Wizard Engine (ORG-02, ORG-04, WIZ-01..05, Acceptance Tests T3 & T4)', () => {
  const app = buildApp();
  let userToken: string;
  let userId: string;

  beforeEach(async () => {
    memoryStore.reset();

    // Create authenticated user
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

  test('WIZ-01 / ORG-01: Start onboarding application and retrieve wizard config', async () => {
    // 1. Get wizard config
    const configRes = await app.inject({
      method: 'GET',
      url: '/v1/config/wizard',
    });
    assert.strictEqual(configRes.statusCode, 200);
    const configData = JSON.parse(configRes.body);
    assert.ok(configData.taxonomies.specialties.length > 0);
    assert.ok(configData.roleStepRequirements.STUDIO);

    // 2. Start application for STUDIO
    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { role: 'STUDIO', entityType: 'ORGANISATION' },
    });
    assert.strictEqual(startRes.statusCode, 200);
    const startData = JSON.parse(startRes.body);
    assert.strictEqual(startData.application.role, 'STUDIO');
    assert.strictEqual(startData.application.status, 'DRAFT');
    assert.strictEqual(startData.profileStrength.score, 0);
  });

  test('T3: Studio enters GSTIN whose embedded PAN differs from entered PAN -> mismatch error', async () => {
    // 1. Start application
    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { role: 'STUDIO' },
    });
    const appId = JSON.parse(startRes.body).application.id;

    // 2. Save Step 5 with mismatching PAN and GSTIN
    const saveRes = await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step5_identity`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        panNumber: 'ABCDE1234F',
        panHolderName: 'Priya Sharma',
        gstinNumber: '27XYZAB9999K1Z5', // mismatching PAN!
      },
    });

    assert.strictEqual(saveRes.statusCode, 422);
    const saveData = JSON.parse(saveRes.body);
    assert.strictEqual(saveData.success, false);
    assert.ok(saveData.validationError.gstinNumber);
    assert.strictEqual(saveData.validationError.gstinNumber[0], 'This GST number does not match your PAN');
  });

  test('T4: Second studio entering an already registered GSTIN is blocked with duplicate alert', async () => {
    // First user starts app and registers GSTIN
    const app1Res = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { role: 'STUDIO' },
    });
    const app1Id = JSON.parse(app1Res.body).application.id;

    // Save org identity first
    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${app1Id}/steps/step2_org`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        entityType: 'ORGANISATION',
        legalName: 'First Studio LLP',
        displayName: 'First Studio',
        slug: 'first-studio',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        registeredAddress: '101 Floor, Mumbai',
      },
    });

    // Save identity with valid GSTIN
    const validGstin = '27ABCDE1234F1Z5';
    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${app1Id}/steps/step5_identity`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        panNumber: 'ABCDE1234F',
        panHolderName: 'Priya Sharma',
        gstinNumber: validGstin,
      },
    });

    // Create second user
    const req2 = await app.inject({ method: 'POST', url: '/v1/auth/otp/request', payload: { mobile: '9123456789' } });
    const otp2 = JSON.parse(req2.body).testOtp;
    const ver2 = await app.inject({ method: 'POST', url: '/v1/auth/otp/verify', payload: { mobile: '9123456789', otp: otp2 } });
    const user2Token = JSON.parse(ver2.body).tokens.accessToken;

    const app2Res = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${user2Token}` },
      payload: { role: 'STUDIO' },
    });
    const app2Id = JSON.parse(app2Res.body).application.id;

    // Second user attempts to enter the same GSTIN (T4)
    const duplicateRes = await app.inject({
      method: 'PUT',
      url: `/v1/applications/${app2Id}/steps/step5_identity`,
      headers: { authorization: `Bearer ${user2Token}` },
      payload: {
        panNumber: 'ABCDE1234F',
        panHolderName: 'Second Owner',
        gstinNumber: validGstin,
      },
    });

    assert.strictEqual(duplicateRes.statusCode, 422);
    const dupData = JSON.parse(duplicateRes.body);
    assert.strictEqual(dupData.success, false);
    assert.ok(dupData.validationError.gstinNumber);
    assert.match(dupData.validationError.gstinNumber[0], /already registered to an existing organization/);

    // Verify duplicate audit log created
    const dupAudit = memoryStore.auditLogs.find((l) => l.action === 'DUPLICATE_GSTIN_ATTEMPT');
    assert.ok(dupAudit, 'Admin duplicate alert logged in audit log');
  });

  test('WIZ-04: Step gating prevents submission until all required steps are completed', async () => {
    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { role: 'STUDIO' },
    });
    const appId = JSON.parse(startRes.body).application.id;

    // Attempt to submit empty draft -> rejected
    const earlySubmitRes = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/submit`,
      headers: { authorization: `Bearer ${userToken}` },
    });
    assert.strictEqual(earlySubmitRes.statusCode, 400);
    const earlyData = JSON.parse(earlySubmitRes.body);
    assert.strictEqual(earlyData.success, false);
    assert.ok(earlyData.missingSteps.length > 0);

    // Complete all required steps
    const validPan = 'ABCDE1234F';
    const validGstin = '27ABCDE1234F1Z5';

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step2_org`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        entityType: 'ORGANISATION',
        legalName: 'Elysian Interior Studio LLP',
        displayName: 'Elysian Studio',
        slug: 'elysian-studio-mumbai',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
        registeredAddress: 'Level 4, High Street Phoenix',
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step3_details`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        tagline: 'Contemporary luxury interiors crafted with timeless precision.',
        about: 'Elysian Studio is an award-winning boutique architectural and spatial design studio founded in Mumbai with over 50 completed residential and penthouse projects across India.',
        foundedYear: 2018,
        yearsExperience: 8,
        teamSize: 12,
        specialties: ['Luxury Residential', 'Bespoke Penthouse Interiors'],
        styles: ['Contemporary Luxury', 'Modern Minimalist'],
        languages: ['English', 'Hindi'],
      },
    });

    const highResPhoto = {
      url: 'https://media.piqqe.com/photo.webp',
      width: 1920,
      height: 1080,
      isCover: true,
      sizeBytes: 1000000,
    };

    for (let p = 1; p <= 3; p++) {
      await app.inject({
        method: 'POST',
        url: `/v1/applications/${appId}/projects`,
        headers: { authorization: `Bearer ${userToken}` },
        payload: {
          title: `Project ${p}`,
          type: 'RESIDENTIAL',
          city: 'Mumbai',
          year: 2024,
          scope: 'Turnkey Luxury Interior',
          description: 'Contemporary residential apartment crafted with high-end materials and custom finishes.',
          images: [highResPhoto, highResPhoto, highResPhoto, highResPhoto],
        },
      });
    }

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step5_identity`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        panNumber: validPan,
        panHolderName: 'Priya Sharma',
        gstinNumber: validGstin,
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step7_payout`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        payoutType: 'BANK',
        accountHolderName: 'Elysian Interior Studio LLP',
        bankAccountNumber: '987654321012',
        confirmBankAccountNumber: '987654321012',
        ifscCode: 'HDFC0001234',
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step8_preferences`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        serviceCities: ['Mumbai', 'Pune', 'Goa'],
        budgetBands: ['₹35L - ₹75L (Luxury)', '₹75L+ (Ultra Luxury)'],
        dailyLeadCap: 5,
        maxActiveProjects: 8,
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step10_agreements`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        acceptTerms: true,
        acceptKycProcessing: true,
        acceptPrivacyPolicy: true,
      },
    });

    // Submit now that all required steps are filled
    const submitRes = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/submit`,
      headers: { authorization: `Bearer ${userToken}` },
    });

    assert.strictEqual(submitRes.statusCode, 200);
    const submitData = JSON.parse(submitRes.body);
    assert.strictEqual(submitData.success, true);
    assert.strictEqual(submitData.application.status, 'SUBMITTED');
    assert.ok(submitData.application.submittedAt);
    assert.ok(submitData.application.slaDueAt);
  });
});
