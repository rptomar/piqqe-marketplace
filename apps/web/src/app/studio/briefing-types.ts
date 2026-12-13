export type BriefingPanelTab = 'PROJECT' | 'BRIEF' | 'LIFESTYLE' | 'CHECKLIST' | 'DOCS';

export type CallStatus = 'SCHEDULED' | 'IN_CALL' | 'COMPLETED';

export interface BriefingAttachedDoc {
  id: string;
  name: string;
  category: 'FLOOR_PLAN' | 'SITE_PHOTO' | 'INSPIRATION';
  sizeLabel: string;
  uploadedAt: string;
}

export interface GeneratedMomEntry {
  id: string;
  version: string;
  createdAt: string;
  durationLabel: string;
  attendees: string;
  summaryText: string;
  highlights: string[];
}

export interface HandoverChecklistState {
  // Project Details
  clientInfoComplete: boolean;
  budgetRangeConfirmed: boolean;
  projectTimelineAgreed: boolean;
  projectScopeDocumented: boolean;
  // Design Requirements
  designBriefFinalized: boolean;
  stylePreferencesSet: boolean;
  materialPreferencesSet: boolean;
  functionalRequirementsSet: boolean;
  // Client Profile
  familyDetailsComplete: boolean;
  lifestylePatternsDocumented: boolean;
  preferencesCaptured: boolean;
  specialRequirementsNoted: boolean;
  // Documentation
  momCreated: boolean;
  moodboardsUploaded: boolean;
  siteConstraintsNoted: boolean;
  designerAssigned: boolean;
  // Final Approvals
  clientApprovalOnBrief: boolean;
  budgetApprovalReceived: boolean;
  readyForBoqGeneration: boolean;
}

export interface BriefingCallData {
  // Presales Workflow & Live Call
  assignedDesigner: string;
  presalesStage: number; // 1..6
  callType: 'DISCOVERY_CALL_1' | 'DESIGN_BRIEF_SYNC' | 'SITE_WALKTHROUGH';
  callStatus: CallStatus;
  callScheduledFor: string;
  callDurationSeconds: number;

  // Project Details
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  secondaryDecisionMaker: string;
  configuration: string;
  projectType: 'Residential' | 'Commercial' | 'Hospitality / Retail' | 'Renovation';
  estimatedBudgetLakhs: number;
  carpetAreaSqFt: number;
  possessionStatus:
    | 'Bare Shell'
    | 'Builder Finish'
    | 'Ready for Interior Fit-out'
    | 'Occupied Renovation';
  targetDays: number;
  cityLocality: string;

  // Design Brief
  designStyles: string[];
  colorPaletteTone: string;
  colorPaletteNotes: string;
  materialPreferences: string;
  lightingAutomationTier:
    | 'Standard Architectural Lighting'
    | 'Hybrid Smart Dimmers & Magnetic Tracks'
    | 'Full KNX / Lutron Scene Automation';
  vastuCompliance: 'Not Required' | 'Basic Directional Alignment' | 'Strict Vastu Compliance';
  sustainabilityLowVoc: boolean;
  specialRequirements: string;
  referenceLinks: string;
  briefStatus: 'DRAFT' | 'FINALIZED';

  // Client Profile & Lifestyle
  familyMembersCount: string;
  ageGroups: string;
  occupations: string;
  pets: string;
  entertainingFrequency: string;
  cookingHabits: string;
  workFromHome: boolean;
  wfhWorkstations: number;
  hobbySpaces: string;
  storageNeeds: string;
  maintenanceLevel: string;
  timelineFlexibility: string;
  budgetFlexibility: string;
  priorityRoomIds: string[];
  profileCompleted: boolean;

  // Handover Checklist & Notes
  checklist: HandoverChecklistState;
  handoverNotes: string;
  handoverCompleted: boolean;

