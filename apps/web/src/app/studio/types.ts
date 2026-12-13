export type StudioRoleType = 
  | 'INTERIOR_DESIGNER'
  | 'FREELANCE_DESIGNER'
  | '3D_VISUALISER'
  | 'ARCHITECT'
  | 'TURNKEY_CONTRACTOR'
  | 'MODULAR_SPECIALIST';

export type ProjectStage = 'PRESALES' | 'DOP' | 'EXECUTION';

export interface StudioRole {
  id: StudioRoleType;
  title: string;
  subtitle?: string;
  badge?: string;
  experienceLabel?: string;
  defaultAesthetic?: string;
  deliverables?: string[];
}

export interface DesignerProfile {
  fullName: string;
  orgName: string; // Organisation (if any)
  email: string;
  phone: string;
  city: string;
  experience?: '0-2' | '3-5' | '6-10' | '10+';
  preferredAesthetic?: string;
}

export interface DesignProject {
  id: string;
  name: string;
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  propertyType: string;
  subTypeConfig?: string; // e.g. BHK type, Floor level, Storeys
  subTypeElevation?: string; // e.g. Floor band, Villa format, Covers
  carpetAreaSqFt: number;
  superAreaSqFt: number;
  budgetEstLakhs?: number;
  targetDays?: number;
  city?: string;
  locationArea?: string;
  createdAt: string;
  stage?: ProjectStage;
  statusLabel?: string;
  progressPercent?: number;
  currentVersion?: string;
  thumbnailUrl?: string;
  lastActivity?: string;
  executiveSummary?: string;
}

export interface DesignRoom {
  id: string;
  name: string;
  defaultName: string;
  roomType: 'LIVING' | 'MASTER_BEDROOM' | 'KITCHEN' | 'GUEST_BEDROOM' | 'BALCONY' | 'HOME_OFFICE' | 'BATHROOM' | 'DINING';
  styleSuggestion: string;
  dimensions: string; // e.g. "18'0\" × 14'6\""
  areaSqFt: number;
  isSelected: boolean;
  wallDivision: string;
  floorDivision: string;
  ceilingDivision: string;
  spaceDivision: string;
}

export interface FloorPlanData {
  hasFloorPlan: boolean;
  fileName?: string;
  fileType?: string; // 'image/png' | 'application/pdf' | etc.
  fileSizeKb?: number;
  dataUrl?: string; // Base64 or sample URL
  isSampleMock?: boolean;
  uploadedAt?: string;
}

export interface DivisionOptions {
  wallTypes: string[];
  floorTypes: string[];
  ceilingTypes: string[];
  spaceTypes: string[];
}

export interface StudioOnboardingState {
  role: StudioRoleType;
  profile: DesignerProfile;
  project: DesignProject;
  rooms: DesignRoom[];
  floorPlan: FloorPlanData;
  divisions: DivisionOptions;
  currentStep: number;
  isComplete: boolean;
  updatedAt: string;
}

export const STUDIO_ROLES: StudioRole[] = [
  {
    id: 'INTERIOR_DESIGNER',
    title: 'Interior Design Studio',
  },
  {
    id: 'FREELANCE_DESIGNER',
    title: 'Freelance Spatial Consultant',
  },
  {
    id: '3D_VISUALISER',
    title: '3D CGI Artist & Visualiser',
  },
  {
    id: 'ARCHITECT',
    title: 'Chartered Architect',
  },
  {
    id: 'TURNKEY_CONTRACTOR',
    title: 'Execution & Turnkey Contractor',
  },
  {
    id: 'MODULAR_SPECIALIST',
    title: 'Modular Furniture Specialist',
  },
];

export const PROPERTY_TYPES = [
  'Apartment / High-Rise Flat',
  'Independent Builder Floor',
  'Luxury Penthouse',
  'Villa / Bungalow / Independent House',
  'Duplex / Triplex Residence',
  'Studio Apartment / 1RK',
  'Commercial Office / Workspace',
  'Retail Store / Showroom / Boutique',
  'Restaurant / Cafe / Cloud Kitchen',
  'Farmhouse / Holiday Retreat',
] as const;

