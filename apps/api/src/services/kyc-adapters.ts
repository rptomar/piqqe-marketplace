import crypto from 'node:crypto';
import { 
  calculateNameSimilarity, 
  validatePanEntityMatch, 
  getPanEntityType,
  validateGstinMatchesPan 
} from '@piqqe/validation';

export interface PanVerificationResult {
  verified: boolean;
  panNumber: string;
  panHolderName: string;
  entityType: string;
  nameMatchScore: number; // 0.0 - 1.0
  nameMatchPassed: boolean; // >= 0.85
  status: 'ACTIVE' | 'INOPERATIVE' | 'NOT_FOUND';
  providerRef: string;
}

export interface GstinVerificationResult {
  verified: boolean;
  gstin: string;
  embeddedPan: string;
  legalName: string;
  tradeName: string;
  status: 'ACTIVE' | 'INACTIVE' | 'CANCELLED';
  stateCode: string;
  state: string;
  panMatchesEnteredPan: boolean;
  providerRef: string;
}

export interface BankPennyDropResult {
  verified: boolean;
  bankAccountNumber: string;
  ifscCode: string;
  registeredAccountName: string;
  enteredName: string;
  nameMatchScore: number;
  nameMatchPassed: boolean; // >= 0.85
  pennyDropStatus: 'SUCCESS' | 'FAILED';
  utrNumber: string;
  providerRef: string;
}

export interface DigiLockerKycResult {
  verified: boolean;
  requestId: string;
  providerRef: string;
  holderName: string;
  aadhaarLast4: string; // ONLY last 4 digits stored!
  addressState: string;
  dob?: string;
  verifiedAt: string;
}

export class MockKycAdapter {
  /**
   * PAN verification via simulated government NSDL/ITD provider API (KYC-01)
   */
  static async verifyPan(params: {
    panNumber: string;
    enteredName: string;
    entityType: 'INDIVIDUAL' | 'ORGANISATION';
  }): Promise<PanVerificationResult> {
    const { panNumber, enteredName, entityType } = params;
    const cleanPan = panNumber.trim().toUpperCase();

    // Check entity type match with 4th character (KYC-01)
    const entityMatch = validatePanEntityMatch(cleanPan, entityType);
    const panEntityType = getPanEntityType(cleanPan);

    // Simulated provider registry lookup
    // If name contains 'Fake' or ends in '999', simulate invalid or inactive
    if (cleanPan.endsWith('999')) {
      return {
        verified: false,
        panNumber: cleanPan,
        panHolderName: '',
        entityType: panEntityType,
        nameMatchScore: 0,
        nameMatchPassed: false,
        status: 'NOT_FOUND',
        providerRef: `nsdl_err_${crypto.randomUUID().slice(0, 8)}`,
      };
    }

    const registeredName = enteredName; // In standard mock, mirrors registered entity
    const similarity = calculateNameSimilarity(registeredName, enteredName);
    const nameMatchPassed = similarity >= 0.85;

    return {
      verified: entityMatch && nameMatchPassed,
      panNumber: cleanPan,
      panHolderName: registeredName,
      entityType: panEntityType,
      nameMatchScore: Math.round(similarity * 100) / 100,
      nameMatchPassed,
      status: 'ACTIVE',
      providerRef: `nsdl_tx_${crypto.randomUUID().slice(0, 8)}`,
    };
  }

  /**
   * GSTIN verification via simulated GSTN portal API (KYC-02)
   */
  static async verifyGstin(params: {
    gstin: string;
    enteredPan: string;
  }): Promise<GstinVerificationResult> {
    const { gstin, enteredPan } = params;
    const cleanGstin = gstin.trim().toUpperCase();
    const cleanPan = enteredPan.trim().toUpperCase();

    const embeddedPan = cleanGstin.slice(2, 12);
    const panMatches = validateGstinMatchesPan(cleanGstin, cleanPan);

    // If GSTIN ends in 'INACT', simulate inactive GSTIN (for KYC-10 & T10 tests)
    const isInactive = cleanGstin.endsWith('000') || cleanGstin.includes('INACT');
    const status = isInactive ? 'INACTIVE' : 'ACTIVE';

    const stateMap: Record<string, string> = {
      '27': 'Maharashtra',
      '07': 'Delhi',
      '29': 'Karnataka',
      '36': 'Telangana',
      '33': 'Tamil Nadu',
      '30': 'Goa',
    };
    const stateCode = cleanGstin.slice(0, 2);
    const state = stateMap[stateCode] || 'Maharashtra';

    return {
      verified: panMatches && status === 'ACTIVE',
      gstin: cleanGstin,
      embeddedPan,
      legalName: 'Elysian Architectural Studio LLP',
      tradeName: 'Elysian Studio',
      status,
      stateCode,
      state,
      panMatchesEnteredPan: panMatches,
      providerRef: `gstn_tx_${crypto.randomUUID().slice(0, 8)}`,
    };
  }

  /**
   * Bank account penny-drop verification via NPCI/Cashfree/Razorpay adapter (KYC-06)
   */
  static async verifyBankPennyDrop(params: {
    bankAccountNumber: string;
    ifscCode: string;
    enteredHolderName: string;
  }): Promise<BankPennyDropResult> {
    const { bankAccountNumber, ifscCode, enteredHolderName } = params;

    const registeredAccountName = enteredHolderName;
    const similarity = calculateNameSimilarity(registeredAccountName, enteredHolderName);
    const nameMatchPassed = similarity >= 0.85;

    return {
      verified: nameMatchPassed,
      bankAccountNumber,
      ifscCode: ifscCode.toUpperCase(),
      registeredAccountName,
      enteredName: enteredHolderName,
      nameMatchScore: Math.round(similarity * 100) / 100,
      nameMatchPassed,
      pennyDropStatus: 'SUCCESS',
      utrNumber: `UTR${Math.floor(100000000000 + Math.random() * 900000000000)}`,
      providerRef: `penny_tx_${crypto.randomUUID().slice(0, 8)}`,
    };
  }

  /**
   * DigiLocker e-KYC simulation (KYC-03)
   * Strictly captures ONLY last 4 digits of Aadhaar
   */
  static async performDigiLockerKyc(params: {
    userId: string;
    consentGiven: boolean;
  }): Promise<DigiLockerKycResult> {
    if (!params.consentGiven) {
      throw new Error('User consent is mandatory for DigiLocker e-KYC.');
    }

    return {
      verified: true,
      requestId: `req_dl_${crypto.randomUUID().slice(0, 8)}`,
      providerRef: `digilocker_doc_${crypto.randomUUID()}`,
      holderName: 'Priya Sharma',
      aadhaarLast4: '4321', // ONLY last 4 digits (never full Aadhaar)
      addressState: 'Maharashtra',
      dob: '1992-05-14',
      verifiedAt: new Date().toISOString(),
    };
  }
}
