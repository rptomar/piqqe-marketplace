import { z } from 'zod';
import { 
  orgNameSchema, 
  personNameSchema, 
  slugSchema, 
  panSchema, 
  gstinSchema, 
  ifscSchema, 
  bankAccountSchema, 
  upiIdSchema, 
  pincodeSchema,
  validateGstinMatchesPan,
  containsContactInfo
} from './rules';
import { StakeholderRole } from './auth';

// -------------------------------------------------------------
// Taxonomies (ORG-03)
// -------------------------------------------------------------
export const SPECIALTIES = [
  'Luxury Residential',
  'Compact Apartments',
  'Commercial Offices',
  'Retail Showrooms',
  'Restaurants & Cafes',
  'Modular Kitchens & Wardrobes',
  'Bespoke Penthouse Interiors',
  'Villa Architecture & Design',
  'Turnkey Execution',
  'Landscape & Terraces',
] as const;

export const DESIGN_STYLES = [
  'Modern Minimalist',
  'Contemporary Luxury',
  'Scandinavian',
  'Japandi',
  'Classical Indian Heritage',
  'Industrial Chic',
  'Art Deco',
  'Mid-Century Modern',
  'Bohemian',
] as const;

export const CONTRACTOR_TRADES = [
  'Civil & Masonry',
  'Carpentry & Joinery',
  'Electrical & Automation',
  'Plumbing & Sanitation',
  'False Ceiling & POP',
  'Painting & Texture Finish',
  'Glass & Aluminium Fabrication',
  'Tile & Marble Laying',
  'HVAC & Air Conditioning',
] as const;

export const SUPPLIER_CATEGORIES = [
  'Italian Marble & Granite',
  'Vitrified & Ceramic Tiles',
  'Hardwood & Engineered Flooring',
  'Sanitaryware & Bath Fittings',
  'Architectural & Accent Lighting',
  'Natural Veneers & Laminates',
  'Hardware & Kitchen Mechanisms',
  'Curtains, Blinds & Upholstery',
  'Paints, Textures & Wallpapers',
] as const;

export const INDIAN_MAJOR_CITIES = [
  'Mumbai',
  'Delhi NCR',
  'Bengaluru',
  'Hyderabad',
  'Pune',
  'Chennai',
  'Kolkata',
  'Ahmedabad',
  'Jaipur',
  'Goa',
  'Chandigarh',
  'Kochi',
] as const;

export const BUDGET_BANDS = [
  '₹5L - ₹15L (Standard)',
  '₹15L - ₹35L (Premium)',
  '₹35L - ₹75L (Luxury)',
  '₹75L+ (Ultra Luxury)',
] as const;

// -------------------------------------------------------------
// Step 2: Role & Organisation / Individual Identity (ORG-02)
// -------------------------------------------------------------
export const stepOrgSchema = z.object({
  entityType: z.enum(['ORGANISATION', 'INDIVIDUAL']),
  legalName: orgNameSchema,
  displayName: orgNameSchema,
  slug: slugSchema,
  city: z.string().min(2, { message: 'Please select or enter your city' }),
  state: z.string().min(2, { message: 'Please select or enter your state' }),
  pincode: pincodeSchema,
  registeredAddress: z.string().min(5, { message: 'Enter your registered office or business address' }),
});

export type StepOrgInput = z.infer<typeof stepOrgSchema>;

// -------------------------------------------------------------
// Step 3: Business / Personal Details & Specialties (PRO-01, ORG-03)
// -------------------------------------------------------------
export const stepDetailsSchema = z.object({
  tagline: z
    .string()
    .trim()
    .min(5, { message: 'Tagline must be at least 5 characters' })
    .max(120, { message: 'Tagline cannot exceed 120 characters' })
    .refine((val) => !containsContactInfo(val), {
      message: 'Contact details (phone/email/links) cannot be included in tagline.',
    }),
  about: z
    .string()
    .trim()
    .min(100, { message: 'About description must be at least 100 characters' })
    .max(1500, { message: 'About description cannot exceed 1500 characters' })
    .refine((val) => !containsContactInfo(val), {
      message: 'Contact details are shared only after you connect on the platform.',
    }),
  foundedYear: z.number().int().min(1950).max(new Date().getFullYear()),
  yearsExperience: z.number().int().min(0).max(60),
  teamSize: z.number().int().min(1).max(500),
  specialties: z
    .array(z.string())
    .min(1, { message: 'Pick at least 1 specialty' })
    .max(8, { message: 'Maximum 8 specialties allowed' }),
  styles: z.array(z.string()).min(1, { message: 'Pick at least 1 design style' }).max(5),
  languages: z.array(z.string()).min(1, { message: 'Select at least 1 spoken language' }),
  websiteUrl: z
    .string()
    .url({ message: 'Enter a valid URL (starting with https://)' })
    .startsWith('https://', { message: 'Website must use secure https:// protocol' })
    .optional()
    .or(z.literal('')),
});