export interface PropertySubOptions {
  label1: string;
  options1: string[];
  label2: string;
  options2: string[];
}

export const PROPERTY_TYPE_CONFIGS: Record<string, PropertySubOptions> = {
  'Apartment / High-Rise Flat': {
    label1: 'Configuration / BHK Type',
    options1: ['1 BHK', '2 BHK', '2.5 BHK (with Study)', '3 BHK', '3.5 BHK (with Servant Room)', '4 BHK Luxury', '5+ BHK Sky Residence'],
    label2: 'Tower / Floor Elevation',
    options2: ['Ground / Low Rise (1 - 4)', 'Mid Rise (5 - 14)', 'High Rise (15 - 28)', 'Top Floors (28+)'],
  },
  'Independent Builder Floor': {
    label1: 'Floor Level',
    options1: ['Ground Floor (with Lawn)', '1st Floor', '2nd Floor', '3rd Floor', '4th Floor (with Terrace Rights)', 'Full Stilt + 4 Floors'],
    label2: 'Configuration / BHK',
    options2: ['2 BHK Compact', '3 BHK Standard', '3 BHK + Family Lounge', '4 BHK Luxury Floor', '5 BHK Duplex Builder Floor'],
  },
  'Luxury Penthouse': {
    label1: 'Penthouse Typology',
    options1: ['Single Level Penthouse', 'Duplex Penthouse with Double-Height Living', 'Triplex Penthouse with Private Terrace Pool'],
    label2: 'Configuration / BHK',
    options2: ['3 BHK Penthouse Suite', '4 BHK Luxury Penthouse', '5 BHK Grand Presidential Penthouse', '6+ BHK Ultra-Luxury Estate'],
  },
  'Villa / Bungalow / Independent House': {
    label1: 'Storeys / Number of Floors',
    options1: ['Single Storey (Ground Floor)', 'G + 1 Floor', 'G + 2 Floors', 'G + 3 Floors with Basement', 'Basement + G + 2 Floors + Terrace Deck'],
    label2: 'Villa Layout Format',
    options2: ['Standalone Independent Villa', 'Gated Community Row House', 'Twin / Semi-Detached Villa', 'Courtyard Heritage Bungalow'],
  },
  'Duplex / Triplex Residence': {
    label1: 'Levels & Height',
    options1: ['2-Level Duplex', '3-Level Triplex', 'Duplex with Private Elevator & Mezzanine'],
    label2: 'Configuration / BHK',
    options2: ['3 BHK Duplex', '4 BHK Luxury Duplex', '5 BHK Grand Triplex'],
  },
  'Studio Apartment / 1RK': {
    label1: 'Studio Format',
    options1: ['Open Plan 1RK Studio', '1 BHK Compact Suite', 'Loft Studio with Mezzanine Bed'],
    label2: 'Target Occupancy',
    options2: ['Single Executive / Bachelor', 'Couple Urban Suite', 'Airbnb / Serviced Rental'],
  },
  'Commercial Office / Workspace': {
    label1: 'Office Layout Style',
    options1: ['Open Plan Workstations', 'Executive Cabins + Boardrooms', 'Hybrid Tech & Agile Pods', 'Boutique Creative Studio', 'Coworking Shared Hub'],
    label2: 'Seating Capacity Band',
    options2: ['Boutique (Up to 15 Seats)', 'Mid-Size (16 - 40 Seats)', 'Enterprise (41 - 100 Seats)', 'Large Corporate Hub (100+ Seats)'],
  },
  'Retail Store / Showroom / Boutique': {
    label1: 'Retail Format',
    options1: ['High Street Boutique', 'Shopping Mall Anchor Store', 'Flagship Experience Center', 'Jewellery / Luxury Fashion Salon'],
    label2: 'Spatial Allocation',
    options2: ['70% Display + 30% Backstore', '85% Display + Fitting Lounges', 'Full Open Showroom Floor'],
  },
  'Restaurant / Cafe / Cloud Kitchen': {
    label1: 'Hospitality Format',
    options1: ['Fine Dining Restaurant & Bar', 'Artisanal Cafe / Bakery', 'Quick Service Restaurant (QSR)', 'Cloud Kitchen / Prep Facility'],
    label2: 'Dining Capacity (Covers)',
    options2: ['Intimate / Compact (20 - 40 Covers)', 'Standard (40 - 80 Covers)', 'Sprawling Lounge / Banquet (80+ Covers)'],
  },
  'Farmhouse / Holiday Retreat': {
    label1: 'Storeys / Structure',
    options1: ['Single Floor Ranch Style', 'G + 1 Farm Villa', 'Multi-Gazebo Country Estate'],
    label2: 'Landscape & Plot Scale',
    options2: ['0.5 Acre Semi-Urban Farm', '1 - 2 Acre Countryside Retreat', '3+ Acre Luxury Private Estate'],
  },
};

