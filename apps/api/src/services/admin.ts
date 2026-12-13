import crypto from 'node:crypto';
import { 
  DecisionRequest, 
  StakeholderRole, 
  CreateInviteCodeInput,
  REJECTION_REASON_LABELS,
  RejectionReasonCode
} from '@piqqe/validation';
import { 
  memoryStore, 
  OnboardingApplicationRecord, 
  UserRecord, 
  BlacklistRecord, 
  InviteCodeRecord 
} from './store';
import { AuditService } from './audit';
import { WalletService } from './wallet';

export interface QueueItem {
  id: string;
  applicantName: string;
  mobile: string;
  role: StakeholderRole;
  city: string;
  status: string;
  riskScore: number;
  riskTier: 'FAST_TRACK' | 'FULL_REVIEW' | 'SENIOR_REVIEW';
  flags: string[];
  submittedAt: Date;
  slaDueAt: Date;
  slaRemainingHours: number;
  slaStatus: 'ON_TRACK' | 'WARNING' | 'ESCALATED';
  assignee?: string;
  appealCount: number;
}

export class AdminService {
  /**
   * Verification Queue with 24h SLA timers and risk routing (ADM-02, VER-03, VER-05)
   */
  static getVerificationQueue(filters?: {
    role?: StakeholderRole;
    city?: string;
    riskTier?: 'FAST_TRACK' | 'FULL_REVIEW' | 'SENIOR_REVIEW';
    status?: string;
  }): QueueItem[] {
    const queue: QueueItem[] = [];
    const now = Date.now();

    for (const app of memoryStore.applications.values()) {
      // Show applications needing review
      if (['SUBMITTED', 'IN_REVIEW', 'RESUBMITTED', 'NEEDS_INFO'].includes(app.status)) {
        if (filters?.role && app.role !== filters.role) continue;
        if (filters?.status && app.status !== filters.status) continue;

        const city = app.stepData?.step3_details?.city || 'Unspecified';
        if (filters?.city && city.toLowerCase() !== filters.city.toLowerCase()) continue;

        const user = memoryStore.users.get(app.userId);
        const submittedTime = app.submittedAt ? app.submittedAt.getTime() : app.createdAt.getTime();
        const slaDue = app.slaDueAt ? app.slaDueAt.getTime() : submittedTime + 24 * 3600 * 1000;
        const remainingHours = Math.max(0, Math.round((slaDue - now) / (3600 * 1000) * 10) / 10);

        let slaStatus: 'ON_TRACK' | 'WARNING' | 'ESCALATED' = 'ON_TRACK';
        if (remainingHours <= 4) {
          slaStatus = 'ESCALATED'; // Escalate at 20h elapsed
        } else if (remainingHours <= 12) {
          slaStatus = 'WARNING';
        }

        let riskTier: 'FAST_TRACK' | 'FULL_REVIEW' | 'SENIOR_REVIEW' = 'FULL_REVIEW';
        if (app.riskScore <= 20 && app.flags.length === 0) {
          riskTier = 'FAST_TRACK';
        } else if (app.riskScore > 50 || app.flags.includes('BLACKLIST_MATCH_CRITICAL')) {
          riskTier = 'SENIOR_REVIEW';
        }

        if (filters?.riskTier && riskTier !== filters.riskTier) continue;

        queue.push({
          id: app.id,
          applicantName: app.stepData?.step3_details?.displayName || user?.name || 'Applicant',
          mobile: user?.mobile || '',
          role: app.role,
          city,
          status: app.status,
          riskScore: app.riskScore,
          riskTier,
          flags: app.flags,
          submittedAt: app.submittedAt || app.createdAt,
          slaDueAt: new Date(slaDue),
          slaRemainingHours: remainingHours,
          slaStatus,
          assignee: app.reviewerId,
          appealCount: app.appealCount || 0,
        });
      }
    }

    // Sort priority: Escalated first, then highest risk score
    return queue.sort((a, b) => {
      if (a.slaStatus === 'ESCALATED' && b.slaStatus !== 'ESCALATED') return -1;
      if (b.slaStatus === 'ESCALATED' && a.slaStatus !== 'ESCALATED') return 1;
      return b.riskScore - a.riskScore;
    });
  }

