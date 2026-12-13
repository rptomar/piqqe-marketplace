import { z } from 'zod';
import { STAKEHOLDER_ROLES, StakeholderRole } from './auth';

export const stakeholderRoleSchema = z.enum(STAKEHOLDER_ROLES);

// -------------------------------------------------------------
// Staff Roles & Permissions (ADM-07)
// -------------------------------------------------------------
export const staffRoleSchema = z.enum([
  'OPS_REVIEWER',
  'SENIOR_REVIEWER',
  'SUPPORT',
  'FINANCE',
  'ADMIN',
  'SUPER_ADMIN',
]);

export type StaffRole = z.infer<typeof staffRoleSchema>;

// -------------------------------------------------------------
// Organisation Member Roles & Permission Matrix (TEAM-02)
// Roles: OWNER, ADMIN, MANAGER, DESIGNER, FINANCE, VIEWER
// -------------------------------------------------------------
export const organisationMemberRoleSchema = z.enum([
  'OWNER',
  'ADMIN',
  'MANAGER',
  'DESIGNER',
  'FINANCE',
  'VIEWER',
]);

export type OrganisationMemberRole = z.infer<typeof organisationMemberRoleSchema>;

export type OrgAction = 
  | 'EDIT_PROFILE'
  | 'INVITE_MEMBER'
  | 'REMOVE_MEMBER'
  | 'EDIT_KYC_BANK'
  | 'TOPUP_WALLET'
  | 'BUY_LEADS'
  | 'BOOK_MEETINGS'
  | 'VIEW_LEADS'
  | 'TRANSFER_OWNERSHIP';

/**
 * Server-side enforced permission matrix per TEAM-02
 */
export function checkOrgPermission(role: OrganisationMemberRole, action: OrgAction): boolean {
  switch (action) {
    case 'EDIT_PROFILE':
      return ['OWNER', 'ADMIN', 'MANAGER', 'DESIGNER'].includes(role);
    case 'INVITE_MEMBER':
    case 'REMOVE_MEMBER':
      return ['OWNER', 'ADMIN'].includes(role);
    case 'EDIT_KYC_BANK':
    case 'TOPUP_WALLET':
      return ['OWNER', 'ADMIN', 'FINANCE'].includes(role);
    case 'BUY_LEADS':
      return ['OWNER', 'ADMIN', 'MANAGER'].includes(role);
    case 'BOOK_MEETINGS':
      return ['OWNER', 'ADMIN', 'MANAGER', 'DESIGNER'].includes(role);
    case 'VIEW_LEADS':
      return true; // All roles can view leads/reports within tenant
    case 'TRANSFER_OWNERSHIP':
      return role === 'OWNER';
    default:
      return false;
  }
}

// -------------------------------------------------------------
// Verification Decision Schema (VER-04, VER-06)
// -------------------------------------------------------------
export const rejectionReasonCodeSchema = z.enum([
  'NAME_MISMATCH',
  'UNCLEAR_DOCUMENTS',
  'GST_INACTIVE',
  'PORTFOLIO_NOT_AUTHENTIC',
  'DUPLICATE_ENTITY',
  'OUT_OF_SERVICE_AREA',
  'SUSPICIOUS_ACTIVITY',
  'OTHER',
]);

export type RejectionReasonCode = z.infer<typeof rejectionReasonCodeSchema>;

export const REJECTION_REASON_LABELS: Record<RejectionReasonCode, { title: string; description: string }> = {
  NAME_MISMATCH: {
    title: 'Name Mismatch on Identity / Bank Documents',
    description: 'The name on your PAN card or bank account does not match the entered owner or business name.',
  },
  UNCLEAR_DOCUMENTS: {
    title: 'Unclear or Illegible Documents',
    description: 'Uploaded document images or PDFs are blurry, cropped, or illegible.',
  },
  GST_INACTIVE: {
    title: 'GSTIN Inactive or Cancelled',
    description: 'The GSTIN provided is not currently active on the official GSTN portal.',
  },
  PORTFOLIO_NOT_AUTHENTIC: {
    title: 'Portfolio Authenticity Check Failed',
    description: 'Uploaded project images matched external copyrighted stock or duplicate marketplace entries.',
  },
  DUPLICATE_ENTITY: {
    title: 'Duplicate Entity Registered',
    description: 'This business or PAN is already registered with another active organisation.',
  },
  OUT_OF_SERVICE_AREA: {
    title: 'Out of Service Coverage Area',
    description: 'We currently do not have operations or homeowners in your selected city pincodes.',
  },
  SUSPICIOUS_ACTIVITY: {
    title: 'Risk Engine Flag',
    description: 'Application was flagged for suspicious activity or matched risk watchlists.',
  },
  OTHER: {
    title: 'Other Compliance Reason',
    description: 'Application does not meet the current onboarding guidelines.',
  },
};

export const decisionRequestSchema = z.object({
  action: z.enum(['APPROVE', 'NEEDS_INFO', 'REJECT']),
  reasonCode: rejectionReasonCodeSchema.optional(),
  reviewerNotes: z.string().max(2000).optional(),
  fieldFixes: z.array(z.object({
    section: z.string(),
    field: z.string(),
    instruction: z.string(),
  })).optional(),
  trustLevel: z.enum(['L0', 'L1', 'L2', 'L3']).optional(),
});

export type DecisionRequest = z.infer<typeof decisionRequestSchema>;

// -------------------------------------------------------------
// Invite Code Schema (ADM-05, AUTH-05)
// -------------------------------------------------------------
export const createInviteCodeSchema = z.object({
  code: z.string().min(3).max(30).regex(/^[A-Z0-9_-]+$/i, 'Alphanumeric code only'),
  role: stakeholderRoleSchema.optional(),
  maxUses: z.number().int().min(1).max(1000).default(10),
  expiryDays: z.number().int().min(1).max(365).default(30),
  fastTrack: z.boolean().default(false),
});

export type CreateInviteCodeInput = z.infer<typeof createInviteCodeSchema>;

// -------------------------------------------------------------
// Team Member Invite Schema (TEAM-01)
// -------------------------------------------------------------
export const inviteMemberSchema = z.object({
  mobile: z.string().regex(/^[6-9]\d{9}$/, 'Valid 10-digit Indian mobile required'),
  email: z.string().email().optional(),
  role: organisationMemberRoleSchema.default('VIEWER'),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
