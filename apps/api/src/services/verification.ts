import crypto from 'node:crypto';
import { 
  memoryStore, 
  OnboardingApplicationRecord, 
  VerificationCheckRecord, 
  OrganisationRecord 
} from './store';
import { MockKycAdapter } from './kyc-adapters';
import { AuditService } from './audit';

export interface AutoCheckReport {
  applicationId: string;
  riskScore: number; // 0 - 100
  riskTier: 'FAST_TRACK' | 'FULL_REVIEW' | 'SENIOR_REVIEW'; // VER-03
  flags: string[];
  checks: VerificationCheckRecord[];
  allPassed: boolean;
  recommendedTrustLevel: 'L0' | 'L1' | 'L2' | 'L3';
}

export class VerificationEngine {
  /**
   * Run Auto-Check Engine on submitted application (VER-02, VER-03)
   */
  static async runAutoChecks(appId: string): Promise<AutoCheckReport> {
    const app = memoryStore.applications.get(appId);
    if (!app) {
      throw new Error(`Application ${appId} not found.`);
    }

    const checks: VerificationCheckRecord[] = [];
    const flags: string[] = [];
    let riskScore = 0;

    const user = memoryStore.users.get(app.userId);
    const org = app.organisationId ? memoryStore.organisations.get(app.organisationId) : null;
    const stepData = app.stepData;

    // 1. Blacklist Check (KYC-11)
    const phoneBlacklist = user ? memoryStore.blacklist.get(`PHONE:${user.mobile}`) : null;
    const panData = stepData.step5_identity;
    const panBlacklist = panData?.panNumber ? memoryStore.blacklist.get(`PAN:${panData.panNumber.toUpperCase()}`) : null;
    const gstinBlacklist = panData?.gstinNumber ? memoryStore.blacklist.get(`GSTIN:${panData.gstinNumber.toUpperCase()}`) : null;
    const payoutData = stepData.step7_payout;
    const bankBlacklist = payoutData?.bankAccountNumber ? memoryStore.blacklist.get(`BANK_ACCOUNT:${payoutData.bankAccountNumber}`) : null;

    if (phoneBlacklist || panBlacklist || gstinBlacklist || bankBlacklist) {
      flags.push('BLACKLIST_MATCH_CRITICAL');
      riskScore += 80;
      checks.push({
        id: crypto.randomUUID(),
        applicationId: appId,
        checkType: 'BLACKLIST',
        provider: 'INTERNAL_BLACKLIST',
        result: 'FAIL',
        details: { phoneBlacklist, panBlacklist, gstinBlacklist, bankBlacklist },
        checkedAt: new Date(),
      });
    } else {
      checks.push({
        id: crypto.randomUUID(),
        applicationId: appId,
        checkType: 'BLACKLIST',
        provider: 'INTERNAL_BLACKLIST',
        result: 'PASS',
        details: { status: 'Clean' },
        checkedAt: new Date(),
      });
    }

    // 2. PAN Verification (KYC-01)
    if (panData?.panNumber && panData?.panHolderName) {
      const entityType = app.ownerType === 'INDIVIDUAL' ? 'INDIVIDUAL' : 'ORGANISATION';
      const panRes = await MockKycAdapter.verifyPan({
        panNumber: panData.panNumber,
        enteredName: panData.panHolderName,
        entityType,
      });

      if (panRes.verified) {
        checks.push({
          id: crypto.randomUUID(),
          applicationId: appId,
          checkType: 'PAN_MATCH',
          provider: 'NSDL_GOV',
          result: 'PASS',
          rawRef: panRes.providerRef,
          details: { nameMatchScore: panRes.nameMatchScore, status: panRes.status },
          checkedAt: new Date(),
        });
      } else {
        checks.push({
          id: crypto.randomUUID(),
          applicationId: appId,
          checkType: 'PAN_MATCH',
          provider: 'NSDL_GOV',
          result: 'FAIL',
          rawRef: panRes.providerRef,
          details: { nameMatchScore: panRes.nameMatchScore, reason: 'Name mismatch or entity type discrepancy' },
          checkedAt: new Date(),
        });
        flags.push('PAN_NAME_MISMATCH');
        riskScore += 35;
      }
    }

    // 3. GSTIN Verification (KYC-02)
    if (panData?.gstinNumber && panData?.panNumber) {
      const gstRes = await MockKycAdapter.verifyGstin({
        gstin: panData.gstinNumber,
        enteredPan: panData.panNumber,
      });

      if (gstRes.verified) {
        checks.push({
          id: crypto.randomUUID(),
          applicationId: appId,
          checkType: 'GST_ACTIVE',
          provider: 'GSTN_PORTAL',
          result: 'PASS',
          rawRef: gstRes.providerRef,
          details: { legalName: gstRes.legalName, state: gstRes.state },
          checkedAt: new Date(),
        });
      } else {
        checks.push({
          id: crypto.randomUUID(),
          applicationId: appId,
          checkType: 'GST_ACTIVE',
          provider: 'GSTN_PORTAL',
          result: 'FAIL',
          rawRef: gstRes.providerRef,
          details: { status: gstRes.status, panMatches: gstRes.panMatchesEnteredPan },
          checkedAt: new Date(),
        });
        if (!gstRes.panMatchesEnteredPan) {
          flags.push('GSTIN_PAN_MISMATCH');
          riskScore += 40;
        }
        if (gstRes.status !== 'ACTIVE') {
          flags.push('GSTIN_STATUS_INACTIVE');
          riskScore += 45;
        }
      }
    } else {
      // Contractor or Freelancer without GST
      if (app.role === 'CONTRACTOR' || app.role === 'FREELANCER') {
        flags.push('NO_GST_REGISTERED');
        riskScore += 15;
      }
    }

    // 4. Bank Penny-Drop Verification (KYC-06)
    if (payoutData?.bankAccountNumber && payoutData?.ifscCode && payoutData?.accountHolderName) {
      const bankRes = await MockKycAdapter.verifyBankPennyDrop({
        bankAccountNumber: payoutData.bankAccountNumber,
        ifscCode: payoutData.ifscCode,
        enteredHolderName: payoutData.accountHolderName,
      });

      if (bankRes.verified) {
        checks.push({
          id: crypto.randomUUID(),
          applicationId: appId,
          checkType: 'BANK_PENNY_DROP',
          provider: 'NPCI_IMPS',
          result: 'PASS',
          rawRef: bankRes.providerRef,
          details: { utr: bankRes.utrNumber, matchScore: bankRes.nameMatchScore },
          checkedAt: new Date(),
        });
      } else {
        checks.push({
          id: crypto.randomUUID(),
          applicationId: appId,
          checkType: 'BANK_PENNY_DROP',
          provider: 'NPCI_IMPS',
          result: 'FAIL',
          rawRef: bankRes.providerRef,
          details: { matchScore: bankRes.nameMatchScore, reason: 'Bank account name mismatch' },
          checkedAt: new Date(),
        });
        flags.push('BANK_HOLDER_MISMATCH');
        riskScore += 30;
      }
    }

    // Save checks to memoryStore
    memoryStore.applicationChecks.set(appId, checks);

    // Calculate Risk Tier (VER-03)
    let riskTier: AutoCheckReport['riskTier'] = 'FULL_REVIEW';
    if (riskScore <= 20 && flags.length === 0) {
      riskTier = 'FAST_TRACK'; // 5-minute queue
    } else if (riskScore > 50 || flags.includes('BLACKLIST_MATCH_CRITICAL')) {
      riskTier = 'SENIOR_REVIEW'; // Senior reviewer escalation
    }

    // Determine Recommended Trust Level (VER-07)
    let recommendedTrustLevel: AutoCheckReport['recommendedTrustLevel'] = 'L0';
    const allChecksPassed = checks.every((c) => c.result === 'PASS');

    if (allChecksPassed) {
      if (checks.some((c) => c.checkType === 'GST_ACTIVE') && checks.some((c) => c.checkType === 'BANK_PENNY_DROP')) {
        recommendedTrustLevel = 'L2'; // Business Verified (eligible to buy leads)
      } else if (checks.some((c) => c.checkType === 'PAN_MATCH')) {
        recommendedTrustLevel = 'L1'; // Identity Verified
      }
    }

    // Update application record
    app.riskScore = Math.min(100, riskScore);
    app.flags = flags;
    app.status = 'IN_REVIEW';
    app.updatedAt = new Date();

    AuditService.log({
      actorType: 'SYSTEM',
      action: 'APPLICATION_AUTO_CHECKS_COMPLETED',
      entity: 'OnboardingApplication',
      entityId: appId,
      afterJson: {
        riskScore: app.riskScore,
        riskTier,
        flags: app.flags,
        recommendedTrustLevel,
      },
    });

    return {
      applicationId: appId,
      riskScore: app.riskScore,
      riskTier,
      flags: app.flags,
      checks,
      allPassed: allChecksPassed,
      recommendedTrustLevel,
    };
  }

