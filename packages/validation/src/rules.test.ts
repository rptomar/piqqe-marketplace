import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  mobileSchema,
  otpSchema,
  emailSchema,
  panSchema,
  gstinSchema,
  validateGstinMatchesPan,
  containsContactInfo,
} from './rules';

describe('Validation Rules Package', () => {
  test('Mobile validation: accepts valid 10 digits starting 6-9, strips +91', () => {
    assert.strictEqual(mobileSchema.parse('+91 98765 43210'), '9876543210');
    assert.strictEqual(mobileSchema.parse('8123456789'), '8123456789');
    assert.throws(() => mobileSchema.parse('5123456789'), /Enter a valid 10-digit mobile number/);
    assert.throws(() => mobileSchema.parse('98765'), /Enter a valid 10-digit mobile number/);
  });

  test('OTP validation: 6 digits required', () => {
    assert.strictEqual(otpSchema.parse('123456'), '123456');
    assert.throws(() => otpSchema.parse('12345'), /Enter a valid 6-digit OTP code/);
    assert.throws(() => otpSchema.parse('abcdef'), /Enter a valid 6-digit OTP code/);
  });

  test('Email validation: RFC valid, blocks disposable domains', () => {
    assert.strictEqual(emailSchema.parse('designer@studiopiqqe.com'), 'designer@studiopiqqe.com');
    assert.throws(() => emailSchema.parse('spammer@mailinator.com'), /Disposable email addresses are not permitted/);
    assert.throws(() => emailSchema.parse('not-an-email'), /Please enter a valid email address/);
  });

  test('PAN & GSTIN matching: validates embedded PAN inside GSTIN', () => {
    const validPan = 'ABCDE1234F';
    const matchingGstin = '27ABCDE1234F1Z5';
    const mismatchGstin = '27XYZAB9999K1Z5';

    assert.strictEqual(panSchema.parse('abcde1234f'), 'ABCDE1234F');
    assert.strictEqual(gstinSchema.parse(matchingGstin), matchingGstin);
    assert.strictEqual(validateGstinMatchesPan(matchingGstin, validPan), true);
    assert.strictEqual(validateGstinMatchesPan(mismatchGstin, validPan), false);
  });

  test('Content moderation: blocks phone numbers, emails, and links in public bios', () => {
    assert.strictEqual(containsContactInfo('Call me at 9876543210 for quotes'), true);
    assert.strictEqual(containsContactInfo('Contact us at info@mybrand.com'), true);
    assert.strictEqual(containsContactInfo('Visit our website www.luxurystudio.in'), true);
    assert.strictEqual(containsContactInfo('Award-winning interior design studio with 12 years of luxury residential projects.'), false);
  });
});
