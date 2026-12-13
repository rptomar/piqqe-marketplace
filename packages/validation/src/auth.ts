import { z } from 'zod';
import { mobileSchema, otpSchema, emailSchema, personNameSchema } from './rules';

// Request OTP Schema (AUTH-01)
export const requestOtpSchema = z.object({
  mobile: mobileSchema,
  inviteCode: z.string().trim().optional(),
});

export type RequestOtpInput = z.infer<typeof requestOtpSchema>;

// Verify OTP Schema (AUTH-01)
export const verifyOtpSchema = z.object({
  mobile: mobileSchema,
  otp: otpSchema,
});

export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

// Email Capture Schema (AUTH-02)
export const emailCaptureSchema = z.object({
  email: emailSchema,
});

export type EmailCaptureInput = z.infer<typeof emailCaptureSchema>;

// Update Profile Name Schema
export const updateProfileSchema = z.object({
  name: personNameSchema.optional(),
  email: emailSchema.optional(),
  language: z.enum(['en', 'hi']).default('en'),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// Available stakeholder roles (ORG-01)
export const STAKEHOLDER_ROLES = [
  'STUDIO',
  'FREELANCER',
  'VISUALISER_3D',
  'ARCHITECT',
  'CONTRACTOR',
  'SUPPLIER',
  'MANUFACTURER',
  'SITE_SUPERVISOR',
] as const;

export type StakeholderRole = (typeof STAKEHOLDER_ROLES)[number];

// Select Roles Schema (ORG-01)
export const selectRolesSchema = z.object({
  roles: z
    .array(z.enum(STAKEHOLDER_ROLES))
    .min(1, { message: 'Please select at least one role to continue' }),
});

export type SelectRolesInput = z.infer<typeof selectRolesSchema>;