export const DEFAULT_DESIGN_ROOMS: DesignRoom[] = [
  {
    id: 'room_living',
    name: 'Grand Living & Foyer',
    defaultName: 'Grand Living & Foyer',
    roomType: 'LIVING',
    styleSuggestion: 'Double-height Italian statuario marble accent wall, recessed warm 3000K LED coves, fluted white oak paneling',
    dimensions: "22'0\" × 16'6\"",
    areaSqFt: 363,
    isSelected: true,
    wallDivision: '200mm Exterior Wall + Drywall Accent Panel',
    floorDivision: 'Italian Statuario Marble (1200×2400 slab)',
    ceilingDivision: 'Peripheral Step-Down False Ceiling with Warm Cove',
    spaceDivision: 'Primary Living Cluster & Entry Foyer Passage',
  },
  {
    id: 'room_dining',
    name: 'Dining & Dry Pantry',
    defaultName: 'Dining & Dry Pantry',
    roomType: 'DINING',
    styleSuggestion: 'Smoked oak 8-seater dining enclave with brass pendant lighting and quartz-topped dry bar credenza',
    dimensions: "14'6\" × 12'0\"",
    areaSqFt: 174,
    isSelected: true,
    wallDivision: '100mm Partition Wall with Fluted Glass Slider',
    floorDivision: 'Matching Statuario Marble with Brass Profile Inlay',
    ceilingDivision: 'Drop Ceiling Box with Linear Magnetic Track Lights',
    spaceDivision: 'Formal Dining Zone & Service Buffet Pathway',
  },
  {
    id: 'room_master_bed',
    name: 'Master Bedroom Suite',
    defaultName: 'Master Bedroom Suite',
    roomType: 'MASTER_BEDROOM',
    styleSuggestion: 'Japandi acoustic fabric-padded headboard, engineered herringbone smoked oak flooring, walk-in vanity niche',
    dimensions: "18'0\" × 15'0\"",
    areaSqFt: 270,
    isSelected: true,
    wallDivision: 'Acoustic Sound-Dampening Partition Wall',
    floorDivision: 'Herringbone Engineered Oak Hardwood Planks',
    ceilingDivision: 'Seamless Gypsum Board with Concealed Curtain Pelmet',
    spaceDivision: 'King Sleeping Bay, Lounge Corner & Dressing Corridor',
  },
  {
    id: 'room_kitchen',
    name: 'Modular Chef Kitchen',
    defaultName: 'Modular Chef Kitchen',
    roomType: 'KITCHEN',
    styleSuggestion: 'Matte anti-fingerprint acrylic handleless cabinets, waterfall Calacatta gold quartz island, Hafele pull-out pantry',
    dimensions: "14'0\" × 11'6\"",
    areaSqFt: 161,
    isSelected: true,
    wallDivision: 'Anti-Bacterial Full Height Glazed Ceramic Backsplash',
    floorDivision: 'Matte Anti-Skid Large Format Porcelain Tiles',
    ceilingDivision: 'Moisture-Resistant Gypsum with Integrated Linear Diffuser',
    spaceDivision: 'Working Triangle (Prep, Cook, Wash) & Island Counter',
  },
  {
    id: 'room_guest_bed',
    name: 'Guest / Kids Bedroom',
    defaultName: 'Guest / Kids Bedroom',
    roomType: 'GUEST_BEDROOM',
    styleSuggestion: 'Contemporary minimalist palette with floating wall-hung study desk, warm beige wallpaper and wardrobe storage',
    dimensions: "14'0\" × 12'6\"",
    areaSqFt: 175,
    isSelected: true,
    wallDivision: '100mm Masonry Partition Wall with Satin Wash Paint',
    floorDivision: 'Vitrified Glazed Tiles (800×1600mm)',
    ceilingDivision: 'Flat Gypsum Ceiling with Center Fan Point & 4 Spotlights',
    spaceDivision: 'Queen Bed Layout, Study Bay & Wardrobe Wall',
  },
  {
    id: 'room_balcony',
    name: 'Panoramic Balcony Lounge',
    defaultName: 'Panoramic Balcony Lounge',
    roomType: 'BALCONY',
    styleSuggestion: 'Weatherproof Brazilian composite teak decking, vertical hydroponic green wall, frameless glass railings',
    dimensions: "20'0\" × 6'6\"",
    areaSqFt: 130,
    isSelected: true,
    wallDivision: 'Exterior Weatherproof Stone Cladding & Green Planter Wall',
    floorDivision: 'Interlocking Composite Teak Deck Tiles with Drain Grid',
    ceilingDivision: 'Exterior Grade Wooden Rafter Baffles with Recessed Downlights',
    spaceDivision: 'Outdoor Coffee Seating Zone & Planter Border',
  },
];

