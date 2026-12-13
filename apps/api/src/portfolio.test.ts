import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { buildApp } from './app';
import { memoryStore } from './services/store';

describe('Portfolio & Catalogue API (PRO-02..11, Acceptance Tests T5 & T6)', () => {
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

  test('PRO-03 & PRO-04: Signed upload URL & image pipeline processing with variants', async () => {
    // 1. Request presigned upload URL
    const signRes = await app.inject({
      method: 'POST',
      url: '/v1/uploads/sign',
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        fileName: 'penthouse-living.webp',
        mimeType: 'image/webp',
        sizeBytes: 2500000, // 2.5 MB
      },
    });

    assert.strictEqual(signRes.statusCode, 200);
    const signData = JSON.parse(signRes.body);
    assert.ok(signData.uploadUrl.includes('signature=mock_sig_valid_5m'));
    assert.ok(signData.publicUrl.includes('https://media.piqqe.com/uploads/'));

    // 2. Process image pipeline (EXIF GPS strip, virus scan, responsive variants)
    const procRes = await app.inject({
      method: 'POST',
      url: '/v1/uploads/process',
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        assetId: signData.assetId,
        url: signData.publicUrl,
        width: 1920,
        height: 1080,
      },
    });

    assert.strictEqual(procRes.statusCode, 200);
    const procData = JSON.parse(procRes.body);
    assert.strictEqual(procData.isHighRes, true); // 1920 >= 1200px (T6)
    assert.strictEqual(procData.virusScanPassed, true);
    assert.strictEqual(procData.exifGpsStripped, true);
    assert.ok(procData.phash.length > 0);
    assert.ok(procData.variants.w1600);
    assert.ok(procData.variants.w800);
    assert.ok(procData.variants.w320);
    assert.ok(procData.variants.blurDataUrl);
  });

  test('T6: Image smaller than 1200 px is flagged with isHighRes=false', async () => {
    const lowRes = await app.inject({
      method: 'POST',
      url: '/v1/uploads/process',
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        url: 'https://media.piqqe.com/uploads/thumb.jpg',
        width: 800,
        height: 600,
      },
    });

    assert.strictEqual(lowRes.statusCode, 200);
    const lowData = JSON.parse(lowRes.body);
    assert.strictEqual(lowData.isHighRes, false, 'Image < 1200px flagged as not high-res');
  });

  test('T5: Studio portfolio with only 2 projects blocks submit with exact missing message', async () => {
    // 1. Create application
    const appRes = await app.inject({
      method: 'POST',
      url: '/v1/applications',
      headers: { authorization: `Bearer ${userToken}` },
      payload: { role: 'STUDIO' },
    });
    const appId = JSON.parse(appRes.body).application.id;

    // Fill other required steps
    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step2_org`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        entityType: 'ORGANISATION',
        legalName: 'Test Studio LLP',
        displayName: 'Test Studio',
        slug: 'test-studio',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        registeredAddress: '101 Floor',
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step3_details`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        tagline: 'Modern luxury interior spaces',
        about: 'We are a boutique residential design studio specializing in modern penthouses and luxury turnkey apartments in Mumbai.',
        foundedYear: 2020,
        yearsExperience: 5,
        teamSize: 8,
        specialties: ['Luxury Residential'],
        styles: ['Contemporary Luxury'],
        languages: ['English'],
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step5_identity`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        panNumber: 'ABCDE1234F',
        panHolderName: 'Priya Sharma',
        gstinNumber: '27ABCDE1234F1Z5',
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step7_payout`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        payoutType: 'BANK',
        accountHolderName: 'Test Studio LLP',
        bankAccountNumber: '123456789012',
        confirmBankAccountNumber: '123456789012',
        ifscCode: 'HDFC0001234',
      },
    });

    await app.inject({
      method: 'PUT',
      url: `/v1/applications/${appId}/steps/step8_preferences`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        serviceCities: ['Mumbai'],
        budgetBands: ['₹35L - ₹75L (Luxury)'],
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

    const highResPhoto = {
      url: 'https://media.piqqe.com/photo1.webp',
      width: 1920,
      height: 1080,
      isCover: true,
      sizeBytes: 1500000,
    };

    // Add Project 1
    await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/projects`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        title: 'Project One',
        type: 'RESIDENTIAL',
        city: 'Mumbai',
        year: 2023,
        scope: 'Full Interior',
        description: 'Luxury residential 3BHK flat in Worli with customized Italian marble and mood lighting.',
        images: [highResPhoto, highResPhoto, highResPhoto, highResPhoto],
      },
    });

    // Add Project 2
    await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/projects`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        title: 'Project Two',
        type: 'RESIDENTIAL',
        city: 'Mumbai',
        year: 2024,
        scope: 'Turnkey Execution',
        description: 'Minimalist penthouse designed with Japandi aesthetics and sustainable wood finishes.',
        images: [highResPhoto, highResPhoto, highResPhoto, highResPhoto],
      },
    });

    // Attempt to submit with only 2 projects (T5)
    const submitRes = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/submit`,
      headers: { authorization: `Bearer ${userToken}` },
    });

    assert.strictEqual(submitRes.statusCode, 400);
    const submitData = JSON.parse(submitRes.body);
    assert.strictEqual(submitData.success, false);
    assert.match(submitData.error, /requires at least 3 completed projects. Please add 1 more project/);

    // Add Project 3
    await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/projects`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: {
        title: 'Project Three',
        type: 'COMMERCIAL',
        city: 'Mumbai',
        year: 2024,
        scope: 'Boutique Office',
        description: 'Modern open-plan design studio for a financial boutique firm in BKC Mumbai.',
        images: [highResPhoto, highResPhoto, highResPhoto, highResPhoto],
      },
    });

    // Submit now succeeds with 3 projects!
    const validSubmitRes = await app.inject({
      method: 'POST',
      url: `/v1/applications/${appId}/submit`,
      headers: { authorization: `Bearer ${userToken}` },
    });

    assert.strictEqual(validSubmitRes.statusCode, 200);
    const validData = JSON.parse(validSubmitRes.body);
    assert.strictEqual(validData.success, true);
    assert.strictEqual(validData.application.status, 'SUBMITTED');
  });

  test('PRO-11: Supplier bulk CSV import (180 imported, 20 errors report)', async () => {
    const orgId = 'org_supplier_demo';
    memoryStore.organisations.set(orgId, {
      id: orgId,
      ownerUserId: userId,
      type: 'SUPPLIER',
      legalName: 'Marble Exotica LLP',
      displayName: 'Marble Exotica',
      slug: 'marble-exotica',
      city: 'Mumbai',
      state: 'Maharashtra',
      status: 'DRAFT',
      trustLevel: 'L0',
      visibility: 'HIDDEN',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Build CSV with 200 rows: 180 valid, 20 with priceMin > priceMax
    const rows = ['Name,Brand,Category,Unit,PriceMin,PriceMax,MOQ,LeadTimeDays,ImageUrl'];
    for (let i = 1; i <= 180; i++) {
      rows.push(`Product ${i},BrandEx,Italian Marble & Granite,SQFT,300,500,10,7,https://piqqe.com/prod.webp`);
    }
    for (let j = 1; j <= 20; j++) {
      // Inverted price error: 800 > 200
      rows.push(`Invalid Product ${j},BrandBad,Italian Marble & Granite,SQFT,800,200,10,7,https://piqqe.com/bad.webp`);
    }
    const csvContent = rows.join('\n');

    const importRes = await app.inject({
      method: 'POST',
      url: `/v1/organisations/${orgId}/catalogue/csv-import`,
      headers: { authorization: `Bearer ${userToken}` },
      payload: { csvContent },
    });

    assert.strictEqual(importRes.statusCode, 200);
    const report = JSON.parse(importRes.body);
    assert.strictEqual(report.totalRows, 200);
    assert.strictEqual(report.importedCount, 180);
    assert.strictEqual(report.errorCount, 20);
    assert.strictEqual(report.errors.length, 20);
    assert.ok(report.errorCsvContent, 'Downloadable error CSV is generated');
    assert.ok(report.errorCsvContent.includes('RowNumber,ErrorReason'));

    // Check catalogue list
    const listRes = await app.inject({
      method: 'GET',
      url: `/v1/organisations/${orgId}/catalogue`,
    });
    assert.strictEqual(listRes.statusCode, 200);
    const listData = JSON.parse(listRes.body);
    assert.strictEqual(listData.totalCount, 180);
  });
});
