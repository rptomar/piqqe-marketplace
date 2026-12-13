import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  stepIdentitySchema,
  stepOrgSchema,
  calculateProfileStrength,
  ROLE_STEP_REQUIREMENTS,
} from './wizard';

describe('Wizard Validation & Strength Scoring (ORG-02, KYC-01/02, WIZ-02)', () => {
  test('T3: Embedded PAN inside GSTIN must match PAN', () => {
    // Matching PAN + GSTIN
    const validData = {
      panNumber: 'ABCDE1234F',
      panHolderName: 'Priya Sharma',
      gstinNumber: '27ABCDE1234F1Z5',
    };
    const validResult = stepIdentitySchema.safeParse(validData);
    assert.strictEqual(validResult.success, true);

    // Mismatched PAN + GSTIN (T3)
    const mismatchData = {
      panNumber: 'ABCDE1234F',
      panHolderName: 'Priya Sharma',
      gstinNumber: '27XYZAB9999K1Z5',
    };
    const mismatchResult = stepIdentitySchema.safeParse(mismatchData);
    assert.strictEqual(mismatchResult.success, false);
    if (!mismatchResult.success) {
      const gstinErrors = mismatchResult.error.flatten().fieldErrors.gstinNumber;
      assert.ok(gstinErrors && gstinErrors.length > 0);
      assert.strictEqual(gstinErrors[0], 'This GST number does not match your PAN');
    }
  });

  test('ORG-02: Organization slug validation and reserved slug block', () => {
    const validOrg = {
      entityType: 'ORGANISATION' as const,
      legalName: 'Studio Studio Design LLP',
      displayName: 'Studio Studio',
      slug: 'studio-studio-mumbai',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      registeredAddress: '101 Lotus Business Park, Andheri West',
    };
    assert.strictEqual(stepOrgSchema.safeParse(validOrg).success, true);

    // Reserved slug
    const reservedOrg = { ...validOrg, slug: 'admin' };
    assert.strictEqual(stepOrgSchema.safeParse(reservedOrg).success, false);

    // Name with URL
    const urlOrg = { ...validOrg, legalName: 'Studio www.mysite.com' };
    assert.strictEqual(stepOrgSchema.safeParse(urlOrg).success, false);
  });

  test('WIZ-02: Profile strength calculation and next best action', () => {
    const role = 'STUDIO';
    
    // Empty data -> 0%
    const emptyResult = calculateProfileStrength(role, {});
    assert.strictEqual(emptyResult.score, 0);
    assert.match(emptyResult.nextBestAction, /Complete business & registered address/);

    // With step 2 and step 5 completed
    const partialResult = calculateProfileStrength(role, {
      step2_org: { legalName: 'Demo Studio' },
      step5_identity: { panNumber: 'ABCDE1234F' },
    });
    assert.ok(partialResult.score > 0 && partialResult.score < 100);
    assert.strictEqual(partialResult.completedSteps.includes('step2_org'), true);
    assert.strictEqual(partialResult.completedSteps.includes('step5_identity'), true);

    // All steps completed -> 100%
    const fullResult = calculateProfileStrength(role, {
      step2_org: { done: true },
      step3_details: { done: true },
      step4_portfolio: { done: true },
      step5_identity: { done: true },
      step6_references: { done: true },
      step7_payout: { done: true },
      step8_preferences: { done: true },
      step10_agreements: { done: true },
    });
    assert.strictEqual(fullResult.score, 100);
    assert.strictEqual(fullResult.nextBestAction, 'All steps complete. Submit for verification!');
  });
});
