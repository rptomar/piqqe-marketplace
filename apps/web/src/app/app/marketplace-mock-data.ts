export interface MarketplaceLead {
  id: string;
  leadRef: string;
  leadCycle: number;
  tierCode: 'ELITE' | 'PREMIUM' | 'STANDARD';
  score: number;
  matchScore: number;
  city: string;
  locality: string;
  propertyType: string;
  bhk: string;
  scope: string[];
  budgetBand: string;
  startTimeline: string;
  propertyStatus: string;
  decisionMakerType: string;
  preferredMeetingWindow: string;
  phoneVerified: boolean;
  studioCallConsent: boolean;
  qualifiedAt: string;
  maxStudios: number;
  buyersCount: number;
  isExclusive: boolean;
  basePrice: number;
  priorityWindowRemainingMins?: number;
  scoreBreakdown: {
    budget: number;
    timeline: number;
    property: number;
    phoneVerified: number;
    decisionMaker: number;
    scope: number;
    meeting: number;
  };
  clientProfile?: {
    nameMasked: string;
    avatarInitials: string;
    profession: string;
    familyComposition: string;
    housingIntent: string;
    renovationExperience: string;
    stylePreference: string;
    verificationBadge: string;
    floorPlanAttached: boolean;
    notesFromHomeowner?: string;
  };
  revealedContact?: {
    name: string;
    phone: string;
    whatsapp: string;
    email: string;
    fullAddress: string;
    purchasedAt: string;
    callClockMinutesLeft: number;
    callClockSecondsLeft: number;
  };
}

export interface PurchasedLeadPipeline {
  id: string;
  leadRef: string;
  homeownerName: string;
  phone: string;
  city: string;
  locality: string;
  propertyType: string;
  bhk: string;
  budgetBand: string;
  tierCode: 'ELITE' | 'PREMIUM' | 'STANDARD';
  purchasedAt: string;
  status: 'CALL_DUE' | 'CONTACTED' | 'MEETING_BOOKED' | 'MEETING_HELD' | 'WON' | 'LOST';
  callSlaRemainingSeconds: number;
  meetingDetails?: {
    date: string;
    time: string;
    location: string;
    confirmedByHomeowner: boolean;
    homeownerNotes?: string;
  };
  outcomeDetails?: {
    outcome: string;
    contractValue?: string;
    notes?: string;
  };
  claimDetails?: {
    claimedAt: string;
    reason: string;
    status: 'UNDER_REVIEW' | 'CREDITED' | 'REJECTED';
    creditAmount: number;
  };
}

