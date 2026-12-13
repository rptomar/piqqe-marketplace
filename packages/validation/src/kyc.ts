import { z } from 'zod';
import { panSchema, gstinSchema, ifscSchema, bankAccountSchema } from './rules';

// -------------------------------------------------------------
// Name Matching Engine (KYC-01, KYC-06: >= 85% Match)
// -------------------------------------------------------------

/**
 * Calculates string similarity using normalized token overlap and Levenshtein distance.
 * Returns a score between 0.0 and 1.0 (100%).
 */
export function calculateNameSimilarity(nameA: string, nameB: string): number {
  if (!nameA || !nameB) return 0;

  const cleanA = nameA.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const cleanB = nameB.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '');

  if (cleanA === cleanB) return 1.0;

  // Token-based matching (handles middle names or initials, e.g. "Priya Sharma" vs "Priya K Sharma")
  const tokensA = cleanA.split(/\s+/).filter(Boolean);
  const tokensB = cleanB.split(/\s+/).filter(Boolean);

  let commonTokens = 0;
  for (const tA of tokensA) {
    if (tokensB.some((tB) => tB === tA || (tA.length === 1 && tB.startsWith(tA)) || (tB.length === 1 && tA.startsWith(tB)))) {
      commonTokens++;
    }
  }

  // Token containment: how much of the shorter name is contained in the longer name
  const minTokens = Math.min(tokensA.length, tokensB.length);
  const containmentScore = minTokens > 0 ? commonTokens / minTokens : 0;
  const tokenScore = (2 * commonTokens) / (tokensA.length + tokensB.length);
  const effectiveTokenScore = Math.max(tokenScore, containmentScore * 0.9);

  // Levenshtein distance on joined strings
  const lenA = cleanA.length;
  const lenB = cleanB.length;
  const matrix: number[][] = Array.from({ length: lenA + 1 }, () => Array(lenB + 1).fill(0));

  for (let i = 0; i <= lenA; i++) matrix[i][0] = i;
  for (let j = 0; j <= lenB; j++) matrix[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = cleanA[i - 1] === cleanB[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  const editDistance = matrix[lenA][lenB];
  const maxLen = Math.max(lenA, lenB);
  const charScore = maxLen === 0 ? 1 : 1 - editDistance / maxLen;

  // Weighted combination: token alignment is heavily favored for Indian names
  return Math.min(1.0, Math.max(effectiveTokenScore * 0.8 + charScore * 0.2, charScore));
}

// -------------------------------------------------------------
// PAN 4th Character Entity Matcher (KYC-01)
// -------------------------------------------------------------
export type PanEntityType = 'INDIVIDUAL' | 'COMPANY' | 'FIRM' | 'AOP' | 'TRUST' | 'HUF';

export function getPanEntityType(pan: string): PanEntityType | 'UNKNOWN' {
  if (!pan || pan.length < 4) return 'UNKNOWN';
  const char4 = pan[3].toUpperCase();
  switch (char4) {
    case 'P': return 'INDIVIDUAL';
    case 'C': return 'COMPANY';
    case 'F': return 'FIRM'; // Partnership / LLP
    case 'A': return 'AOP';
    case 'T': return 'TRUST';
    case 'H': return 'HUF';
    default: return 'UNKNOWN';
  }
}

export function validatePanEntityMatch(pan: string, entityType: 'INDIVIDUAL' | 'ORGANISATION'): boolean {
  const panType = getPanEntityType(pan);
  if (entityType === 'INDIVIDUAL') {
    return panType === 'INDIVIDUAL';
  }
  // ORGANISATION can be Company ('C'), Firm/LLP ('F'), or AOP ('A')
  return panType === 'COMPANY' || panType === 'FIRM' || panType === 'AOP' || panType === 'INDIVIDUAL'; // Proprietorship uses owner 'P' PAN
}

// -------------------------------------------------------------
// DigiLocker e-KYC Schema (KYC-03)
// Critical Rule: NEVER store full Aadhaar number, only last 4 digits
// -------------------------------------------------------------
export const digiLockerVerificationSchema = z.object({
  requestId: z.string(),
  referenceId: z.string(),
  status: z.enum(['SUCCESS', 'FAILED']),
  holderName: z.string(),
  dob: z.string().optional(),
  gender: z.enum(['M', 'F', 'O']).optional(),
  aadhaarLast4: z.string().regex(/^\d{4}$/, { message: 'Only last 4 digits of Aadhaar can be captured' }),
  careOf: z.string().optional(),
  addressState: z.string(),
  verifiedAt: z.string(),
});

export type DigiLockerVerification = z.infer<typeof digiLockerVerificationSchema>;

// -------------------------------------------------------------
// Blacklist Entry Schema (KYC-11)
// -------------------------------------------------------------
export const blacklistEntrySchema = z.object({
  type: z.enum(['PHONE', 'PAN', 'GSTIN', 'BANK_ACCOUNT', 'DEVICE_ID']),
  value: z.string().trim(),
  reason: z.string(),
  flaggedBy: z.string(),
  createdAt: z.date().optional(),
});

export type BlacklistEntry = z.infer<typeof blacklistEntrySchema>;
