import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert';
import { buildApp } from './app';
import { memoryStore } from './services/store';

describe('Public Profiles & Directory (PUB-01..05, Privacy Masking SEC-03)', () => {
  const app = buildApp();
  let ownerUserId: string;

  beforeEach(async () => {
    memoryStore.reset();

    // Authenticate studio owner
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
    ownerUserId = data.user.id;

    // Seed approved Studio organization
    const orgId = 'org_elysian_mumbai';
    memoryStore.organisations.set(orgId, {
      id: orgId,
      ownerUserId,
      type: 'STUDIO',
      legalName: 'Elysian Interior Architecture LLP',
      displayName: 'Elysian Interior Architecture',
      slug: 'elysian-studio',
      panNumber: 'ABCPE1234F',
      gstin: '27ABCPE1234F1Z5',
      city: 'Mumbai',
      state: 'Maharashtra',
      status: 'APPROVED',
      trustLevel: 'L2',
      visibility: 'PUBLIC',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    memoryStore.organisationsBySlug.set('elysian-studio', orgId);

    // Add portfolio project
    const projId = 'proj_bayview';
    memoryStore.portfolioProjects.set(projId, {
      id: projId,
      applicationId: 'app_mock',
      userId: ownerUserId,
      title: 'The Bayview Penthouse',
      type: 'Luxury Residential',
      city: 'Mumbai',
      year: 2024,
      scope: 'Turnkey Architectural Overhaul',
      description: 'Expansive penthouse renovation overlooking Marine Drive.',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6',
          width: 1600,
          height: 1067,
          isCover: true,
          sizeBytes: 450000,
        },
      ],
      createdAt: new Date(),
    });
  });

  test('PUB-01..04: Public profile returns organization details, badges, and projects', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/v1/public/studios/elysian-studio',
    });

    assert.strictEqual(res.statusCode, 200);
    const data = JSON.parse(res.body);

    assert.strictEqual(data.organisation.displayName, 'Elysian Interior Architecture');
    assert.strictEqual(data.organisation.trustLevel, 'L2');
    assert.strictEqual(data.organisation.city, 'Mumbai');

    // Verify badges
    assert.ok(data.badges.length >= 4);
    assert.ok(data.badges.some((b: any) => b.label.includes('L2 Business Verified')));
    assert.ok(data.badges.some((b: any) => b.label.includes('GST Active')));

    // Verify projects
    assert.strictEqual(data.projects.length, 1);
    assert.strictEqual(data.projects[0].title, 'The Bayview Penthouse');
  });

  test('PUB-03 & SEC-03: Strict contact masking prevents raw phone and email leakage', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/v1/public/studios/elysian-studio',
    });

    assert.strictEqual(res.statusCode, 200);
    const data = JSON.parse(res.body);

    // Raw mobile was 9876543210
    assert.strictEqual(data.maskedContact.phone, '+91 98*****210');
    assert.doesNotMatch(res.body, /"9876543210"/, 'Raw 10-digit mobile must NEVER appear in public response');
  });

  test('PUB-04: Unapproved or hidden profile returns 404', async () => {
    // Add draft unapproved organisation
    const draftId = 'org_draft';
    memoryStore.organisations.set(draftId, {
      id: draftId,
      ownerUserId,
      type: 'STUDIO',
      legalName: 'Draft Design',
      displayName: 'Draft Design',
      slug: 'draft-design',
      city: 'Delhi',
      state: 'Delhi',
      status: 'IN_REVIEW', // Not approved yet
      trustLevel: 'L0',
      visibility: 'HIDDEN',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    memoryStore.organisationsBySlug.set('draft-design', draftId);

    const res = await app.inject({
      method: 'GET',
      url: '/v1/public/studios/draft-design',
    });

    assert.strictEqual(res.statusCode, 404);
  });

  test('PUB-05: Directory search filters verified professionals by role and city', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/v1/public/directory?role=STUDIO&city=Mumbai',
    });

    assert.strictEqual(res.statusCode, 200);
    const data = JSON.parse(res.body);
    assert.strictEqual(data.count, 1);
    assert.strictEqual(data.directory[0].slug, 'elysian-studio');
    assert.strictEqual(data.directory[0].city, 'Mumbai');
  });
});