export const INITIAL_LEADS: MarketplaceLead[] = [
  {
    id: 'lead_001',
    leadRef: 'PQ-NOI-8921',
    leadCycle: 1,
    tierCode: 'ELITE',
    score: 95,
    matchScore: 98,
    city: 'Noida',
    locality: 'Sector 128 (Jaypee Greens & Kalpataru Vista)',
    propertyType: 'Golf Course Penthouse Duplex',
    bhk: '4.5 BHK',
    scope: ['Full Architectural Turnkey', 'German Modular Kitchen', 'Terrace Pergola & Bar', 'Italian Fluted Marble'],
    budgetBand: '₹60,00,000 - ₹85,00,000',
    startTimeline: 'Immediate (Keys Handed Over)',
    propertyStatus: 'Ready for Fit-Out (Bare Shell)',
    decisionMakerType: 'Both Spouses Involved',
    preferredMeetingWindow: 'Weekday Evenings (6 PM - 8 PM)',
    phoneVerified: true,
    studioCallConsent: true,
    qualifiedAt: '10 mins ago',
    maxStudios: 1,
    buyersCount: 0,
    isExclusive: true,
    basePrice: 7500,
    priorityWindowRemainingMins: 14,
    scoreBreakdown: {
      budget: 98,
      timeline: 94,
      property: 98,
      phoneVerified: 100,
      decisionMaker: 96,
      scope: 92,
      meeting: 94,
    },
    clientProfile: {
      nameMasked: 'Gaurav & S. Sharma',
      avatarInitials: 'GS',
      profession: 'Fintech Co-Founder & Pediatric Surgeon',
      familyComposition: 'Couple + 2 Children + Golden Retriever',
      housingIntent: 'Permanent Luxury Residence • Bare Shell Handed Over',
      renovationExperience: 'Experienced Renovator (2nd Luxury Home)',
      stylePreference: 'Italian Fluted Marble & German Modular Kitchen',
      verificationBadge: 'Aadhaar OTP & DigiLocker Verified',
      floorPlanAttached: true,
      notesFromHomeowner: 'Looking for a turnkey studio with in-house architectural drafting. Floor plan already finalized.',
    },
    revealedContact: undefined,
  },
  {
    id: 'lead_002',
    leadRef: 'PQ-NOI-8842',
    leadCycle: 1,
    tierCode: 'PREMIUM',
    score: 88,
    matchScore: 95,
    city: 'Noida',
    locality: 'Sector 150 (Expressway • ATS Le Grandiose)',
    propertyType: 'Park Facing High-Rise Residence',
    bhk: '3.5 BHK',
    scope: ['Interior Architecture', 'Living & Master Suite Suite Design', 'Concealed Magnetic Track Lighting'],
    budgetBand: '₹38,00,000 - ₹52,00,000',
    startTimeline: 'Within 30 Days',
    propertyStatus: 'Possession Next Month',
    decisionMakerType: 'Property Owner (Corporate VP)',
    preferredMeetingWindow: 'Saturday Morning',
    phoneVerified: true,
    studioCallConsent: true,
    qualifiedAt: '32 mins ago',
    maxStudios: 3,
    buyersCount: 1,
    isExclusive: false,
    basePrice: 4500,
    scoreBreakdown: {
      budget: 90,
      timeline: 86,
      property: 92,
      phoneVerified: 100,
      decisionMaker: 90,
      scope: 84,
      meeting: 88,
    },
    clientProfile: {
      nameMasked: 'Rakesh & M. Kulkarni',
      avatarInitials: 'RK',
      profession: 'Corporate VP (Global Tech MNC) & Architect Spouse',
      familyComposition: 'Nuclear Family (3 Members)',
      housingIntent: 'Possession in 30 Days • Immediate Interior Start',
      renovationExperience: 'Experienced Renovator (Spouse has design background)',
      stylePreference: 'Japandi & Warm Teak with Magnetic Concealed Track Lighting',
      verificationBadge: 'Corporate Email & Phone OTP Verified',
      floorPlanAttached: true,
      notesFromHomeowner: 'Need moodboards and turnkey execution. Prefer Saturday site walkthrough.',
    },
    revealedContact: undefined,
  },
  {
    id: 'lead_003',
    leadRef: 'PQ-NOI-7419',
    leadCycle: 1,
    tierCode: 'PREMIUM',
    score: 85,
    matchScore: 92,
    city: 'Noida',
    locality: 'Sector 44 (Elite Bungalow Enclave)',
    propertyType: 'Independent Luxury Villa',
    bhk: '4 BHK',
    scope: ['Full Scope Renovation', 'Bespoke Teak Millwork', 'Contemporary Japandi Theme'],
    budgetBand: '₹45,00,000 - ₹65,00,000',
    startTimeline: 'Within 45 Days',
    propertyStatus: 'Under Renovation (Finishing Stage)',
    decisionMakerType: 'Family Consultation',
    preferredMeetingWindow: 'Sunday Afternoon',
    phoneVerified: true,
    studioCallConsent: true,
    qualifiedAt: '1 hour ago',
    maxStudios: 3,
    buyersCount: 0,
    isExclusive: false,
    basePrice: 4500,
    scoreBreakdown: {
      budget: 86,
      timeline: 82,
      property: 88,
      phoneVerified: 100,
      decisionMaker: 86,
      scope: 82,
      meeting: 85,
    },
    clientProfile: {
      nameMasked: 'Vikram & N. Kapoor',
      avatarInitials: 'VK',
      profession: 'Industrialist & Luxury Retail Brand Director',
      familyComposition: 'Joint Family (3 Generations Living Together)',
      housingIntent: 'Full Independent Bungalow Renovation Handover',
      renovationExperience: 'Experienced Renovator (3rd Project)',
      stylePreference: 'Contemporary Classical with Teak Millwork & Courtyard Greenery',
      verificationBadge: 'Title Deed & Govt ID Verified Homeowner',
      floorPlanAttached: true,
      notesFromHomeowner: 'Family decision maker will attend Sunday meeting. Need durable luxury finishes.',
    },
    revealedContact: undefined,
  },
  {
    id: 'lead_004',
    leadRef: 'PQ-NOI-6520',
    leadCycle: 1,
    tierCode: 'STANDARD',
    score: 79,
    matchScore: 84,
    city: 'Noida',
    locality: 'Sector 104 (Boutique Hub • Sector 107 Corridor)',
    propertyType: 'Premium Apartment',
    bhk: '3 BHK',
    scope: ['Modular Kitchen & Island', 'False Ceiling & Ambient Lighting', 'Wardrobes & Storage'],
    budgetBand: '₹22,00,000 - ₹32,00,000',
    startTimeline: 'Flexible (60 Days)',
    propertyStatus: 'Ready to Move',
    decisionMakerType: 'Individual Professional (IT Sector)',
    preferredMeetingWindow: 'Weekday Afternoons',
    phoneVerified: true,
    studioCallConsent: true,
    qualifiedAt: '2 hours ago',
    maxStudios: 3,
    buyersCount: 2,
    isExclusive: false,
    basePrice: 2500,
    scoreBreakdown: {
      budget: 80,
      timeline: 76,
      property: 82,
      phoneVerified: 100,
      decisionMaker: 82,
      scope: 78,
      meeting: 80,
    },
    clientProfile: {
      nameMasked: 'Ankit & P. Mathur',
      avatarInitials: 'AM',
      profession: 'Senior Principal Product Manager (Noida Tech Hub)',
      familyComposition: 'Young Married Couple',
      housingIntent: 'First Dream Home • Ready to Move Flat',
      renovationExperience: 'First-Time Homeowner (Guided Fitout Needed)',
      stylePreference: 'Modern Minimalist & Clean False Ceiling Profiles',
      verificationBadge: 'Aadhaar OTP Verified',
      floorPlanAttached: false,
      notesFromHomeowner: 'Keys in hand. Want modular kitchen and wardrobes done first before moving in.',
    },
    revealedContact: undefined,
  },
];

