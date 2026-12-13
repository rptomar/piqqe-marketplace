import { z } from 'zod';

// List of common disposable email domains to block
export const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'sharklasers.com',
  'throwawaymail.com',
  'trashmail.com',
  'yopmail.com',
  'dispostable.com',
  'fakeinbox.com',
]);

// Reserved slugs that cannot be claimed by organisations or individuals
export const RESERVED_SLUGS = new Set([
  'admin',
  'api',
  'auth',
  'app',
  'support',
  'help',
  'dashboard',
  'settings',
  'profile',
  'billing',
  'pricing',
  'login',
  'signup',
  'verify',
  'wallet',
  'terms',
  'privacy',
  'directory',
  'marketplace',
]);

// Sanitizes mobile input (removes +91, 0 prefix, spaces, hyphens)
export function sanitizeMobile(raw: string): string {
  let cleaned = raw.replace(/\D/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }
  return cleaned;
}

// Mobile Schema (AUTH-01): 10 digits starting with 6-9
export const mobileSchema = z
  .string({ required_error: 'Please enter your mobile number' })
  .transform(sanitizeMobile)
  .refine((val) => /^[6-9][0-9]{9}$/.test(val), {
    message: 'Enter a valid 10-digit mobile number',
  });

// OTP Schema (AUTH-01): 6 digits
export const otpSchema = z
  .string({ required_error: 'Please enter the 6-digit verification code' })
  .regex(/^[0-9]{6}$/, { message: 'Enter a valid 6-digit OTP code' });

// Email Schema (AUTH-02): RFC valid, no disposable domains
export const emailSchema = z
  .string({ required_error: 'Please enter your email address' })
  .email({ message: 'Please enter a valid email address' })
  .refine((email) => {
    const domain = email.split('@')[1]?.toLowerCase();
    return domain && !DISPOSABLE_EMAIL_DOMAINS.has(domain);
  }, {
    message: 'Disposable email addresses are not permitted. Please use a work or personal email.',
  });

// Person Name Schema: 2-60 chars; letters, space, dot, apostrophe, hyphen
export const personNameSchema = z
  .string()
  .trim()
  .min(2, { message: 'Name must be at least 2 characters' })
  .max(60, { message: 'Name cannot exceed 60 characters' })
  .regex(/^[a-zA-Z\s.'-]+$/, {
    message: 'Name can only contain letters, spaces, dots, apostrophes, and hyphens',
  });

// Organization Name Schema: 2-80 chars; no URLs or phone numbers
export const orgNameSchema = z
  .string()
  .trim()
  .min(2, { message: 'Business name must be at least 2 characters' })
  .max(80, { message: 'Business name cannot exceed 80 characters' })
  .refine((val) => !/https?:\/\/|\.com|\.in|\.co|www\./i.test(val), {
    message: 'Business name cannot contain website URLs',
  })
  .refine((val) => !/[0-9]{10}/.test(val), {
    message: 'Business name cannot contain phone numbers',
  });

// Slug Schema: 3-40 chars; lowercase letters, digits, hyphen; unique; reserved words blocked
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, { message: 'Slug must be at least 3 characters' })
  .max(40, { message: 'Slug cannot exceed 40 characters' })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug can only contain lowercase letters, numbers, and hyphens (no consecutive hyphens)',
  })
  .refine((slug) => !RESERVED_SLUGS.has(slug), {
    message: 'This custom URL handle is reserved. Please choose another one.',
  });

// PAN Schema (KYC-01): ^[A-Z]{5}[0-9]{4}[A-Z]$, auto-uppercase
export const panSchema = z
  .string()
  .trim()
  .transform((val) => val.toUpperCase())
  .refine((val) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(val), {
    message: 'Enter a valid 10-character PAN (e.g. ABCDE1234F)',
  });

// GSTIN Schema (KYC-02): State 01-38, characters 3-12 match PAN
export const gstinSchema = z
  .string()
  .trim()
  .transform((val) => val.toUpperCase())
  .refine((val) => /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(val), {
    message: 'Enter a valid 15-digit GSTIN (e.g. 27ABCDE1234F1Z5)',
  })
  .refine((val) => {
    const stateCode = parseInt(val.slice(0, 2), 10);
    return stateCode >= 1 && stateCode <= 38;
  }, {
    message: 'GSTIN state code must be between 01 and 38',
  });

// GSTIN + PAN cross-check helper
export function validateGstinMatchesPan(gstin: string, pan: string): boolean {
  if (!gstin || !pan) return false;
  const embeddedPan = gstin.slice(2, 12).toUpperCase();
  return embeddedPan === pan.trim().toUpperCase();
}

// IFSC Schema: ^[A-Z]{4}0[A-Z0-9]{6}$
export const ifscSchema = z
  .string()
  .trim()
  .transform((val) => val.toUpperCase())
  .refine((val) => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val), {
    message: 'Enter a valid 11-character IFSC code (e.g. HDFC0001234)',
  });

// Bank Account Schema: 9-18 digits
export const bankAccountSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{9,18}$/, {
    message: 'Bank account number must be between 9 and 18 digits',
  });

// UPI ID Schema: name@handle
export const upiIdSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/, {
    message: 'Enter a valid UPI ID (e.g. name@okhdfcbank or brand@upi)',
  });

// Pincode Schema: 6 digits, first digit 1-8
export const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-8][0-9]{5}$/, {
    message: 'Enter a valid 6-digit Indian pincode',
  });

// Free Text Moderation (PRO-10): blocks phone numbers, emails, links in public fields
export function containsContactInfo(text: string): boolean {
  // Check for 10-digit phone patterns
  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\b\d{10}\b/;
  // Check for email pattern
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  // Check for URLs
  const urlRegex = /(?:https?:\/\/|www\.)[^\s]+|[a-zA-Z0-9-]+\.(?:com|in|org|net|co|io|biz|me)\b/i;

  return phoneRegex.test(text) || emailRegex.test(text) || urlRegex.test(text);
}

export const moderatedTextSchema = (minLength = 10, maxLength = 1500) =>
  z
    .string()
    .trim()
    .min(minLength, { message: `Text must be at least ${minLength} characters` })
    .max(maxLength, { message: `Text cannot exceed ${maxLength} characters` })
    .refine((val) => !containsContactInfo(val), {
      message: 'Contact details (phone, email, or external links) are shared only after you connect on the platform.',
    });