export type StepDetailsInput = z.infer<typeof stepDetailsSchema>;

// -------------------------------------------------------------
// Step 5: Identity & Tax (KYC-01, KYC-02, KYC-05)
// -------------------------------------------------------------
export const stepIdentitySchema = z
  .object({
    panNumber: panSchema,
    panHolderName: personNameSchema,
    gstinNumber: z
      .string()
      .trim()
      .transform((val) => val.toUpperCase())
      .optional()
      .or(z.literal('')),
    businessProofType: z
      .enum(['UDYAM', 'SHOP_ESTABLISHMENT', 'INCORPORATION_CERT', 'PARTNERSHIP_DEED', 'TRADE_LICENCE'])
      .optional(),
    coaNumber: z
      .string()
      .regex(/^CA\/\d{4}\/\d{5}$/, { message: 'Enter a valid COA number (e.g. CA/2018/12345)' })
      .optional()
      .or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    // If GSTIN is entered, validate format and verify embedded PAN matches PAN
    if (data.gstinNumber && data.gstinNumber.length > 0) {
      const gstinResult = gstinSchema.safeParse(data.gstinNumber);
      if (!gstinResult.success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['gstinNumber'],
          message: gstinResult.error.issues[0]?.message || 'Invalid GSTIN format',
        });
      } else {
        const matches = validateGstinMatchesPan(data.gstinNumber, data.panNumber);
        if (!matches) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['gstinNumber'],
            message: 'This GST number does not match your PAN',
          });
        }
      }
    }
  });

export type StepIdentityInput = z.infer<typeof stepIdentitySchema>;

// -------------------------------------------------------------
// Step 6: References for Contractors & Supervisors (KYC-09)
// -------------------------------------------------------------
export const stepReferencesSchema = z.object({
  ref1Name: personNameSchema,
  ref1Phone: z.string().regex(/^[6-9][0-9]{9}$/, { message: 'Enter a valid 10-digit mobile number' }),
  ref1Relationship: z.string().min(3, { message: 'Describe relationship (e.g. Past Client, Project Architect)' }),
  ref2Name: personNameSchema,
  ref2Phone: z.string().regex(/^[6-9][0-9]{9}$/, { message: 'Enter a valid 10-digit mobile number' }),
  ref2Relationship: z.string().min(3, { message: 'Describe relationship (e.g. Past Client, General Contractor)' }),
});

export type StepReferencesInput = z.infer<typeof stepReferencesSchema>;

// -------------------------------------------------------------
// Step 7: Bank / UPI Payout (KYC-06, KYC-07, PAY-04)
// -------------------------------------------------------------
export const stepPayoutSchema = z
  .object({
    payoutType: z.enum(['BANK', 'UPI']),
    accountHolderName: personNameSchema,
    bankAccountNumber: bankAccountSchema.optional().or(z.literal('')),
    confirmBankAccountNumber: z.string().optional().or(z.literal('')),
    ifscCode: ifscSchema.optional().or(z.literal('')),
    upiId: upiIdSchema.optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.payoutType === 'BANK') {
      if (!data.bankAccountNumber || data.bankAccountNumber.length < 9) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bankAccountNumber'],
          message: 'Bank account number is required',
        });
      }
      if (data.bankAccountNumber !== data.confirmBankAccountNumber) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['confirmBankAccountNumber'],
          message: 'Bank account numbers do not match',
        });
      }
      if (!data.ifscCode || data.ifscCode.length < 11) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['ifscCode'],
          message: 'Enter a valid 11-character IFSC code',
        });
      }
    } else if (data.payoutType === 'UPI') {
      if (!data.upiId || data.upiId.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['upiId'],
          message: 'Enter a valid UPI ID (e.g. name@okhdfcbank)',
        });
      }
    }
  });

export type StepPayoutInput = z.infer<typeof stepPayoutSchema>;

// -------------------------------------------------------------
// Step 8: Preferences & Capacity (PREF-01, PREF-02)
// -------------------------------------------------------------
export const stepPreferencesSchema = z.object({
  serviceCities: z.array(z.string()).min(1, { message: 'Select at least 1 city where you accept work' }),
  budgetBands: z.array(z.string()).min(1, { message: 'Select at least 1 budget band' }),
  dailyLeadCap: z.number().int().min(1).max(20).default(5),
  maxActiveProjects: z.number().int().min(1).max(50).default(5),
  availability: z.enum(['ACCEPTING', 'BUSY', 'ON_LEAVE']).default('ACCEPTING'),
});

export type StepPreferencesInput = z.infer<typeof stepPreferencesSchema>;

// -------------------------------------------------------------
// Step 10: Agreements & Consent (SEC-04)
// -------------------------------------------------------------
export const stepAgreementsSchema = z.object({
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must agree to the Terms of Service to proceed' }),
  }),
  acceptKycProcessing: z.literal(true, {
    errorMap: () => ({ message: 'You must consent to identity & business verification checks' }),
  }),
  acceptPrivacyPolicy: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the Privacy Policy' }),
  }),
});

