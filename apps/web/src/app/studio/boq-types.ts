export interface GalleryItem {
  id: string;
  name: string;
  tier: 'OPEN' | 'PREMIUM';
  image: string;
  mainCategory: string; // e.g. "Woodwork & Millwork", "Flooring & Surfaces", "False Ceiling & Lighting", "Loose Furniture", "Wall Finishes"
  workCategory: string; // e.g. "Factory Joinery", "Wet Stone Cladding", "Concealed Electrical", "Custom Upholstery"
  serviceCategory: string; // e.g. "Carpentry Installation", "Diamond Polish & Sealing", "Profile Electrical Wiring"
  productCategory: string; // e.g. "Modular Wardrobe", "Italian Marble Slab", "Magnetic Track System", "Velvet Curved Sofa"
  serviceComponent: string; // e.g. "Factory edge-banding + On-site assembly (₹240/sq.ft)"
  productComponent: string; // e.g. "Action TESA HDHMR Core + 1mm Anti-Fingerprint Acrylic + Blum soft-close"
  unit: 'sq.ft' | 'Rft' | 'Nos' | 'Lump Sum';
  materialRate: number; // in INR
  labourRate: number; // in INR
  description: string;
  leadTimeDays: number;
  specs: Record<string, string>;
  isPopular?: boolean;
}

export interface MoodboardItem {
  id: string;
  galleryItemId: string;
  roomId: string;
  name: string;
  image: string;
  mainCategory: string;
  productCategory: string;
  serviceComponent: string;
  productComponent: string;
  unit: 'sq.ft' | 'Rft' | 'Nos' | 'Lump Sum';
  materialRate: number;
  labourRate: number;
  quantity: number;
  designerNote?: string;
  addedAt: string;
}

export type CanvasElementType = 'IMAGE' | 'TEXT' | 'SWATCH' | 'ARROW' | 'SHAPE';
export type CanvasElementSize = 'SM' | 'MD' | 'LG' | 'HERO' | 'BANNER';

export interface MoodboardCanvasElement {
  id: string;
  roomId: string;
  pageIndex: number;
  type: CanvasElementType;
  x: number; // X coordinate in pixels
  y: number; // Y coordinate in pixels
  width: number; // Width in pixels
  height?: number; // Optional height in pixels
  rotation: number; // Rotation in degrees (0-360)
  zIndex: number; // Layer order

  // Image content
  image?: string;
  title?: string;
  subtitle?: string;
  size?: CanvasElementSize;

  // Text content & typography (borderless)
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  color?: string;
  fontWeight?: string;
  isItalic?: boolean;

  // Swatch / Shape content
  colorHex?: string;
  colorName?: string;
  shapeType?: 'RECT' | 'CIRCLE' | 'LINE';

  // Arrow content
  arrowDirection?: 'RIGHT' | 'LEFT' | 'UP' | 'DOWN' | 'CURVED_RIGHT' | 'CURVED_LEFT' | 'DIAGONAL';

  // Linked BOQ rates (preserved behind the scenes)
  linkedGalleryItemId?: string;
  materialRate?: number;
  labourRate?: number;
  unit?: string;
  quantity?: number;
  designerNote?: string;
}

export interface MoodboardPageConfig {
  pageIndex: number;
  title: string;
  subtitle?: string;
  layoutTemplate?: string;
  backgroundColor: 'DARK' | 'CREAM' | 'WHITE' | 'SLATE';
}

export interface RoomScope {
  roomId: string;
  civilAndDemolition: boolean;
  flooringAndTiling: boolean;
  falseCeilingAndElectrical: boolean;
  customMillwork: boolean;
  looseFurniture: boolean;
  wallPanellingAndFinishes: boolean;
  softFurnishings: boolean;
  hvacAndAutomation: boolean;
  customNotes?: string;
}

export interface ChatMessage {
  id: string;
  channel: 'INTERNAL' | 'CLIENT';
  senderName: string;
  senderRole: string;
  senderAvatar?: string;
  isCurrentUser: boolean;
  text: string;
  timestamp: string;
  attachment?: {
    type: 'IMAGE' | 'BOQ_LINK' | 'DRAWING';
    title: string;
    url?: string;
  };
}

export interface ClientShareConfig {
  shareUrl: string;
  showPricing: boolean;
  showDetailedBOQ: boolean;
  showMaterialSpecs: boolean;
  allowClientComments: boolean;
  clientApproved: boolean;
  approvedAt?: string;
  passcodeProtected: boolean;
}

export type FeedbackStatus = 'APPROVED' | 'DISAPPROVED' | 'REVISION_REQUESTED' | 'PENDING';

export interface ClientFeedbackEntry {
  id: string;
  authorName: string;
  authorRole: 'CLIENT' | 'DESIGNER';
  message: string;
  timestamp: string;
  status?: FeedbackStatus;
  targetRoomId?: string;
  targetRoomName?: string;
  targetItemId?: string;
  targetItemName?: string;
}

export interface MoodboardVersion {
  versionId: string; // e.g. "v1.0", "v1.1", "v1.2"
  versionName: string; // e.g. "Initial Spatial Concept", "Palette Warmth Revision", "Approved Final Palette"
  createdAt: string;
  createdByName: string;
  status: FeedbackStatus;
  changeSummary: string;
  tasteMatchPercent: number; // e.g. 96
  roomSnapshotsCount: number;
  itemsCount: number;
  clientApproved: boolean;
  clientFeedbackNotes?: string;
  feedbacks: ClientFeedbackEntry[];
}

export interface BOQLineItemApproval {
  itemId: string;
  clientStatus: 'APPROVED' | 'REVISION_REQUESTED' | 'PENDING' | 'DISAPPROVED';
  clientRemark?: string;
  alternativeRequested?: boolean;
}

export interface BOQVersion {
  versionId: string; // e.g. "v1.0", "v1.1", "v1.2"
  versionName: string;
  createdAt: string;
  createdByName: string;
  status: FeedbackStatus;
  totalTurnkeyAmount: number;
  changeSummary: string;
  isLocked: boolean;
  clientApproved: boolean;
  clientSignedAt?: string;
  clientSignerName?: string;
  lineItemApprovals: Record<string, BOQLineItemApproval>;
  generalRemarks?: string;
  feedbacks: ClientFeedbackEntry[];
}

export interface ProjectPipelineItem {
  id: string;
  name: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  propertyType: string;
  subTypeConfig: string;
  carpetAreaSqFt: number;
  superAreaSqFt: number;
  city: string;
  locationArea: string;
  stage: 'PRESALES' | 'DOP' | 'EXECUTION';
  statusLabel: string;
  progressPercent: number;
  currentVersion: string;
  thumbnailUrl: string;
  budgetEstLakhs: number;
  budgetTurnkeyLakhs: number;
  targetDays: number;
  createdAt: string;
  lastActivity: string;
  roomsCount: number;
  executiveSummary: string;
}