  /**
   * 360 View for Reviewer Screen (ADM-03, VER-04)
   */
  static getApplicationDetail(appId: string) {
    const app = memoryStore.applications.get(appId);
    if (!app) {
      throw new Error(`Application ${appId} not found`);
    }

    const user = memoryStore.users.get(app.userId);
    const checks = memoryStore.applicationChecks.get(appId) || [];
    
    // Get projects
    const projectIds = memoryStore.applicationProjects.get(appId) || [];
    const projects = projectIds.map((id) => memoryStore.portfolioProjects.get(id)).filter(Boolean);

    // Get documents
    const documents = Array.from(memoryStore.documents.values()).filter((d) => d.ownerRefId === appId);

    // Get audit history
    const auditLogs = memoryStore.auditLogs.filter((l) => l.entityId === appId);

    return {
      application: app,
      user: user ? { id: user.id, mobile: user.mobile, email: user.email, name: user.name } : null,
      checks,
      projects,
      documents,
      auditLogs,
    };
  }

  /**
   * Reviewer Decision Handler (VER-04, VER-06, VER-07, Acceptance Test T7, T9)
   */
  static submitDecision(params: {
    appId: string;
    reviewer: UserRecord;
    decision: DecisionRequest;
  }): OnboardingApplicationRecord {
    const { appId, reviewer, decision } = params;
    const app = memoryStore.applications.get(appId);
    if (!app) {
      throw new Error(`Application ${appId} not found`);
    }

    const beforeStatus = app.status;

    if (decision.action === 'APPROVE') {
      app.status = 'APPROVED';
      app.reviewerId = reviewer.id;
      app.reviewerNotes = decision.reviewerNotes;
      app.decisionAt = new Date();
      app.updatedAt = new Date();

      // Find or create organisation
      let org: any = null;
      if (app.organisationId) {
        org = memoryStore.organisations.get(app.organisationId);
      }
      if (!org) {
        // Find organisation created by this user
        for (const o of memoryStore.organisations.values()) {
          if (o.ownerUserId === app.userId) {
            org = o;
            break;
          }
        }
      }

      if (org) {
        org.status = 'APPROVED';
        org.trustLevel = decision.trustLevel || 'L2';
        org.visibility = 'PUBLIC';
        org.updatedAt = new Date();

        // 1. Create wallet & grant first lead free credit for Studios (PAY-06, Acceptance Test T9)
        if (app.role === 'STUDIO') {
          WalletService.grantFreeCredit({
            organisationId: org.id,
            amountCredits: 1,
            description: 'First Free Lead Grant on Studio Onboarding Approval',
          });
        } else {
          WalletService.getOrCreateWallet(org.id);
        }
      }

      // Queue welcome notification (NOT-02)
      memoryStore.notifications.push({
        id: crypto.randomUUID(),
        userId: app.userId,
        channel: 'WHATSAPP',
        template: 'WELCOME_APPROVED',
        recipient: memoryStore.users.get(app.userId)?.mobile || '',
        content: `Congratulations! Your Piqqe ${app.role} application is approved. Welcome to the elite design marketplace.`,
        status: 'QUEUED',
        createdAt: new Date(),
      });

      AuditService.log({
        actorId: reviewer.id,
        actorType: 'STAFF',
        action: 'APPLICATION_APPROVED',
        entity: 'OnboardingApplication',
        entityId: appId,
        beforeJson: { status: beforeStatus },
        afterJson: { status: 'APPROVED', trustLevel: decision.trustLevel || 'L2' },
      });

    } else if (decision.action === 'NEEDS_INFO') {
      app.status = 'NEEDS_INFO';
      app.reviewerId = reviewer.id;
      app.reviewerNotes = decision.reviewerNotes;
      app.fieldFixes = decision.fieldFixes || [];
      app.updatedAt = new Date();

      memoryStore.notifications.push({
        id: crypto.randomUUID(),
        userId: app.userId,
        channel: 'WHATSAPP',
        template: 'NEEDS_INFO_REQUEST',
        recipient: memoryStore.users.get(app.userId)?.mobile || '',
        content: `Your Piqqe application requires a quick update. Please review requested fixes: ${decision.reviewerNotes || 'Check your portal'}`,
        status: 'QUEUED',
        createdAt: new Date(),
      });

      AuditService.log({
        actorId: reviewer.id,
        actorType: 'STAFF',
        action: 'APPLICATION_NEEDS_INFO',
        entity: 'OnboardingApplication',
        entityId: appId,
        beforeJson: { status: beforeStatus },
        afterJson: { status: 'NEEDS_INFO', fieldFixes: decision.fieldFixes },
      });

    } else if (decision.action === 'REJECT') {
      app.status = 'REJECTED';
      app.reviewerId = reviewer.id;
      app.rejectionCode = decision.reasonCode || 'OTHER';
      app.reviewerNotes = decision.reviewerNotes;
      app.decisionAt = new Date();
      app.updatedAt = new Date();

      const reasonInfo = decision.reasonCode ? REJECTION_REASON_LABELS[decision.reasonCode] : null;

      memoryStore.notifications.push({
        id: crypto.randomUUID(),
        userId: app.userId,
        channel: 'SMS',
        template: 'APPLICATION_REJECTED',
        recipient: memoryStore.users.get(app.userId)?.mobile || '',
        content: `Notice: Your Piqqe application was not approved. Reason: ${reasonInfo?.title || 'Guidelines not met'}. You may submit 1 appeal in your dashboard.`,
        status: 'QUEUED',
        createdAt: new Date(),
      });

      AuditService.log({
        actorId: reviewer.id,
        actorType: 'STAFF',
        action: 'APPLICATION_REJECTED',
        entity: 'OnboardingApplication',
        entityId: appId,
        beforeJson: { status: beforeStatus },
        afterJson: { status: 'REJECTED', rejectionCode: app.rejectionCode },
      });
    }

    return app;
  }