  /**
   * Monthly GST Re-check Job (KYC-10, Acceptance Test T10)
   * Demotes studio from L2 to L1 and restricts lead buying if GST becomes inactive
   */
  static async runMonthlyGstRecheck(): Promise<{
    auditedCount: number;
    restrictedCount: number;
    restrictedStudios: string[];
  }> {
    let auditedCount = 0;
    let restrictedCount = 0;
    const restrictedStudios: string[] = [];

    for (const org of memoryStore.organisations.values()) {
      if (org.gstin && org.trustLevel === 'L2' && org.status === 'APPROVED') {
        auditedCount++;

        // Call GST provider to re-check status
        const gstResult = await MockKycAdapter.verifyGstin({
          gstin: org.gstin,
          enteredPan: org.panNumber || org.gstin.slice(2, 12),
        });

        // If GST becomes inactive or cancelled (T10)
        if (gstResult.status !== 'ACTIVE') {
          org.trustLevel = 'L1'; // Demote from L2 to L1
          org.visibility = 'PLATFORM_ONLY';
          org.updatedAt = new Date();
          restrictedCount++;
          restrictedStudios.push(org.id);

          AuditService.log({
            actorType: 'SYSTEM',
            action: 'GST_INACTIVE_DEMOTION',
            entity: 'Organisation',
            entityId: org.id,
            beforeJson: { trustLevel: 'L2', leadPurchasingAllowed: true },
            afterJson: { 
              trustLevel: 'L1', 
              leadPurchasingAllowed: false, 
              gstin: org.gstin, 
              status: gstResult.status,
              notificationQueued: true
            },
          });
        }
      }
    }

    return {
      auditedCount,
      restrictedCount,
      restrictedStudios,
    };
  }
}
