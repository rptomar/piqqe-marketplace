// In-memory data store for local dev & testing when PostgreSQL isn't running
// Supports full CRUD for User, Session, OtpChallenge, Organisation, OnboardingApplication, AuditLog

import { StakeholderRole } from '@piqqe/validation';

export interface UserRecord {
  id: string;
  mobile: string;
  email?: string;
  emailVerified: boolean;
  name?: string;
  language: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
  isStaff: boolean;
  staffRole?: string;
  roles?: StakeholderRole[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionRecord {
  id: string;
  userId: string;
  token: string;
  refreshToken: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
}

export interface OtpRecord {
  id: string;
  mobile: string;
  otp: string;
  attempts: number;
  lockedUntil?: Date;
  expiresAt: Date;
  lastRequestedAt: Date;
  requestCountPerHour: number;
  createdAt: Date;
}

export interface OrganisationRecord {
  id: string;
  ownerUserId: string;
  type: StakeholderRole;
  legalName: string;
  displayName: string;
  slug: string;
  panHash?: string;
  panNumber?: string;
  gstin?: string;
  city: string;
  state: string;
  status: 'DRAFT' | 'SUBMITTED' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  trustLevel: 'L0' | 'L1' | 'L2' | 'L3';
  visibility: 'HIDDEN' | 'PLATFORM_ONLY' | 'PUBLIC';
  createdAt: Date;
  updatedAt: Date;
}

export interface OnboardingApplicationRecord {
  id: string;
  userId: string;
  ownerType: 'ORGANISATION' | 'INDIVIDUAL';
  organisationId?: string;
  role: StakeholderRole;
  status: 'DRAFT' | 'SUBMITTED' | 'AUTO_CHECKED' | 'IN_REVIEW' | 'NEEDS_INFO' | 'RESUBMITTED' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  stepData: Record<string, any>;
  completeness: number; // 0-100
  riskScore: number; // 0-100
  flags: string[];
  reviewerId?: string;
  reviewerNotes?: string;
  rejectionCode?: string;
  fieldFixes?: Array<{ section: string; field: string; instruction: string }>;
  appealCount: number;
  appealReason?: string;
  decisionAt?: Date;
  submittedAt?: Date;
  slaDueAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MembershipRecord {
  id: string;
  userId: string;
  organisationId: string;
  role: 'OWNER' | 'ADMIN' | 'MANAGER' | 'DESIGNER' | 'FINANCE' | 'VIEWER';
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED';
  invitedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WalletRecord {
  id: string;
  organisationId: string;
  balanceCredits: number; // e.g. lead credits
  balanceCurrencyPaise: number; // INR balance in paise
  hasFreeGrant: boolean;
  status: 'ACTIVE' | 'FROZEN';
  createdAt: Date;
  updatedAt: Date;
}

export interface LedgerEntryRecord {
  id: string;
  walletId: string;
  type: 'CREDIT' | 'DEBIT';
  amountCredits: number;
  amountCurrencyPaise: number;
  category: 'FREE_GRANT' | 'TOP_UP' | 'LEAD_PURCHASE' | 'REFUND';
  description: string;
  referenceId?: string;
  balanceAfterCredits: number;
  balanceAfterPaise: number;
  createdAt: Date;
}

export interface InviteCodeRecord {
  id: string;
  code: string;
  role?: StakeholderRole;
  maxUses: number;
  usesCount: number;
  fastTrack: boolean;
  expiresAt: Date;
  createdBy: string;
  createdAt: Date;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  channel: 'SMS' | 'WHATSAPP' | 'EMAIL' | 'IN_APP';
  template: string;
  recipient: string;
  content: string;
  status: 'QUEUED' | 'SENT' | 'FAILED';
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface AuditRecord {
  id: string;
  actorId?: string;
  actorType: 'USER' | 'STAFF' | 'SYSTEM';
  action: string;
  entity: string;
  entityId?: string;
  beforeJson?: any;
  afterJson?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface PortfolioProjectRecord {
  id: string;
  applicationId: string;
  userId: string;
  title: string;
  type: string;
  city: string;
  areaSqft?: number;
  budgetBand?: string;
  year: number;
  scope: string;
  description: string;
  images: Array<{
    id?: string;
    url: string;
    width: number;
    height: number;
    caption?: string;
    altText?: string;
    isCover: boolean;
    sizeBytes: number;
  }>;
  beforeAfterPair?: { beforeUrl: string; afterUrl: string };
  videoUrl?: string;
  matterport3dUrl?: string;
  createdAt: Date;
}

export interface CatalogueItemRecord {
  id: string;
  organisationId: string;
  name: string;
  brand: string;
  category: string;
  unit: string;
  priceMin: number;
  priceMax: number;
  moq: number;
  leadTimeDays: number;
  imageUrl?: string;
  createdAt: Date;
}

export interface DocumentRecord {
  id: string;
  ownerRefId: string;
  type: string; // PAN, GST_PROOF, UDYAM, COA, BANK_PROOF
  fileKey: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';
  extractedFields: Record<string, any>;
  expiryDate?: Date;
  reviewerNote?: string;
  createdAt: Date;
}

export interface VerificationCheckRecord {
  id: string;
  applicationId: string;
  checkType: 'PAN_MATCH' | 'GST_ACTIVE' | 'BANK_PENNY_DROP' | 'DIGILOCKER' | 'BLACKLIST' | 'DUPLICATE' | 'IMAGE_QUALITY';
  provider: string;
  result: 'PASS' | 'FAIL' | 'MANUAL_REVIEW';
  rawRef?: string;
  details: Record<string, any>;
  checkedAt: Date;
}

export interface BlacklistRecord {
  id: string;
  type: 'PHONE' | 'PAN' | 'GSTIN' | 'BANK_ACCOUNT' | 'DEVICE_ID';
  value: string;
  reason: string;
  flaggedBy: string;
  createdAt: Date;
}

class MemoryStore {
  users = new Map<string, UserRecord>(); // id -> UserRecord
  usersByMobile = new Map<string, string>(); // mobile -> id
  sessions = new Map<string, SessionRecord>(); // token -> SessionRecord
  refreshSessions = new Map<string, SessionRecord>(); // refreshToken -> SessionRecord
  otpChallenges = new Map<string, OtpRecord>(); // mobile -> OtpRecord
  ipOtpCounters = new Map<string, { count: number; windowStart: number }>();
  organisations = new Map<string, OrganisationRecord>(); // id -> OrganisationRecord
  organisationsBySlug = new Map<string, string>(); // slug -> id
  organisationsByGstin = new Map<string, string>(); // gstin -> id
  applications = new Map<string, OnboardingApplicationRecord>(); // id -> ApplicationRecord
  userOrganisations = new Map<string, string[]>(); // userId -> orgIds
  portfolioProjects = new Map<string, PortfolioProjectRecord>(); // id -> PortfolioProjectRecord
  applicationProjects = new Map<string, string[]>(); // appId -> projectIds
  catalogueItems = new Map<string, CatalogueItemRecord>(); // id -> CatalogueItemRecord
  orgCatalogue = new Map<string, string[]>(); // orgId -> itemIds
  documents = new Map<string, DocumentRecord>(); // id -> DocumentRecord
  applicationChecks = new Map<string, VerificationCheckRecord[]>(); // appId -> VerificationCheckRecord[]
  blacklist = new Map<string, BlacklistRecord>(); // `${type}:${value}` -> BlacklistRecord
  memberships = new Map<string, MembershipRecord>(); // id -> MembershipRecord
  orgMembers = new Map<string, string[]>(); // orgId -> membershipIds
  wallets = new Map<string, WalletRecord>(); // orgId -> WalletRecord
  ledgerEntries = new Map<string, LedgerEntryRecord[]>(); // walletId -> LedgerEntryRecord[]
  inviteCodes = new Map<string, InviteCodeRecord>(); // code -> InviteCodeRecord
  notifications: NotificationRecord[] = [];
  auditLogs: AuditRecord[] = [];

  constructor() {
    this.auditLogs = [];
    this.notifications = [];
    this.seedDefaults();
  }

  seedDefaults() {
    // Seed staff accounts for review console (ADM-07)
    const opsUser: UserRecord = {
      id: 'staff_ops_01',
      mobile: '9999900001',
      name: 'Aditi Deshmukh (Ops Reviewer)',
      email: 'aditi.ops@piqqe.internal',
      emailVerified: true,
      language: 'en',
      status: 'ACTIVE',
      isStaff: true,
      staffRole: 'OPS_REVIEWER',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const seniorUser: UserRecord = {
      id: 'staff_senior_01',
      mobile: '9999900002',
      name: 'Vikram Sengupta (Senior Reviewer)',
      email: 'vikram.senior@piqqe.internal',
      emailVerified: true,
      language: 'en',
      status: 'ACTIVE',
      isStaff: true,
      staffRole: 'SENIOR_REVIEWER',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const adminUser: UserRecord = {
      id: 'staff_admin_01',
      mobile: '9999900003',
      name: 'Karan Mehra (Platform Admin)',
      email: 'karan.admin@piqqe.internal',
      emailVerified: true,
      language: 'en',
      status: 'ACTIVE',
      isStaff: true,
      staffRole: 'ADMIN',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(opsUser.id, opsUser);
    this.usersByMobile.set(opsUser.mobile, opsUser.id);
    this.users.set(seniorUser.id, seniorUser);
    this.usersByMobile.set(seniorUser.mobile, seniorUser.id);
    this.users.set(adminUser.id, adminUser);
    this.usersByMobile.set(adminUser.mobile, adminUser.id);

    // Seed launch invite codes (ADM-05)
    this.inviteCodes.set('ELITE-STUDIO-2026', {
      id: 'inv_1',
      code: 'ELITE-STUDIO-2026',
      role: 'STUDIO',
      maxUses: 50,
      usesCount: 3,
      fastTrack: true,
      expiresAt: new Date(Date.now() + 60 * 24 * 3600 * 1000),
      createdBy: adminUser.id,
      createdAt: new Date(),
    });
    this.inviteCodes.set('VIP-DESIGNER', {
      id: 'inv_2',
      code: 'VIP-DESIGNER',
      role: 'FREELANCER',
      maxUses: 100,
      usesCount: 12,
      fastTrack: false,
      expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000),
      createdBy: adminUser.id,
      createdAt: new Date(),
    });
  }

  reset() {
    this.users.clear();
    this.usersByMobile.clear();
    this.sessions.clear();
    this.refreshSessions.clear();
    this.otpChallenges.clear();
    this.ipOtpCounters.clear();
    this.organisations.clear();
    this.organisationsBySlug.clear();
    this.organisationsByGstin.clear();
    this.applications.clear();
    this.userOrganisations.clear();
    this.portfolioProjects.clear();
    this.applicationProjects.clear();
    this.catalogueItems.clear();
    this.orgCatalogue.clear();
    this.documents.clear();
    this.applicationChecks.clear();
    this.blacklist.clear();
    this.memberships.clear();
    this.orgMembers.clear();
    this.wallets.clear();
    this.ledgerEntries.clear();
    this.inviteCodes.clear();
    this.notifications = [];
    this.auditLogs = [];
    this.seedDefaults();
  }
}

export const memoryStore = new MemoryStore();