export const INITIAL_STUDIO_STATE: StudioOnboardingState = {
  role: 'INTERIOR_DESIGNER',
  profile: {
    fullName: 'Ar. Rohan Varma',
    orgName: 'Studio Varma Spatial Architecture',
    email: 'rohan.varma@studiovarma.in',
    phone: '9876543210',
    city: 'Noida Expressway, Sector 150',
  },
  project: {
    id: 'proj_first_project',
    name: 'Design Firm Lead Launch • Sector 150 Luxury Suite',
    clientName: 'Vikram & Ananya Malhotra',
    clientPhone: '+91 98112 34567',
    clientEmail: 'vikram.malhotra@gmail.com',
    propertyType: 'Duplex / Triplex Residence',
    subTypeConfig: '3 BHK Duplex',
    subTypeElevation: '2-Level Duplex',
    carpetAreaSqFt: 2450,
    superAreaSqFt: 3100,
    budgetEstLakhs: 48,
    targetDays: 60,
    city: 'Noida',
    locationArea: 'Sector 150, Noida Expressway',
    createdAt: new Date().toISOString(),
    stage: 'DOP',
    statusLabel: 'Moodboard & Turnkey BOQ in Client Review',
    progressPercent: 72,
    currentVersion: 'v1.2',
    lastActivity: 'Client reviewed Master Living Moodboard 1 hour ago',
  },
  rooms: DEFAULT_DESIGN_ROOMS,
  floorPlan: {
    hasFloorPlan: false,
    fileName: undefined,
    dataUrl: undefined,
  },
  divisions: {
    wallTypes: [
      '200mm Outer Load-Bearing Wall',
      '100mm Partition Drywall with Rockwool Insulation',
      'Toughened Fluted Glass Sliding Divider',
    ],
    floorTypes: [
      'Italian Statuario Honed Marble (1200×2400)',
      'Herringbone Engineered Smoked Oak Hardwood',
    ],
    ceilingTypes: [
      'Peripheral Step-Down False Ceiling with 3000K Warm Cove',
      'Recessed Magnetic Track Lighting Channel',
    ],
    spaceTypes: [
      'Primary Living & Social Lounge Cluster',
      'Formal Dining & Hospitality Pantry Pathway',
    ],
  },
  currentStep: 1,
  isComplete: false,
  updatedAt: new Date().toISOString(),
};