export const INITIAL_PURCHASED_PIPELINE: PurchasedLeadPipeline[] = [
  {
    id: 'pur_101',
    leadRef: 'PQ-NOI-8720',
    homeownerName: 'Sunil & Ritu Singhania',
    phone: '+91 98101 44552',
    city: 'Noida',
    locality: 'Sector 137 (Expressway • Paras Tierea)',
    propertyType: 'High-Rise Park Facing',
    bhk: '3 BHK',
    budgetBand: '₹38,00,000 - ₹48,00,000',
    tierCode: 'PREMIUM',
    purchasedAt: '18 mins ago',
    status: 'CALL_DUE',
    callSlaRemainingSeconds: 712, // ~11m 52s remaining
  },
  {
    id: 'pur_102',
    leadRef: 'PQ-NOI-8651',
    homeownerName: 'Dr. Alok Merchant',
    phone: '+91 98184 11229',
    city: 'Noida',
    locality: 'Sector 128 (Jaypee Greens Golf Villas)',
    propertyType: 'Golf Course Villa',
    bhk: '5 BHK',
    budgetBand: '₹75,00,000 - ₹1,10,00,000',
    tierCode: 'ELITE',
    purchasedAt: 'Yesterday',
    status: 'MEETING_BOOKED',
    callSlaRemainingSeconds: 0,
    meetingDetails: {
      date: 'Tomorrow, Oct 18',
      time: '11:30 AM',
      location: 'Site Meeting • Jaypee Greens, Pavilion Court, Villa 18',
      confirmedByHomeowner: true,
      homeownerNotes: 'Confirmed with WhatsApp OTP. Client will bring floor layout plans.',
    },
  },
  {
    id: 'pur_103',
    leadRef: 'PQ-NOI-7310',
    homeownerName: 'Neha & Kedar Joshi',
    phone: '+91 98112 88990',
    city: 'Noida',
    locality: 'Sector 78 (Mahagun Mezzaria, Central Noida)',
    propertyType: 'Luxury High-Rise',
    bhk: '4 BHK',
    budgetBand: '₹50,00,000 - ₹70,00,000',
    tierCode: 'PREMIUM',
    purchasedAt: '3 days ago',
    status: 'MEETING_HELD',
    callSlaRemainingSeconds: 0,
    meetingDetails: {
      date: 'Oct 15, 2026',
      time: '4:00 PM',
      location: 'Client Residence • Tower Aspen, Apt 1902',
      confirmedByHomeowner: true,
    },
    outcomeDetails: {
      outcome: 'Design Proposal Shared • Follow up on Monday',
      contractValue: '₹56,00,000',
    },
  },
  {
    id: 'pur_104',
    leadRef: 'PQ-NOI-8519',
    homeownerName: 'Rohan Mehra',
    phone: '+91 98102 00331',
    city: 'Noida',
    locality: 'Sector 150 (Godrej Palm Retreat)',
    propertyType: 'Resort Style Residence',
    bhk: '3 BHK',
    budgetBand: '₹35,00,000 - ₹45,00,000',
    tierCode: 'PREMIUM',
    purchasedAt: '5 days ago',
    status: 'WON',
    callSlaRemainingSeconds: 0,
    meetingDetails: {
      date: 'Oct 12, 2026',
      time: '2:00 PM',
      location: 'Studio Office • Sector 104 Experience Center',
      confirmedByHomeowner: true,
    },
    outcomeDetails: {
      outcome: 'Turnkey Contract Signed • Token Advance Paid',
      contractValue: '₹41,50,000',
    },
  },
];

export const INITIAL_WALLET_STATE = {
  freeLeadsRemaining: 1, // First lead 100% free!
  balanceCurrencyPaise: 1450000, // ₹14,500.00
  holdBalancePaise: 0,
  ledgerEntries: [
    {
      id: 'led_01',
      date: 'Just now',
      type: 'FREE_GRANT',
      category: 'WELCOME_BONUS',
      description: 'First Free Premium Lead Grant upon Studio Verification (L2)',
      creditsChange: '+1 Free Lead',
      amountChange: '₹0.00',
      balanceCredits: 1,
      balanceINR: '₹14,500.00',
    },
    {
      id: 'led_02',
      date: 'Yesterday, 14:20',
      type: 'TOP_UP',
      category: 'WALLET_TOPUP',
      description: 'Studio Top-Up Pack (5 Leads + 18% GST Invoice #PQ-NOI-2026-081)',
      creditsChange: '+5 Credits',
      amountChange: '+₹14,500.00',
      balanceCredits: 0,
      balanceINR: '₹14,500.00',
    },
  ],
};
