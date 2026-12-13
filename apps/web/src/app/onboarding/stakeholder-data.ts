import { StakeholderRole } from '@piqqe/validation';

export interface StakeholderProfilePreset {
  role: StakeholderRole;
  title: string;
  badge: string;
  tagline: string;
  requiresGst: boolean;
  slaTarget: string;
  benefitText: string;
  entityType: 'ORGANISATION' | 'INDIVIDUAL';
  legalName: string;
  displayName: string;
  slug: string;
  city: string;
  state: string;
  pincode: string;
  registeredAddress: string;
  about: string;
  foundedYear: number;
  yearsExperience: number;
  teamSize: number;
  specialties: string[];
  styles: string[];
  languages: string[];
  websiteUrl: string;
  panNumber: string;
  panHolderName: string;
  gstinNumber: string;
  businessProofType: string;
  coaNumber?: string;
  payoutType: 'BANK' | 'UPI';
  accountHolderName: string;
  bankAccountNumber: string;
  confirmBankAccountNumber: string;
  ifscCode: string;
  upiId?: string;
  serviceCities: string[];
  budgetBands: string[];
  dailyLeadCap: number;
  maxActiveProjects: number;
  // Specific stakeholder custom fields (Contractor, Manufacturer, Supplier, etc.)
  customMetadata: {
    // Contractor
    trades?: string[];
    crewSize?: number;
    activeSitesCapacity?: number;
    // Manufacturer
    factoryAreaSqft?: number;
    factoryLocation?: string;
    machineryList?: string[];
    monthlyOutputCapacity?: string;
    standardLeadTimeDays?: number;
    moq?: string;
    // Supplier
    supplierCategories?: string[];
    brandPartners?: string[];
    studioTradeDiscount?: string;
    sampleDeliverySla?: string;
    catalogCount?: number;
    // 3D Visualiser
    softwareStack?: string[];
    ratePerView?: string;
    turnaroundHours?: number;
    // Architect
    coaNumber?: string;
    sanctionAuthorities?: string[];
    // Site Supervisor
    educationDegree?: string;
    certifications?: string[];
  };
  references?: Array<{
    name: string;
    phone: string;
    role: string;
    project: string;
    verified: boolean;
  }>;
  projects: Array<{
    id: string;
    title: string;
    type: string;
    city: string;
    year: number;
    description: string;
    coverUrl: string;
    imagesCount: number;
    highResCount: number;
  }>;
}