  /**
   * Member Appeal Submission (VER-06, Acceptance Test T7)
   * Strictly enforces exactly 1 appeal per application.
   */
  static handleAppeal(params: {
    appId: string;
    userId: string;
    appealReason: string;
  }): OnboardingApplicationRecord {
    const { appId, userId, appealReason } = params;
    const app = memoryStore.applications.get(appId);

    if (!app || app.userId !== userId) {
      throw new Error('Application not found or unauthorized');
    }

    if (app.status !== 'REJECTED') {
      throw new Error(`Cannot appeal application in '${app.status}' status. Only REJECTED applications can be appealed.`);
    }

    // Critical Rule: Only 1 appeal allowed (T7)
    if (app.appealCount >= 1) {
      throw new Error('Maximum appeal limit reached. Only one appeal is permitted per application.');
    }

    app.appealCount += 1;
    app.appealReason = appealReason;
    app.status = 'IN_REVIEW'; // Returned to review queue for secondary reviewer
    app.updatedAt = new Date();

    AuditService.log({
      actorId: userId,
      actorType: 'USER',
      action: 'APPLICATION_APPEAL_SUBMITTED',
      entity: 'OnboardingApplication',
      entityId: appId,
      afterJson: { appealCount: app.appealCount, appealReason },
    });

    return app;
  }

  /**
   * Member Resubmit after Needs Info (WIZ-01, VER-01)
   */
  static handleResubmit(params: {
    appId: string;
    userId: string;
    updatedData?: Record<string, any>;
  }): OnboardingApplicationRecord {
    const { appId, userId, updatedData } = params;
    const app = memoryStore.applications.get(appId);

    if (!app || app.userId !== userId) {
      throw new Error('Application not found or unauthorized');
    }

    if (app.status !== 'NEEDS_INFO') {
      throw new Error(`Cannot resubmit application in '${app.status}' status.`);
    }

    if (updatedData) {
      app.stepData = { ...app.stepData, ...updatedData };
    }

    app.status = 'RESUBMITTED';
    app.updatedAt = new Date();

    AuditService.log({
      actorId: userId,
      actorType: 'USER',
      action: 'APPLICATION_RESUBMITTED',
      entity: 'OnboardingApplication',
      entityId: appId,
    });

    return app;
  }

