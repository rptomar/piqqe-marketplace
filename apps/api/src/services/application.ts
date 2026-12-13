import crypto from 'node:crypto';
import { 
  StakeholderRole, 
  ROLE_STEP_REQUIREMENTS,
  calculateProfileStrength,
  stepOrgSchema,
  stepDetailsSchema,
  stepIdentitySchema,
  stepReferencesSchema,
  stepPayoutSchema,
  stepPreferencesSchema,
  stepAgreementsSchema
} from '@piqqe/validation';
import { memoryStore, OnboardingApplicationRecord, OrganisationRecord } from './store';
import { AuditService } from './audit';

export class ApplicationService {
  /**
   * Start or resume an onboarding application (WIZ-01, ORG-01, ORG-05)
   */
  static createOrResumeApplication(params: {
    userId: string;
    role: StakeholderRole;
    entityType?: 'ORGANISATION' | 'INDIVIDUAL';
  }): OnboardingApplicationRecord {
    const { userId, role, entityType = 'ORGANISATION' } = params;

    // Check user organization limit: max 3 organisations per user (ORG-05)
    if (entityType === 'ORGANISATION') {
      const existingOrgIds = memoryStore.userOrganisations.get(userId) || [];
      if (existingOrgIds.length >= 3) {
        throw new Error('Maximum limit of 3 organisations per user account reached.');
      }
    }

    // Check if there is already an active DRAFT application for this user and role
    for (const app of memoryStore.applications.values()) {
      if (app.userId === userId && app.role === role && (app.status === 'DRAFT' || app.status === 'NEEDS_INFO')) {
        return app;
      }
    }

    // Create fresh application in DRAFT status
    const appId = crypto.randomUUID();
    const newApp: OnboardingApplicationRecord = {
      id: appId,
      userId,
      role,
      ownerType: entityType,
      status: 'DRAFT',
      stepData: {},
      completeness: 0,
      riskScore: 0,
      flags: [],
      appealCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    memoryStore.applications.set(appId, newApp);

    AuditService.log({
      actorId: userId,
      actorType: 'USER',
      action: 'APPLICATION_STARTED',
      entity: 'OnboardingApplication',
      entityId: appId,
      afterJson: { role, ownerType: entityType },
    });

    return newApp;
  }

  /**
   * Autosave step endpoint (WIZ-01, WIZ-03, ORG-04)
   */
  static saveStep(params: {
    applicationId: string;
    stepKey: string;
    stepData: any;
    userId: string;
  }): {
    success: boolean;
    application: OnboardingApplicationRecord;
    profileStrength: { score: number; nextBestAction: string };
    validationError?: any;
  } {
    const { applicationId, stepKey, stepData, userId } = params;
    const app = memoryStore.applications.get(applicationId);

    if (!app) {
      throw new Error('Onboarding application not found.');
    }
    if (app.userId !== userId) {
      throw new Error('Unauthorized: You do not own this application.');
    }
    if (app.status !== 'DRAFT' && app.status !== 'NEEDS_INFO') {
      throw new Error(`Cannot edit application in ${app.status} status.`);
    }

    // Validate specific step schemas
    let validationError: any = undefined;

    if (stepKey === 'step2_org') {
      const parseResult = stepOrgSchema.safeParse(stepData);
      if (!parseResult.success) {
        validationError = parseResult.error.flatten().fieldErrors;
      } else {
        // Slug check (ORG-02): check uniqueness against other orgs
        const existingOrgIdWithSlug = memoryStore.organisationsBySlug.get(parseResult.data.slug);
        if (existingOrgIdWithSlug && existingOrgIdWithSlug !== app.organisationId) {
          validationError = { slug: ['This custom URL handle is already taken by another firm.'] };
        }
      }
    } else if (stepKey === 'step3_details') {
      const parseResult = stepDetailsSchema.safeParse(stepData);
      if (!parseResult.success) {
        validationError = parseResult.error.flatten().fieldErrors;
      }
    } else if (stepKey === 'step5_identity') {
      const parseResult = stepIdentitySchema.safeParse(stepData);
      if (!parseResult.success) {
        validationError = parseResult.error.flatten().fieldErrors;
      } else {
        // GSTIN duplicate check (ORG-04, T4): hard-block if registered to another business
        if (parseResult.data.gstinNumber) {
          const registeredOrgId = memoryStore.organisationsByGstin.get(parseResult.data.gstinNumber);
          if (registeredOrgId && registeredOrgId !== app.organisationId) {
            AuditService.log({
              actorId: userId,
              actorType: 'USER',
              action: 'DUPLICATE_GSTIN_ATTEMPT',
              entity: 'Organisation',
              afterJson: { gstin: parseResult.data.gstinNumber, attemptedBy: userId, existingOrgId: registeredOrgId },
            });
            validationError = {
              gstinNumber: ['This GSTIN is already registered to an existing organization on the platform.'],
            };
          }
        }
      }
    } else if (stepKey === 'step6_references') {
      const parseResult = stepReferencesSchema.safeParse(stepData);
      if (!parseResult.success) {
        validationError = parseResult.error.flatten().fieldErrors;
      }
    } else if (stepKey === 'step7_payout') {
      const parseResult = stepPayoutSchema.safeParse(stepData);
      if (!parseResult.success) {
        validationError = parseResult.error.flatten().fieldErrors;
      }
    } else if (stepKey === 'step8_preferences') {
      const parseResult = stepPreferencesSchema.safeParse(stepData);
      if (!parseResult.success) {
        validationError = parseResult.error.flatten().fieldErrors;
      }
    } else if (stepKey === 'step10_agreements') {
      const parseResult = stepAgreementsSchema.safeParse(stepData);
      if (!parseResult.success) {
        validationError = parseResult.error.flatten().fieldErrors;
      }
    }

    // Save step data into application (never clear or discard typed input on error)
    app.stepData[stepKey] = stepData;
    app.updatedAt = new Date();

    // If step2_org is valid, create or sync organisation record
    if (stepKey === 'step2_org' && !validationError) {
      if (!app.organisationId) {
        const orgId = crypto.randomUUID();
        app.organisationId = orgId;
        const newOrg: OrganisationRecord = {
          id: orgId,
          ownerUserId: userId,
          type: app.role,
          legalName: stepData.legalName,
          displayName: stepData.displayName,
          slug: stepData.slug,
          city: stepData.city,
          state: stepData.state,
          status: 'DRAFT',
          trustLevel: 'L0',
          visibility: 'HIDDEN',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        memoryStore.organisations.set(orgId, newOrg);
        memoryStore.organisationsBySlug.set(stepData.slug, orgId);

        const userOrgs = memoryStore.userOrganisations.get(userId) || [];
        userOrgs.push(orgId);
        memoryStore.userOrganisations.set(userId, userOrgs);
      } else {
        const org = memoryStore.organisations.get(app.organisationId);
        if (org) {
          // Update slug mapping if changed
          if (org.slug !== stepData.slug) {
            memoryStore.organisationsBySlug.delete(org.slug);
            memoryStore.organisationsBySlug.set(stepData.slug, org.id);
          }
          org.legalName = stepData.legalName;
          org.displayName = stepData.displayName;
          org.slug = stepData.slug;
          org.city = stepData.city;
          org.state = stepData.state;
          org.updatedAt = new Date();
        }
      }
    }

    // If step5_identity is valid and has GSTIN, reserve GSTIN
    if (stepKey === 'step5_identity' && !validationError && stepData.gstinNumber && app.organisationId) {
      memoryStore.organisationsByGstin.set(stepData.gstinNumber, app.organisationId);
      const org = memoryStore.organisations.get(app.organisationId);
      if (org) {
        org.gstin = stepData.gstinNumber;
        org.panNumber = stepData.panNumber;
      }
    }

    // Calculate updated profile strength
    const strength = calculateProfileStrength(app.role, app.stepData);
    app.completeness = strength.score;

    AuditService.log({
      actorId: userId,
      actorType: 'USER',
      action: 'APPLICATION_STEP_SAVED',
      entity: 'OnboardingApplication',
      entityId: applicationId,
      afterJson: { stepKey, completeness: app.completeness, hasValidationError: !!validationError },
    });

    return {
      success: !validationError,
      application: app,
      profileStrength: {
        score: strength.score,
        nextBestAction: strength.nextBestAction,
      },
      validationError,
    };
  }

  /**
   * Submit application for review (WIZ-04, VER-01, VER-05)
   * Step gating: verifies all required steps are valid before submission
   */
  static submitApplication(applicationId: string, userId: string): {
    success: boolean;
    application?: OnboardingApplicationRecord;
    missingSteps?: string[];
    error?: string;
  } {
    const app = memoryStore.applications.get(applicationId);
    if (!app) {
      return { success: false, error: 'Application not found' };
    }
    if (app.userId !== userId) {
      return { success: false, error: 'Unauthorized to submit this application' };
    }

    const requirements = ROLE_STEP_REQUIREMENTS[app.role];
    const missingSteps: string[] = [];

    // Verify all required steps exist in stepData
    for (const [stepKey, req] of Object.entries(requirements)) {
      if (req === 'REQUIRED') {
        const data = app.stepData[stepKey];
        if (!data || Object.keys(data).length === 0) {
          missingSteps.push(stepKey);
        }
      }
    }

    if (missingSteps.length > 0) {
      return {
        success: false,
        error: `Cannot submit application. Required steps are incomplete: ${missingSteps.join(', ')}`,
        missingSteps,
      };
    }

    // Role-specific Portfolio / Catalogue / Work Photo Verification (PRO-02, PRO-11, PRO-12, T5, T6)
    if (app.role === 'STUDIO' || app.role === 'FREELANCER' || app.role === 'ARCHITECT') {
      const projectIds = memoryStore.applicationProjects.get(applicationId) || [];
      const projects = projectIds.map((id) => memoryStore.portfolioProjects.get(id)!).filter(Boolean);

      // Validate studio portfolio requirements (T5, T6)
      const { validateStudioPortfolio } = require('@piqqe/validation');
      const portfolioCheck = validateStudioPortfolio(projects);
      if (!portfolioCheck.valid) {
        return {
          success: false,
          error: portfolioCheck.message,
          missingSteps: ['step4_portfolio'],
        };
      }
    } else if (app.role === 'SUPPLIER') {
      const orgId = app.organisationId;
      const catalogueIds = orgId ? (memoryStore.orgCatalogue.get(orgId) || []) : [];
      if (catalogueIds.length < 5) {
        return {
          success: false,
          error: `Supplier onboarding requires a minimum of 5 catalogue products (currently ${catalogueIds.length}). Please add products manually or via CSV import.`,
          missingSteps: ['step4_portfolio'],
        };
      }
    } else if (app.role === 'CONTRACTOR') {
      const portfolioData = app.stepData.step4_portfolio;
      const photos = portfolioData?.workPhotos || [];
      if (photos.length < 3) {
        return {
          success: false,
          error: `Contractor onboarding requires at least 3 completed site work photos (currently ${photos.length}).`,
          missingSteps: ['step4_portfolio'],
        };
      }
    }

    // Valid transitions only: DRAFT/NEEDS_INFO -> SUBMITTED
    const now = new Date();
    app.status = 'SUBMITTED';
    app.submittedAt = now;
    app.slaDueAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24h SLA target (VER-05)

    // Run initial risk scoring & flags (VER-02)
    let riskScore = 10; // base low risk
    const flags: string[] = [];

    const identityData = app.stepData.step5_identity;
    if (identityData?.gstinNumber) {
      flags.push('GSTIN_ENTERED');
    } else {
      flags.push('NO_GSTIN_SUBMITTED');
      riskScore += 20; // contractor/freelancer without GST
    }

    app.riskScore = riskScore;
    app.flags = flags;
    app.updatedAt = now;

    if (app.organisationId) {
      const org = memoryStore.organisations.get(app.organisationId);
      if (org) {
        org.status = 'SUBMITTED';
        org.updatedAt = now;
      }
    }

    AuditService.log({
      actorId: userId,
      actorType: 'USER',
      action: 'APPLICATION_SUBMITTED',
      entity: 'OnboardingApplication',
      entityId: applicationId,
      afterJson: {
        role: app.role,
        submittedAt: app.submittedAt,
        slaDueAt: app.slaDueAt,
        riskScore: app.riskScore,
        flags: app.flags,
      },
    });

    return {
      success: true,
      application: app,
    };
  }

  /**
   * Helper to check duplicate GSTIN (ORG-04)
   */
  static isGstinDuplicate(gstin: string, currentOrgId?: string): boolean {
    const existingOrgId = memoryStore.organisationsByGstin.get(gstin.trim().toUpperCase());
    return !!(existingOrgId && existingOrgId !== currentOrgId);
  }

  /**
   * Helper to check slug availability (ORG-02)
   */
  static isSlugAvailable(slug: string, currentOrgId?: string): boolean {
    const existingOrgId = memoryStore.organisationsBySlug.get(slug.trim().toLowerCase());
    return !existingOrgId || existingOrgId === currentOrgId;
  }
}