export const STAKEHOLDER_PRESETS: Record<StakeholderRole, StakeholderProfilePreset> = {
  STUDIO: {
    role: 'STUDIO',
    title: 'Interior Design Studio',
    badge: 'Lead Marketplace Ready',
    tagline: 'Timeless luxury residential interiors crafted with artisanal precision.',
    requiresGst: true,
    slaTarget: '24-Hour Review SLA',
    benefitText: 'Verified studios receive qualified homeowner leads with the first lead 100% free.',
    entityType: 'ORGANISATION',
    legalName: 'Elysian Architectural Studio LLP',
    displayName: 'Elysian Design Studio',
    slug: 'elysian-studio-noida',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201301',
    registeredAddress: 'Tower B, Express Trade Towers 2, Sector 132, Noida Expressway',
    about: 'Elysian Studio is an award-winning boutique architectural and spatial design studio based in Noida. We specialize in high-end residential penthouses and luxury bespoke residences across Noida Expressway and Delhi NCR.',
    foundedYear: 2018,
    yearsExperience: 8,
    teamSize: 14,
    specialties: ['Luxury Residential', 'Bespoke Penthouse Interiors', 'Turnkey Execution'],
    styles: ['Contemporary Luxury', 'Modern Minimalist'],
    languages: ['English', 'Hindi'],
    websiteUrl: 'https://elysianstudio.design',
    panNumber: 'ABCDE1234F',
    panHolderName: 'Priya Sharma',
    gstinNumber: '09ABCDE1234F1Z5',
    businessProofType: 'UDYAM',
    payoutType: 'BANK',
    accountHolderName: 'Elysian Architectural Studio LLP',
    bankAccountNumber: '987654321012',
    confirmBankAccountNumber: '987654321012',
    ifscCode: 'HDFC0001234',
    serviceCities: ['Noida', 'Greater Noida', 'Delhi NCR'],
    budgetBands: ['₹35L - ₹75L (Luxury)', '₹75L+ (Ultra Luxury)'],
    dailyLeadCap: 5,
    maxActiveProjects: 8,
    customMetadata: {},
    projects: [
      {
        id: 'proj-1',
        title: 'Jaypee Greens Golf Vista Penthouse',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2024,
        description: 'Full spatial redesign with custom Italian Calacatta marble, bespoke fluted oak paneling, and automated scene lighting.',
        coverUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
        imagesCount: 6,
        highResCount: 6,
      },
      {
        id: 'proj-2',
        title: 'Sector 150 Luxury Turnkey Residence',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2023,
        description: 'Contemporary spatial planning combined with modern brass accents and customized Japandi furniture overlooking central green belts.',
        coverUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
        imagesCount: 5,
        highResCount: 5,
      },
      {
        id: 'proj-3',
        title: 'Sector 44 Independent Bungalow Enclave',
        type: 'VILLA',
        city: 'Noida',
        year: 2024,
        description: 'Modern luxury bungalow architecture featuring seamless indoor-outdoor living, terrazzo floors, and teakwood joinery.',
        coverUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
        imagesCount: 8,
        highResCount: 8,
      },
    ],
  },

  FREELANCER: {
    role: 'FREELANCER',
    title: 'Freelance Interior Designer',
    badge: 'Direct Client Payouts',
    tagline: 'Conceptual space planning, bespoke moodboards & boutique residential styling.',
    requiresGst: false,
    slaTarget: '12-Hour Fast-Track Audit',
    benefitText: 'Zero GST required. Direct consultation enquiries with escrow-protected milestone payments.',
    entityType: 'INDIVIDUAL',
    legalName: 'Aanya Verma',
    displayName: 'Aanya Verma Spatial Design',
    slug: 'aanya-verma-design',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201304',
    registeredAddress: 'Skyline Apartments, Sector 76, Central Noida',
    about: 'Independent spatial designer with 6+ years specializing in contemporary compact apartments, custom moodboard curations, and turnkey styling for modern homeowners across Noida and Delhi NCR.',
    foundedYear: 2020,
    yearsExperience: 6,
    teamSize: 2,
    specialties: ['Compact Apartments', 'Space Planning', 'Modular Kitchens & Wardrobes', 'Bespoke Penthouse Interiors'],
    styles: ['Modern Minimalist', 'Japandi', 'Scandinavian'],
    languages: ['English', 'Hindi'],
    websiteUrl: 'https://aanyaverma.design',
    panNumber: 'BVPAV5421M',
    panHolderName: 'Aanya Verma',
    gstinNumber: '', // Zero-GST route under ₹20L exemption
    businessProofType: 'UDYAM',
    payoutType: 'UPI',
    accountHolderName: 'Aanya Verma',
    bankAccountNumber: '',
    confirmBankAccountNumber: '',
    ifscCode: '',
    upiId: 'aanya.design@okhdfcbank',
    serviceCities: ['Noida', 'Delhi NCR'],
    budgetBands: ['₹15L - ₹35L (Premium)', '₹35L - ₹75L (Luxury)'],
    dailyLeadCap: 3,
    maxActiveProjects: 4,
    customMetadata: {
      ratePerView: '₹85 / sq.ft. (Design Retainer)',
    },
    projects: [
      {
        id: 'proj-f1',
        title: 'Sector 78 Mezzaria Contemporary 3 BHK',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2024,
        description: 'Bespoke Japandi living & dining overhaul with warm fluted veneer, recessed magnetic tracks, and customized modular wardrobes.',
        coverUrl: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
        imagesCount: 6,
        highResCount: 6,
      },
      {
        id: 'proj-f2',
        title: 'Sector 137 Boutique Home Studio',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2023,
        description: 'Ergonomic dual-workstation spatial design with acoustic wall slats and concealed storage for a finance professional couple.',
        coverUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
        imagesCount: 4,
        highResCount: 4,
      },
    ],
  },

  CONTRACTOR: {
    role: 'CONTRACTOR',
    title: 'Execution Contractor',
    badge: 'Turnkey Crew Verified',
    tagline: 'High-precision civil, carpentry, POP & electrical execution teams for design studios.',
    requiresGst: false,
    slaTarget: '24-Hour Review SLA',
    benefitText: 'Zero GST accepted with 2 verified references. Direct execution sub-contracts from verified studios.',
    entityType: 'ORGANISATION',
    legalName: 'Apex Turnkey Contractors & Millwork',
    displayName: 'Apex Turnkey Execution',
    slug: 'apex-turnkey-noida',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201307',
    registeredAddress: 'Plot 44, Electronic City Extension, Sector 63, Noida',
    about: 'Comprehensive interior execution contractor managing seasoned civil, master carpentry, electrical, and MEP teams. 12+ years delivering flawless turnkey site handovers for premier design studios across Noida Expressway.',
    foundedYear: 2014,
    yearsExperience: 12,
    teamSize: 32,
    specialties: ['Turnkey Execution', 'Civil & Masonry', 'Carpentry & Joinery', 'False Ceiling & POP'],
    styles: ['Contemporary Luxury', 'Modern Minimalist'],
    languages: ['Hindi', 'English'],
    websiteUrl: 'https://apexturnkey.in',
    panNumber: 'AALPA9921K',
    panHolderName: 'Apex Turnkey Contractors',
    gstinNumber: '', // Zero GST with 2 references
    businessProofType: 'UDYAM',
    payoutType: 'BANK',
    accountHolderName: 'Apex Turnkey Contractors',
    bankAccountNumber: '50200034918231',
    confirmBankAccountNumber: '50200034918231',
    ifscCode: 'HDFC0000182',
    serviceCities: ['Noida', 'Greater Noida', 'Delhi NCR'],
    budgetBands: ['₹15L - ₹35L (Premium)', '₹35L - ₹75L (Luxury)', '₹75L+ (Ultra Luxury)'],
    dailyLeadCap: 6,
    maxActiveProjects: 5,
    customMetadata: {
      trades: ['Civil & Masonry', 'Carpentry & Joinery', 'Electrical & Automation', 'False Ceiling & POP', 'Tile & Marble Laying'],
      crewSize: 32,
      activeSitesCapacity: 5,
    },
    references: [
      {
        name: 'Ar. Rajesh Mathur',
        phone: '+91 98111 23450',
        role: 'Principal Architect (Studio Blueprint)',
        project: '4 BHK Sector 128 Kalpataru Vista Full Fitout',
        verified: true,
      },
      {
        name: 'Sunil Singhania',
        phone: '+91 98101 44552',
        role: 'Client / Homeowner',
        project: 'Turnkey Penthouse Sector 137 Paras Tierea',
        verified: true,
      },
    ],
    projects: [
      {
        id: 'proj-c1',
        title: 'Sector 128 Kalpataru Vista Civil & Marble Fitout',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2024,
        description: 'Complete framing, bookmatched Italian Statuario marble dry-lay and concealed magnetic track installation across 4,200 sq.ft.',
        coverUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80',
        imagesCount: 6,
        highResCount: 6,
      },
      {
        id: 'proj-c2',
        title: 'Sector 150 Le Grandiose Teak Joinery & False Ceiling',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2023,
        description: 'Seamless Gyproc false ceiling profiles with recessed cove lights and Burma teak door frames and architraves.',
        coverUrl: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
        imagesCount: 5,
        highResCount: 5,
      },
    ],
  },

  MANUFACTURER: {
    role: 'MANUFACTURER',
    title: 'Custom Furniture & Modular Factory',
    badge: 'Factory Audit Verified',
    tagline: 'German-grade modular carcasses, bespoke fluted joinery & PU lacquer finishes.',
    requiresGst: true,
    slaTarget: '48-Hour Factory Inspection SLA',
    benefitText: 'Connect directly with studios for wholesale modular millwork and bespoke loose furniture production.',
    entityType: 'ORGANISATION',
    legalName: 'FormaCraft Modular & Millwork Pvt Ltd',
    displayName: 'FormaCraft Factory Hub',
    slug: 'formacraft-factory-noida',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201305',
    registeredAddress: 'Plot B-14, Phase II Industrial Area, Sector 80, Noida',
    about: 'Precision OEM interior manufacturing facility equipped with German CNC routers, multi-bore drill lines, and an automated dust-free PU spray booth. Catering exclusively to luxury design studios with 18-day dispatch cycles.',
    foundedYear: 2017,
    yearsExperience: 9,
    teamSize: 45,
    specialties: ['Modular Kitchens & Wardrobes', 'Bespoke Penthouse Interiors', 'Commercial Offices'],
    styles: ['Contemporary Luxury', 'Modern Minimalist'],
    languages: ['English', 'Hindi'],
    websiteUrl: 'https://formacraft.in',
    panNumber: 'AAACF9812L',
    panHolderName: 'FormaCraft Modular & Millwork Pvt Ltd',
    gstinNumber: '09AAACF9812L1Z4',
    businessProofType: 'INCORPORATION_CERT',
    payoutType: 'BANK',
    accountHolderName: 'FormaCraft Modular & Millwork Pvt Ltd',
    bankAccountNumber: '10920088192341',
    confirmBankAccountNumber: '10920088192341',
    ifscCode: 'ICIC0001092',
    serviceCities: ['Noida', 'Greater Noida', 'Delhi NCR'],
    budgetBands: ['₹35L - ₹75L (Luxury)', '₹75L+ (Ultra Luxury)'],
    dailyLeadCap: 10,
    maxActiveProjects: 15,
    customMetadata: {
      factoryAreaSqft: 14500,
      factoryLocation: 'Sector 80, Phase II Industrial Area, Noida',
      machineryList: [
        'Homag Centateq 3-Axis CNC Router',
        'Biesse Akron 1300 PUR Edge-Bander',
        'Heated Vacuum Membrane Press (for fluted veneers)',
        'Dust-Free Positive Pressure PU Spray & Baking Booth',
      ],
      monthlyOutputCapacity: '35,000 sq.ft. modular cabinetry / month',
      standardLeadTimeDays: 18,
      moq: '1 Complete Home Package or 4 Modular Wardrobe Units',
    },
    projects: [
      {
        id: 'proj-m1',
        title: 'Factory Line • CNC Fluted Joinery & PU Lacquer Booth',
        type: 'COMMERCIAL',
        city: 'Noida',
        year: 2024,
        description: 'Precision machining of fluted Italian walnut vanity consoles and multi-layer matte PU lacquer drying line.',
        coverUrl: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80',
        imagesCount: 7,
        highResCount: 7,
      },
      {
        id: 'proj-m2',
        title: 'Modular Acrylic Kitchen Carcasses (Waterproof HDHMR)',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2024,
        description: 'Action TESA green HDHMR boards with PUR zero-joint edge banding and Blum Legrabox drawer pre-fittings.',
        coverUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80',
        imagesCount: 5,
        highResCount: 5,
      },
    ],
  },

  SUPPLIER: {
    role: 'SUPPLIER',
    title: 'Material Supplier / Dealer',
    badge: 'Wholesale Trade Verified',
    tagline: 'Imported Italian marble, sintered stone slabs, architectural lighting & Blum hardware.',
    requiresGst: true,
    slaTarget: '24-Hour Catalog Audit SLA',
    benefitText: 'Direct wholesale purchasing by verified studios. 200+ SKU CSV catalog import with studio discounts.',
    entityType: 'ORGANISATION',
    legalName: 'Noida Surfaces & Architectural Hardware LLP',
    displayName: 'Noida Architectural Surfaces',
    slug: 'noida-surfaces-hardware',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201301',
    registeredAddress: 'Showroom 12, Marble Market Corridor, Sector 10, Noida',
    about: 'Prime distributor and importer of Italian Statuario marble, sintered compact stone, Blum & Hafele architectural mechanisms, and concealed architectural LED lighting systems. Offering dedicated trade accounts for studios.',
    foundedYear: 2015,
    yearsExperience: 11,
    teamSize: 22,
    specialties: ['Turnkey Execution', 'Commercial Offices', 'Luxury Residential'],
    styles: ['Contemporary Luxury', 'Modern Minimalist'],
    languages: ['English', 'Hindi'],
    websiteUrl: 'https://noidasurfaces.com',
    panNumber: 'AAICN4512Q',
    panHolderName: 'Noida Surfaces & Architectural Hardware LLP',
    gstinNumber: '09AAICN4512Q1Z9',
    businessProofType: 'PARTNERSHIP_DEED',
    payoutType: 'BANK',
    accountHolderName: 'Noida Surfaces & Architectural Hardware LLP',
    bankAccountNumber: '002105009182',
    confirmBankAccountNumber: '002105009182',
    ifscCode: 'ICIC0000021',
    serviceCities: ['Noida', 'Greater Noida', 'Delhi NCR'],
    budgetBands: ['₹15L - ₹35L (Premium)', '₹35L - ₹75L (Luxury)', '₹75L+ (Ultra Luxury)'],
    dailyLeadCap: 15,
    maxActiveProjects: 20,
    customMetadata: {
      supplierCategories: ['Italian Marble & Granite', 'Vitrified & Ceramic Tiles', 'Hardware & Kitchen Mechanisms', 'Architectural & Accent Lighting'],
      brandPartners: ['Blum Austria', 'Hafele Germany', 'Nexion Sintered Slabs', 'Kohler Luxury Bath'],
      studioTradeDiscount: '28% Trade Discount on MRP for Verified Studios',
      sampleDeliverySla: '24-Hour Express Sample Delivery in Noida / NCR',
      catalogCount: 240,
    },
    projects: [
      {
        id: 'proj-s1',
        title: 'Sector 10 Marble Gallery & Sintered Stone Showroom',
        type: 'COMMERCIAL',
        city: 'Noida',
        year: 2024,
        description: 'Comprehensive display featuring 12mm sintered porcelain stone, fluted brass hardware, and architectural sample bays.',
        coverUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
        imagesCount: 6,
        highResCount: 6,
      },
    ],
  },

  ARCHITECT: {
    role: 'ARCHITECT',
    title: 'Chartered Architect',
    badge: 'COA Registered',
    tagline: 'Contemporary sustainable architecture, villa master-planning & municipal approvals.',
    requiresGst: false,
    slaTarget: 'Instant COA Fast-Track Verification',
    benefitText: 'Direct verification with Council of Architecture registry. High-budget residential villa bidding access.',
    entityType: 'INDIVIDUAL',
    legalName: 'Ar. Sameer Kapoor',
    displayName: 'Urban Matrix Architects',
    slug: 'urban-matrix-architects',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201301',
    registeredAddress: 'Studio 304, Media Tower, Sector 16A Film City, Noida',
    about: 'Council of Architecture registered architectural practice focusing on contemporary bioclimatic luxury residences, cantilevered villa engineering, and Noida Authority sanction liaising with 14+ years experience.',
    foundedYear: 2016,
    yearsExperience: 14,
    teamSize: 9,
    specialties: ['Villa Architecture & Design', 'Bespoke Penthouse Interiors', 'Landscape & Terraces'],
    styles: ['Contemporary Luxury', 'Modern Minimalist'],
    languages: ['English', 'Hindi'],
    websiteUrl: 'https://urbanmatrix.in',
    panNumber: 'AAEPK8812D',
    panHolderName: 'Sameer Kapoor',
    gstinNumber: '09AAEPK8812D1Z3',
    coaNumber: 'CA/2018/74219',
    businessProofType: 'UDYAM',
    payoutType: 'BANK',
    accountHolderName: 'Urban Matrix Architects',
    bankAccountNumber: '91802004561234',
    confirmBankAccountNumber: '91802004561234',
    ifscCode: 'UTIB0000918',
    serviceCities: ['Noida', 'Greater Noida', 'Delhi NCR'],
    budgetBands: ['₹35L - ₹75L (Luxury)', '₹75L+ (Ultra Luxury)'],
    dailyLeadCap: 4,
    maxActiveProjects: 6,
    customMetadata: {
      coaNumber: 'CA/2018/74219',
      sanctionAuthorities: ['Noida Authority', 'Greater Noida Industrial Development Authority (GNIDA)', 'YEIDA'],
    },
    projects: [
      {
        id: 'proj-a1',
        title: 'Sector 44 Cantilevered Concrete Villa',
        type: 'VILLA',
        city: 'Noida',
        year: 2024,
        description: 'Exposed board-formed concrete and double-height structural glass residence with courtyard micro-climate pools.',
        coverUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
        imagesCount: 8,
        highResCount: 8,
      },
      {
        id: 'proj-a2',
        title: 'Jaypee Greens Golf Pavilion Residence',
        type: 'VILLA',
        city: 'Noida',
        year: 2023,
        description: 'Passive solar shaded residence with louvred western facade and uninterrupted vistas across the 18-hole championship greens.',
        coverUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80',
        imagesCount: 6,
        highResCount: 6,
      },
    ],
  },

  VISUALISER_3D: {
    role: 'VISUALISER_3D',
    title: '3D Visualiser & CGI Artist',
    badge: 'High-Res CGI Certified',
    tagline: 'Hyper-photorealistic 3D interior renders, lighting simulations & 360 virtual tours.',
    requiresGst: false,
    slaTarget: '12-Hour Fast-Track Audit',
    benefitText: 'Zero GST required. Collaborate with top studios with guaranteed milestone escrow releases.',
    entityType: 'INDIVIDUAL',
    legalName: 'Studio Raytrace CGI',
    displayName: 'Raytrace CGI & ArchViz',
    slug: 'raytrace-cgi-noida',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201309',
    registeredAddress: 'Tower 3, Logix Cyber Park, Sector 62, Noida',
    about: 'Specialist ArchViz studio providing photorealistic interior CGI renderings, dynamic daylight studies, and immersive Unreal Engine walkthroughs for architects and interior studios across India.',
    foundedYear: 2021,
    yearsExperience: 5,
    teamSize: 3,
    specialties: ['Bespoke Penthouse Interiors', 'Luxury Residential', 'Commercial Offices'],
    styles: ['Contemporary Luxury', 'Modern Minimalist', 'Japandi'],
    languages: ['English', 'Hindi'],
    websiteUrl: 'https://raytracecgi.art',
    panNumber: 'CYZPR3819P',
    panHolderName: 'Rohan Deshmukh',
    gstinNumber: '',
    businessProofType: 'UDYAM',
    payoutType: 'UPI',
    accountHolderName: 'Rohan Deshmukh',
    bankAccountNumber: '',
    confirmBankAccountNumber: '',
    ifscCode: '',
    upiId: 'raytrace.cgi@okaxis',
    serviceCities: ['Noida', 'Delhi NCR', 'Mumbai', 'Bengaluru'],
    budgetBands: ['₹15L - ₹35L (Premium)', '₹35L - ₹75L (Luxury)'],
    dailyLeadCap: 5,
    maxActiveProjects: 8,
    customMetadata: {
      softwareStack: ['3ds Max 2026', 'Corona Renderer 11', 'Unreal Engine 5.4', 'Chaos Vantage', 'Marvelous Designer'],
      ratePerView: '₹3,500 / 4K Photoreal View',
      turnaroundHours: 48,
    },
    projects: [
      {
        id: 'proj-v1',
        title: 'Statuario Duplex Living & Sunset Lighting Simulation',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2024,
        description: 'Hyper-realistic Corona 11 lighting study capturing evening ambient lighting, velvet textures, and custom brass fixtures.',
        coverUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
        imagesCount: 6,
        highResCount: 6,
      },
    ],
  },

  SITE_SUPERVISOR: {
    role: 'SITE_SUPERVISOR',
    title: 'Site Supervisor / Project Lead',
    badge: 'On-Site QA Certified',
    tagline: 'Civil diploma certified site supervisor with 9 years of luxury fit-out quality audits.',
    requiresGst: false,
    slaTarget: '24-Hour Review SLA',
    benefitText: 'Direct project assignment contracts from design studios with milestone sign-off authority.',
    entityType: 'INDIVIDUAL',
    legalName: 'Vikram Singh',
    displayName: 'Vikram Singh Site Operations',
    slug: 'vikram-singh-supervision',
    city: 'Noida',
    state: 'Uttar Pradesh',
    pincode: '201305',
    registeredAddress: 'Sector 137 Expressway Corridor, Noida',
    about: 'Seasoned interior fit-out project lead with 9+ years on-site managing luxury residential villas, MEP alignments, Daily Progress Reports (DPR), and snag-free client handovers.',
    foundedYear: 2019,
    yearsExperience: 9,
    teamSize: 1,
    specialties: ['Turnkey Execution', 'Civil & Masonry', 'Luxury Residential'],
    styles: ['Contemporary Luxury'],
    languages: ['Hindi', 'English', 'Punjabi'],
    websiteUrl: '',
    panNumber: 'ABTPS4412B',
    panHolderName: 'Vikram Singh',
    gstinNumber: '',
    businessProofType: 'UDYAM',
    payoutType: 'BANK',
    accountHolderName: 'Vikram Singh',
    bankAccountNumber: '20190018239102',
    confirmBankAccountNumber: '20190018239102',
    ifscCode: 'SBIN0011421',
    serviceCities: ['Noida', 'Greater Noida'],
    budgetBands: ['₹15L - ₹35L (Premium)', '₹35L - ₹75L (Luxury)'],
    dailyLeadCap: 2,
    maxActiveProjects: 3,
    customMetadata: {
      educationDegree: 'Diploma in Civil Engineering (UP Board)',
      certifications: ['OSHA Site Safety Certified', 'Snag-List Quality Auditor'],
    },
    references: [
      {
        name: 'M/s Kalpataru Projects Ltd',
        phone: '+91 98118 90123',
        role: 'Deputy Project Manager',
        project: 'Kalpataru Vista Sector 128 Tower Fit-Out',
        verified: true,
      },
      {
        name: 'Design Atelier Noida',
        phone: '+91 98102 77881',
        role: 'Senior Project Architect',
        project: 'Turnkey Villa Sector 44 Noida',
        verified: true,
      },
    ],
    projects: [
      {
        id: 'proj-sp1',
        title: 'Sector 150 Luxury High-Rise Execution Supervision',
        type: 'RESIDENTIAL',
        city: 'Noida',
        year: 2024,
        description: 'End-to-end site QA audit for civil, concealed plumbing pressure tests, and snag-free handover sign-off.',
        coverUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f8?auto=format&fit=crop&w=800&q=80',
        imagesCount: 5,
        highResCount: 5,
      },
    ],
  },
};