export type StepAgreementsInput = z.infer<typeof stepAgreementsSchema>;

// -------------------------------------------------------------
// Role Step Configuration Matrix (Section 3 of SPEC.md)
// -------------------------------------------------------------
export type StepRequirement = 'REQUIRED' | 'OPTIONAL' | 'NOT_APPLICABLE';

export interface StepDefinition {
  key: string;
  title: string;
  shortDesc: string;
  weight: number; // weight towards 100% profile strength
  requirement: StepRequirement;
}

export const ROLE_STEP_REQUIREMENTS: Record<StakeholderRole, Record<string, StepRequirement>> = {
  STUDIO: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'REQUIRED',
    step5_identity: 'REQUIRED',
    step6_references: 'OPTIONAL',
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
  FREELANCER: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'REQUIRED',
    step5_identity: 'REQUIRED',
    step6_references: 'OPTIONAL',
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
  VISUALISER_3D: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'REQUIRED',
    step5_identity: 'REQUIRED',
    step6_references: 'OPTIONAL',
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
  ARCHITECT: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'REQUIRED',
    step5_identity: 'REQUIRED', // Includes COA
    step6_references: 'OPTIONAL',
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
  CONTRACTOR: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'REQUIRED', // Work photos
    step5_identity: 'REQUIRED',
    step6_references: 'REQUIRED', // 2 references required if no GST
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
  SUPPLIER: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'NOT_APPLICABLE',
    step5_identity: 'REQUIRED', // GSTIN mandatory
    step6_references: 'OPTIONAL',
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
  MANUFACTURER: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'OPTIONAL',
    step5_identity: 'REQUIRED', // GSTIN mandatory
    step6_references: 'OPTIONAL',
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
  SITE_SUPERVISOR: {
    step2_org: 'REQUIRED',
    step3_details: 'REQUIRED',
    step4_portfolio: 'OPTIONAL',
    step5_identity: 'REQUIRED',
    step6_references: 'REQUIRED',
    step7_payout: 'REQUIRED',
    step8_preferences: 'REQUIRED',
    step10_agreements: 'REQUIRED',
  },
};

// -------------------------------------------------------------
// Profile Strength Engine (WIZ-02)
// -------------------------------------------------------------
export interface ProfileStrengthResult {
  score: number; // 0 - 100
  completedSteps: string[];
  incompleteSteps: string[];
  nextBestAction: string;
}

export function calculateProfileStrength(
  role: StakeholderRole,
  stepData: Record<string, any>
): ProfileStrengthResult {
  const requirements = ROLE_STEP_REQUIREMENTS[role] || ROLE_STEP_REQUIREMENTS.STUDIO;
  
  const stepWeights: Record<string, { weight: number; label: string; action: string }> = {
    step2_org: { weight: 15, label: 'Identity', action: 'Complete business & registered address (+15%)' },
    step3_details: { weight: 20, label: 'About & Specialties', action: 'Add bio, specialties, and experience (+20%)' },
    step4_portfolio: { weight: 20, label: 'Portfolio', action: 'Upload project photos with high-res images (+20%)' },
    step5_identity: { weight: 20, label: 'PAN & GSTIN Verification', action: 'Add PAN & GSTIN details (+20%)' },
    step6_references: { weight: 10, label: 'Client References', action: 'Add 2 past client references (+10%)' },
    step7_payout: { weight: 15, label: 'Bank Payout', action: 'Add bank account for verified payouts (+15%)' },
    step8_preferences: { weight: 10, label: 'Service Preferences', action: 'Configure service cities & budget bands (+10%)' },
    step10_agreements: { weight: 5, label: 'Agreements & Consent', action: 'Review and accept agreements & consent (+5%)' },
  };

  let totalWeight = 0;
  let earnedWeight = 0;
  const completedSteps: string[] = [];
  const incompleteSteps: string[] = [];
  let nextBestAction = 'Submit your application for review';

  for (const [stepKey, req] of Object.entries(requirements)) {
    if (req === 'NOT_APPLICABLE') continue;
    
    const info = stepWeights[stepKey] || { weight: 10, label: stepKey, action: `Complete ${stepKey}` };
    totalWeight += info.weight;

    const data = stepData[stepKey];
    const isCompleted = data && typeof data === 'object' && Object.keys(data).length > 0;

    if (isCompleted) {
      earnedWeight += info.weight;
      completedSteps.push(stepKey);
    } else {
      incompleteSteps.push(stepKey);
      if (nextBestAction === 'Submit your application for review') {
        nextBestAction = info.action;
      }
    }
  }

  const score = totalWeight > 0 ? Math.min(100, Math.round((earnedWeight / totalWeight) * 100)) : 0;

  return {
    score,
    completedSteps,
    incompleteSteps,
    nextBestAction: score === 100 ? 'All steps complete. Submit for verification!' : nextBestAction,
  };
}