  // Docs & Versioned MOMs
  attachedDocs: BriefingAttachedDoc[];
  generatedMoms: GeneratedMomEntry[];
  lastSavedAt: string;
}

export const STUDIO_DESIGNER_ROSTER = [
  'Ar. Rohan Varma (Principal)',
  'Ar. Meera Krishnan (Senior Spatial Lead)',
  'Kunal Deshmukh (Presales & BOQ Specialist)',
  'Priya Kapoor (Luxury FF&E Lead)',
];

export const DESIGN_STYLE_OPTIONS = [
  'Quiet Luxury',
  'Modern Minimalist',
  'Japandi Warm',
  'Neo-Classical',
  'Contemporary Indian',
  'Biophilic Organic',
  'Industrial Loft',
];

export const COLOR_PALETTE_PRESETS = [
  { name: 'Warm Travertine & Brass', swatches: ['#FAF7F2', '#D6CFC4', '#B8924A', '#2C2A29'] },
  { name: 'Emerald, Oak & Statuario', swatches: ['#0F262C', '#1F4E5A', '#8D6E4E', '#F3F1EC'] },
  { name: 'Greige Linen & Charcoal', swatches: ['#EAE6DF', '#B8B0A4', '#4B4B4D', '#1B1B1F'] },
  { name: 'Terracotta & Sage Calm', swatches: ['#C27D5E', '#8FA89B', '#F4EFE6', '#3B342E'] },
];

export const LIVE_CALL_QUICK_TAGS = [
  'Vastu Pooja Unit',
  'Island Kitchen',
  'WFH Acoustic Zone',
  'Pet-Proof Upholstery',
  'Elder Anti-Skid Bath',
  'Fluted Wood Media Wall',
  'Motorized Sheers',
  'Walk-in Wardrobe Sensor LED',
];

export const CHECKLIST_GROUPS: {
  title: string;
  items: { key: keyof HandoverChecklistState; label: string }[];
}[] = [
  {
    title: 'Project Details',
    items: [
      { key: 'clientInfoComplete', label: 'Client Information Complete' },
      { key: 'budgetRangeConfirmed', label: 'Budget Range Confirmed' },
      { key: 'projectTimelineAgreed', label: 'Project Timeline Agreed' },
      { key: 'projectScopeDocumented', label: 'Project Scope Documented' },
    ],
  },
  {
    title: 'Design Requirements',
    items: [
      { key: 'designBriefFinalized', label: 'Design Brief Finalized' },
      { key: 'stylePreferencesSet', label: 'Style Preferences Set' },
      { key: 'materialPreferencesSet', label: 'Material Preferences Set' },
      { key: 'functionalRequirementsSet', label: 'Functional Requirements Set' },
    ],
  },
  {
    title: 'Client Profile',
    items: [
      { key: 'familyDetailsComplete', label: 'Family Details Complete' },
      { key: 'lifestylePatternsDocumented', label: 'Lifestyle Patterns Documented' },
      { key: 'preferencesCaptured', label: 'Preferences Captured' },
      { key: 'specialRequirementsNoted', label: 'Special Requirements Noted' },
    ],
  },
  {
    title: 'Documentation',
    items: [
      { key: 'momCreated', label: 'Meeting Minutes (MOM) Created' },
      { key: 'moodboardsUploaded', label: 'Reference / Moodboards Linked' },
      { key: 'siteConstraintsNoted', label: 'Site Constraints Noted' },
      { key: 'designerAssigned', label: 'Designer Assigned' },
    ],
  },
  {
    title: 'Final Approvals',
    items: [
      { key: 'clientApprovalOnBrief', label: 'Client Approval on Design Brief' },
      { key: 'budgetApprovalReceived', label: 'Budget Approval Received' },
      { key: 'readyForBoqGeneration', label: 'Ready for Moodboard & BOQ' },
    ],
  },
];

