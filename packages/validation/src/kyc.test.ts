import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  calculateNameSimilarity,
  getPanEntityType,
  validatePanEntityMatch,
  digiLockerVerificationSchema,
} from './kyc';

describe('KYC Matching Engine & Aadhaar Privacy (KYC-01, KYC-03, KYC-06)', () => {
  test('KYC-01 & KYC-06: Name similarity matching >= 85%', () => {
    // Exact match -> 100%
    assert.strictEqual(calculateNameSimilarity('Priya Sharma', 'Priya Sharma'), 1.0);

    // Minor typo / middle initial -> >= 85%
    const initialMatch = calculateNameSimilarity('Priya Sharma', 'Priya K Sharma');
    assert.ok(initialMatch >= 0.85, `Expected >= 0.85, got ${initialMatch}`);

    // Company legal suffix variation -> >= 85%
    const orgMatch = calculateNameSimilarity('Elysian Studios LLP', 'Elysian Studios');
    assert.ok(orgMatch >= 0.85, `Expected >= 0.85, got ${orgMatch}`);

    // Completely different name -> < 50%
    const mismatch = calculateNameSimilarity('Priya Sharma', 'Vikram Malhotra');
    assert.ok(mismatch < 0.5, `Expected < 0.5, got ${mismatch}`);
  });

  test('KYC-01: 4th character of PAN represents entity type correctly', () => {
    // 'P' for Individual/Person
    assert.strictEqual(getPanEntityType('ABCPE1234F'), 'INDIVIDUAL');
    assert.strictEqual(validatePanEntityMatch('ABCPE1234F', 'INDIVIDUAL'), true);

    // 'C' for Company
    assert.strictEqual(getPanEntityType('ABCDE1234F'), 'UNKNOWN'); // 'D' is unknown
    assert.strictEqual(getPanEntityType('ABCCE1234F'), 'COMPANY');

    // 'F' for Firm / LLP
    assert.strictEqual(getPanEntityType('ABCFE1234F'), 'FIRM');
    assert.strictEqual(validatePanEntityMatch('ABCFE1234F', 'ORGANISATION'), true);
  });

  test('KYC-03: DigiLocker e-KYC strictly blocks full Aadhaar numbers and captures only last 4 digits', () => {
    // Valid 4-digit reference -> pass
    const validConsent = {
      requestId: 'req_dl_102',
      referenceId: 'dl_ref_98982',
      status: 'SUCCESS' as const,
      holderName: 'Priya Sharma',
      aadhaarLast4: '4321',
      addressState: 'Maharashtra',
      verifiedAt: new Date().toISOString(),
    };
    assert.strictEqual(digiLockerVerificationSchema.safeParse(validConsent).success, true);

    // Full 12-digit Aadhaar number -> hard error (critical privacy requirement KYC-03)
    const illegalAadhaar = {
      ...validConsent,
      aadhaarLast4: '123456789012',
    };
    assert.strictEqual(digiLockerVerificationSchema.safeParse(illegalAadhaar).success, false);
  });
});