  /**
   * Blacklist Management (ADM-09)
   */
  static addBlacklistEntry(params: {
    type: 'PHONE' | 'PAN' | 'GSTIN' | 'BANK_ACCOUNT' | 'DEVICE_ID';
    value: string;
    reason: string;
    flaggedBy: string;
  }): BlacklistRecord {
    const { type, value, reason, flaggedBy } = params;
    const cleanValue = value.trim().toUpperCase();
    const key = `${type}:${cleanValue}`;

    const record: BlacklistRecord = {
      id: crypto.randomUUID(),
      type,
      value: cleanValue,
      reason,
      flaggedBy,
      createdAt: new Date(),
    };

    memoryStore.blacklist.set(key, record);

    AuditService.log({
      actorType: 'STAFF',
      action: 'BLACKLIST_ENTRY_ADDED',
      entity: 'Blacklist',
      entityId: record.id,
      afterJson: { type, value: cleanValue, reason },
    });

    return record;
  }

  static listBlacklist() {
    return Array.from(memoryStore.blacklist.values());
  }

  static removeBlacklistEntry(id: string) {
    for (const [key, record] of memoryStore.blacklist.entries()) {
      if (record.id === id) {
        memoryStore.blacklist.delete(key);
        AuditService.log({
          actorType: 'STAFF',
          action: 'BLACKLIST_ENTRY_REMOVED',
          entity: 'Blacklist',
          entityId: id,
        });
        return { success: true };
      }
    }
    return { success: false };
  }

  /**
   * Invite Code Management (ADM-05)
   */
  static createInviteCode(params: CreateInviteCodeInput & { createdBy: string }): InviteCodeRecord {
    const { code, role, maxUses, expiryDays, fastTrack, createdBy } = params;
    const cleanCode = code.trim().toUpperCase();

    if (memoryStore.inviteCodes.has(cleanCode)) {
      throw new Error(`Invite code '${cleanCode}' already exists`);
    }

    const invite: InviteCodeRecord = {
      id: crypto.randomUUID(),
      code: cleanCode,
      role,
      maxUses,
      usesCount: 0,
      fastTrack,
      expiresAt: new Date(Date.now() + expiryDays * 24 * 3600 * 1000),
      createdBy,
      createdAt: new Date(),
    };

    memoryStore.inviteCodes.set(cleanCode, invite);

    AuditService.log({
      actorId: createdBy,
      actorType: 'STAFF',
      action: 'INVITE_CODE_CREATED',
      entity: 'InviteCode',
      entityId: cleanCode,
      afterJson: { role, maxUses, fastTrack },
    });

    return invite;
  }

  static listInviteCodes() {
    return Array.from(memoryStore.inviteCodes.values());
  }

  /**
   * Funnel Metrics Dashboard (ADM-01)
   */
  static getFunnelMetrics() {
    let drafts = 0;
    let submitted = 0;
    let inReview = 0;
    let needsInfo = 0;
    let approved = 0;
    let rejected = 0;

    for (const app of memoryStore.applications.values()) {
      switch (app.status) {
        case 'DRAFT': drafts++; break;
        case 'SUBMITTED': submitted++; break;
        case 'IN_REVIEW':
        case 'RESUBMITTED': inReview++; break;
        case 'NEEDS_INFO': needsInfo++; break;
        case 'APPROVED': approved++; break;
        case 'REJECTED': rejected++; break;
      }
    }

    const total = drafts + submitted + inReview + needsInfo + approved + rejected;

    return {
      totalApplications: total,
      funnel: {
        drafts,
        submitted,
        inReview,
        needsInfo,
        approved,
        rejected,
      },
      approvalRate: total > 0 ? Math.round((approved / (approved + rejected || 1)) * 100) : 100,
      queuePending: submitted + inReview + needsInfo,
    };
  }
}