export const INITIAL_BRIEFING_CALL_DATA: BriefingCallData = {
  assignedDesigner: 'Ar. Rohan Varma (Principal)',
  presalesStage: 2,
  callType: 'DISCOVERY_CALL_1',
  callStatus: 'IN_CALL',
  callScheduledFor: 'Today, 11:00 AM IST',
  callDurationSeconds: 0,

  clientName: 'Vikram & Ananya Malhotra',
  clientEmail: 'vikram.malhotra@gmail.com',
  clientPhone: '+91 98112 34567',
  secondaryDecisionMaker: 'Ananya Malhotra (Co-Owner)',
  configuration: '3 BHK Duplex',
  projectType: 'Residential',
  estimatedBudgetLakhs: 48,
  carpetAreaSqFt: 2450,
  possessionStatus: 'Builder Finish',
  targetDays: 60,
  cityLocality: 'Sector 150, Noida Expressway',

  designStyles: ['Quiet Luxury', 'Japandi Warm'],
  colorPaletteTone: 'Emerald, Oak & Statuario',
  colorPaletteNotes:
    'Warm ivory walls (#F6F5F2), smoked European oak millwork, brushed imperial brass trims, deep emerald velvet focal sofa.',
  materialPreferences:
    'Italian Statuario marble in foyer/living, HDHMR + anti-fingerprint matte acrylic in kitchen, engineered herringbone oak in master suite.',
  lightingAutomationTier: 'Hybrid Smart Dimmers & Magnetic Tracks',
  vastuCompliance: 'Basic Directional Alignment',
  sustainabilityLowVoc: true,
  specialRequirements:
    'Integrated concealed Pooja niche near dining, acoustic fabric panelling in master headboard, recessed curtain pelmets.',
  referenceLinks: 'https://pinterest.com/studiovarma/noida-quiet-luxury-suite',
  briefStatus: 'DRAFT',

  familyMembersCount: '4 members',
  ageGroups: 'Adults (2), Kids (2 - Ages 7 & 11)',
  occupations: 'Tech Executive & Brand Strategist',
  pets: '1 Golden Retriever (need scratch-resistant fabrics)',
  entertainingFrequency: 'Monthly Gatherings',
  cookingHabits: 'Daily Indian Home Cooking + Baking',
  workFromHome: true,
  wfhWorkstations: 2,
  hobbySpaces: 'Balcony herb bar & Reading corner',
  storageNeeds: 'Floor-to-ceiling wardrobes, 40-pair foyer shoe pullout, tall pantry unit',
  maintenanceLevel: 'Balanced Luxury (Veneer + Acrylic)',
  timelineFlexibility: 'Strict Move-in Deadline',
  budgetFlexibility: '+10–15% Buffer for Hero Pieces',
  priorityRoomIds: ['room_living', 'room_kitchen', 'room_master_bed'],
  profileCompleted: false,

  checklist: {
    clientInfoComplete: true,
    budgetRangeConfirmed: true,
    projectTimelineAgreed: false,
    projectScopeDocumented: false,
    designBriefFinalized: false,
    stylePreferencesSet: true,
    materialPreferencesSet: true,
    functionalRequirementsSet: false,
    familyDetailsComplete: true,
    lifestylePatternsDocumented: false,
    preferencesCaptured: false,
    specialRequirementsNoted: true,
    momCreated: false,
    moodboardsUploaded: false,
    siteConstraintsNoted: false,
    designerAssigned: true,
    clientApprovalOnBrief: false,
    budgetApprovalReceived: false,
    readyForBoqGeneration: false,
  },
  handoverNotes: '',
  handoverCompleted: false,

  attachedDocs: [
    {
      id: 'doc_cad_1',
      name: 'Sector150_Duplex_Architectural_CAD.svg',
      category: 'FLOOR_PLAN',
      sizeLabel: 'Vector CAD',
      uploadedAt: 'Verified Blueprint',
    },
  ],
  generatedMoms: [],
  lastSavedAt: 'Unsaved live session',
};
