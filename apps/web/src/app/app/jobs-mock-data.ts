import { StakeholderRole } from '@piqqe/validation';

export interface JobProposal {
  id: string;
  proposerId: string;
  proposerName: string;
  proposerRole: StakeholderRole;
  proposerTitle: string;
  proposerAvatar: string;
  rating: number;
  completedJobs: number;
  bidAmountINR: number;
  deliveryDays: number;
  coverNote: string;
  submittedAt: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  portfolioSamples?: string[];
  verifiedBadges: string[];
}

export interface JobPost {
  id: string;
  title: string;
  roleNeeded: StakeholderRole;
  roleLabel: string;
  projectCategory: 'RESIDENTIAL' | 'COMMERCIAL' | 'VILLA' | 'PENTHOUSE';
  location: string;
  budgetType: 'FIXED' | 'PER_SQFT' | 'MONTHLY';
  budgetINR: number;
  budgetLabel: string;
  timeline: string;
  postedBy: {
    name: string;
    studioName: string;
    verified: boolean;
    rating: number;
  };
  postedAt: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  scopeDescription: string;
  deliverables: string[];
  requiredSkills: string[];
  proposalsCount: number;
  proposals: JobProposal[];
  escrowStatus?: 'PENDING_FUNDING' | 'ESCROW_FUNDED' | 'RELEASED_UPON_APPROVAL';
  acceptedProposalId?: string;
}

export interface TalentProfile {
  id: string;
  name: string;
  role: StakeholderRole;
  roleTitle: string;
  location: string;
  avatar: string;
  avatarInitials: string;
  rating: number;
  reviewsCount: number;
  completedJobs: number;
  rateLabel: string;
  rateSubtext: string;
  verifiedBadges: string[];
  skills: string[];
  responseTime: string;
  bio: string;
  sampleProjects: Array<{
    title: string;
    image: string;
    scope: string;
  }>;
  availableForHire: boolean;
}

export const INITIAL_POSTED_JOBS: JobPost[] = [
  {
    id: 'job_001',
    title: '4.5 BHK Golf Vista — Hyper-real 3D Walkthrough & 6 CGI Views',
    roleNeeded: 'VISUALISER_3D',
    roleLabel: '3D Visualiser & CGI Artist',
    projectCategory: 'PENTHOUSE',
    location: 'Sector 128, Noida (Jaypee Greens Corridor)',
    budgetType: 'FIXED',
    budgetINR: 38000,
    budgetLabel: '₹38,000 Fixed Escrow',
    timeline: '5 Days Delivery',
    postedBy: {
      name: 'Atelier Luxe Studio',
      studioName: 'Atelier Luxe Architecture LLP',
      verified: true,
      rating: 4.9,
    },
    postedAt: '3 hours ago',
    status: 'OPEN',
    scopeDescription:
      'Need hyper-photorealistic interior 3D renders for a double-height living room, formal dining, Italian marble master suite, and an open terrace bar. 3ds Max + Corona or Unreal Engine 5 preferred. 2 revision cycles included.',
    deliverables: [
      '6 4K Photorealistic Stills (Day & Sunset Lighting)',
      '1 360-degree Interactive Virtual Tour for Client VR',
      'All Raw Asset Files & Material Setups',
    ],
    requiredSkills: ['3ds Max 2026', 'Corona Renderer 11', 'Unreal Engine 5', 'PBR Marble Texturing'],
    proposalsCount: 3,
    proposals: [
      {
        id: 'prop_01',
        proposerId: 'tal_01',
        proposerName: 'Rohan Deshmukh',
        proposerRole: 'VISUALISER_3D',
        proposerTitle: 'Lead ArchViz CGI Specialist',
        proposerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        rating: 4.9,
        completedJobs: 42,
        bidAmountINR: 36000,
        deliveryDays: 4,
        coverNote:
          'Hi Atelier Luxe! I specialize in high-end luxury interiors with Italian Statuario & fluted walnut lighting. I have rendered 18+ penthouses in Noida Expressway. Can deliver preliminary draft within 48 hours.',
        submittedAt: '1 hour ago',
        status: 'PENDING',
        verifiedBadges: ['Level 2 Verified', 'Top Rated CGI', '99% On-Time'],
      },
      {
        id: 'prop_02',
        proposerId: 'tal_06',
        proposerName: 'Studio Raytrace CGI',
        proposerRole: 'VISUALISER_3D',
        proposerTitle: 'Raytrace CGI & ArchViz Studio',
        proposerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        rating: 4.8,
        completedJobs: 29,
        bidAmountINR: 38000,
        deliveryDays: 5,
        coverNote:
          'We have ready 3D asset libraries for Minotti, Poliform, and Flos lighting. Delivering 6 4K renders + 360 VR link within 5 days.',
        submittedAt: '2 hours ago',
        status: 'PENDING',
        verifiedBadges: ['Studio Verified', 'Chaos Certified'],
      },
    ],
  },
  {
    id: 'job_002',
    title: 'Turnkey Civil, POP & Italian Marble Dry-Lay Execution Crew',
    roleNeeded: 'CONTRACTOR',
    roleLabel: 'Execution Contractor',
    projectCategory: 'RESIDENTIAL',
    location: 'Sector 150, Noida Expressway (ATS Le Grandiose)',
    budgetType: 'FIXED',
    budgetINR: 380000,
    budgetLabel: '₹3,80,000 Milestone Contract',
    timeline: '35 Days Execution',
    postedBy: {
      name: 'Atelier Luxe Studio',
      studioName: 'Atelier Luxe Architecture LLP',
      verified: true,
      rating: 4.9,
    },
    postedAt: '1 day ago',
    status: 'OPEN',
    scopeDescription:
      'Seeking verified turnkey contractor team for civil partition removal, seamless Gyproc POP false ceilings with magnetic concealed profiles, and 3,200 sq.ft. bookmatched Italian marble laying with epoxy grouting.',
    deliverables: [
      'Site clearing and laser-leveled civil brickwork modifications',
      'Gyproc false ceiling framing & cove channels',
      'Full marble dry-lay inspection before final adhesive setting',
      'Daily Progress Reports (DPR) with photo logs',
    ],
    requiredSkills: ['Gyproc POP Framing', 'Italian Marble Laying', 'Laser Leveling', 'Epoxy Grouting'],
    proposalsCount: 2,
    proposals: [
      {
        id: 'prop_03',
        proposerId: 'tal_02',
        proposerName: 'Apex Turnkey Contractors',
        proposerRole: 'CONTRACTOR',
        proposerTitle: 'Master Turnkey Execution Lead',
        proposerAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        rating: 4.95,
        completedJobs: 64,
        bidAmountINR: 375000,
        deliveryDays: 32,
        coverNote:
          'We have 32 in-house karigars currently executing 2 sites in Sector 150. Can deploy dedicated 8-person crew immediately. 2 verified references available.',
        submittedAt: '18 hours ago',
        status: 'PENDING',
        verifiedBadges: ['Crew Verified (32 Karigars)', 'Zero-GST Route Approved', 'Escrow Insured'],
      },
    ],
  },
  {
    id: 'job_003',
    title: 'Freelance Spatial Designer for Working Drawings & Electrical Layouts',
    roleNeeded: 'FREELANCER',
    roleLabel: 'Freelance Interior Designer',
    projectCategory: 'VILLA',
    location: 'Sector 44, Noida (Independent Luxury Villa)',
    budgetType: 'FIXED',
    budgetINR: 28000,
    budgetLabel: '₹28,000 Fixed Escrow',
    timeline: '7 Days',
    postedBy: {
      name: 'Atelier Luxe Studio',
      studioName: 'Atelier Luxe Architecture LLP',
      verified: true,
      rating: 4.9,
    },
    postedAt: '2 days ago',
    status: 'IN_PROGRESS',
    scopeDescription:
      'Contract awarded for G+2 bungalow detailed architectural drawings, reflected ceiling plan (RCP), electrical switchboard scene markings, and millwork detail sheets.',
    deliverables: [
      'Comprehensive AutoCAD .dwg and PDF drawing set',
      'Kitchen plumbing & gas pipe coordination details',
      'Wardrobe internal drawer & lighting cross-sections',
    ],
    requiredSkills: ['AutoCAD 2026', 'Reflected Ceiling Plans', 'Millwork Detailing', 'Noida Authority Bylaws'],
    proposalsCount: 4,
    proposals: [],
    escrowStatus: 'ESCROW_FUNDED',
    acceptedProposalId: 'prop_04',
  },
  {
    id: 'job_004',
    title: 'On-Site Quality Supervisor & Snag-List Auditor for Sector 128 Villa',
    roleNeeded: 'SITE_SUPERVISOR',
    roleLabel: 'Site Supervisor / Project Lead',
    projectCategory: 'VILLA',
    location: 'Sector 128, Jaypee Greens Golf Villas, Noida',
    budgetType: 'MONTHLY',
    budgetINR: 50000,
    budgetLabel: '₹50,000 / Month Retainer',
    timeline: '3 Months Duration',
    postedBy: {
      name: 'Atelier Luxe Studio',
      studioName: 'Atelier Luxe Architecture LLP',
      verified: true,
      rating: 4.9,
    },
    postedAt: '3 days ago',
    status: 'OPEN',
    scopeDescription:
      'Looking for a certified civil diploma site supervisor to manage on-site material consumption, daily karigar attendance, subcontractor coordination, and zero-defect handover.',
    deliverables: [
      'Daily Progress Reports (DPR) submitted via WhatsApp & PIQQE App',
      'Stage-wise snag lists for civil, carpentry, and electrical tests',
      'Material inventory reconciliations and waste mitigation',
    ],
    requiredSkills: ['Civil Diploma', 'DPR Reporting', 'Material Audit', 'Snag-List Quality Sign-Off'],
    proposalsCount: 2,
    proposals: [],
  },
  {
    id: 'job_005',
    title: 'Modular Kitchen & Wardrobe Carcasses OEM Batch Production',
    roleNeeded: 'MANUFACTURER',
    roleLabel: 'Custom Furniture & Modular Factory',
    projectCategory: 'RESIDENTIAL',
    location: 'Sector 80, Industrial Phase II, Noida',
    budgetType: 'FIXED',
    budgetINR: 420000,
    budgetLabel: '₹4,20,000 Milestone Contract',
    timeline: '18 Days Dispatch',
    postedBy: {
      name: 'Ar. Sameer Kapoor',
      studioName: 'Urban Matrix Architects',
      verified: true,
      rating: 5.0,
    },
    postedAt: '4 days ago',
    status: 'OPEN',
    scopeDescription:
      'OEM batch manufacturing of Action TESA green HDHMR modular kitchen base and overhead carcasses with PUR zero-joint edge-banding and Blum drawer slides.',
    deliverables: [
      'Fully assembled & flat-packed modular boxes with pre-drilled 32mm system holes',
      '18mm moisture-resistant HDHMR with 1mm inner fabric liner',
      'On-site delivery to Sector 150 apartment with protective thermocol packing',
    ],
    requiredSkills: ['CNC Panel Processing', 'PUR Edge-Banding', 'HDHMR Carcasses', 'Blum System Holes'],
    proposalsCount: 1,
    proposals: [],
  },
];

export const VERIFIED_TALENT_PROFILES: TalentProfile[] = [
  {
    id: 'tal_01',
    name: 'Rohan Deshmukh',
    role: 'VISUALISER_3D',
    roleTitle: 'CGI Artist & 3D Walkthrough Specialist',
    location: 'Sector 62, Noida (Electronic City)',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
    avatarInitials: 'RD',
    rating: 4.95,
    reviewsCount: 38,
    completedJobs: 42,
    rateLabel: '₹3,500',
    rateSubtext: 'per 4K Photoreal View',
    verifiedBadges: ['Level 2 Verified', 'Chaos Corona Certified', '48h Delivery SLA'],
    skills: ['3ds Max 2026', 'Corona 11', 'Unreal Engine 5.4', 'VR 360 Tours', 'Luxury Penthouses'],
    responseTime: '< 45 mins',
    bio: 'Specialist ArchViz artist creating museum-grade photorealistic CGI renderings, dynamic natural daylight simulations, and immersive VR walkthroughs for top studios across Noida & NCR.',
    sampleProjects: [
      {
        title: 'Jaypee Greens Golf Vista Living & Sunset Simulation',
        image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=600&q=80',
        scope: 'Corona 11 • Statuario Marble & Ambient Evening Light',
      },
      {
        title: 'Sector 150 Master Bedroom & Walk-in Wardrobe',
        image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=600&q=80',
        scope: 'Fluted Oak & Concealed Magnetic Tracks',
      },
    ],
    availableForHire: true,
  },
  {
    id: 'tal_02',
    name: 'Apex Turnkey Contractors',
    role: 'CONTRACTOR',
    roleTitle: 'Turnkey Civil, Carpentry & POP Execution Firm',
    location: 'Sector 63, Noida (Electronic City Extn)',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
    avatarInitials: 'AT',
    rating: 4.9,
    reviewsCount: 52,
    completedJobs: 64,
    rateLabel: '₹350 - ₹480',
    rateSubtext: 'per sq.ft. (Turnkey Labor)',
    verifiedBadges: ['32 In-House Karigars', '2 Verified Client Refs', 'Zero-GST Route Active'],
    skills: ['Civil Masonry', 'Burma Teak Joinery', 'Gyproc False Ceiling', 'Italian Marble Laying'],
    responseTime: '< 1 hour',
    bio: 'Premier interior execution team with dedicated master carpenters, civil masons, and POP specialists. Managing concurrent site deliveries across Noida Expressway with zero snag callbacks.',
    sampleProjects: [
      {
        title: 'Sector 128 Kalpataru Vista Marble & False Ceiling',
        image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=600&q=80',
        scope: 'Bookmatched Italian Marble Dry-Lay & Gyproc Profiles',
      },
      {
        title: 'ATS Le Grandiose Teak Door Frames & Wall Paneling',
        image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
        scope: 'Precision Joinery & Magnetic Hardware Setting',
      },
    ],
    availableForHire: true,
  },
  {
    id: 'tal_03',
    name: 'Aanya Verma',
    role: 'FREELANCER',
    roleTitle: 'Freelance Spatial & Interior Designer',
    location: 'Sector 76, Central Noida',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
    avatarInitials: 'AV',
    rating: 4.88,
    reviewsCount: 24,
    completedJobs: 28,
    rateLabel: '₹85',
    rateSubtext: 'per sq.ft. (Full Drawing Set)',
    verifiedBadges: ['Portfolio Authenticated', 'Direct Consultation Ready', 'Zero GST'],
    skills: ['Space Planning', 'AutoCAD Drawings', 'Japandi Aesthetics', 'Material Boards'],
    responseTime: '< 30 mins',
    bio: 'Independent spatial designer with 6+ years experience collaborating with studios for working drawing packages, electrical scene layouts, and moodboard styling.',
    sampleProjects: [
      {
        title: 'Sector 78 Mahagun Mezzaria 3 BHK Redesign',
        image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80',
        scope: 'Comprehensive Japandi Furniture & Layout Plan',
      },
    ],
    availableForHire: true,
  },
  {
    id: 'tal_04',
    name: 'FormaCraft Modular Factory',
    role: 'MANUFACTURER',
    roleTitle: 'Custom Furniture & Modular Factory Hub',
    location: 'Sector 80, Industrial Phase II, Noida',
    avatar: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=300&q=80',
    avatarInitials: 'FC',
    rating: 4.92,
    reviewsCount: 31,
    completedJobs: 48,
    rateLabel: '₹1,850 - ₹2,600',
    rateSubtext: 'per sq.ft. (Modular Carcasses)',
    verifiedBadges: ['14,500 sq.ft. Factory', 'Homag CNC Automated', '18-Day Lead Time'],
    skills: ['Homag CNC', 'PUR Edge-Banding', 'PU Lacquer Spray Booth', 'Action TESA HDHMR'],
    responseTime: '< 2 hours',
    bio: 'Automated factory equipped with Homag CNC routers, PUR edge-banders, and dust-free PU lacquer spray booth. Manufacturing high-precision modular cabinetry exclusively for design studios.',
    sampleProjects: [
      {
        title: 'CNC Fluted Walnut Vanity & Kitchen Carcasses',
        image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=600&q=80',
        scope: 'Precision Machining & Matte PU Finish',
      },
    ],
    availableForHire: true,
  },
  {
    id: 'tal_05',
    name: 'Ar. Sameer Kapoor',
    role: 'ARCHITECT',
    roleTitle: 'Chartered Architect (COA Verified)',
    location: 'Sector 16A Film City, Noida',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
    avatarInitials: 'SK',
    rating: 5.0,
    reviewsCount: 44,
    completedJobs: 36,
    rateLabel: '₹120 - ₹180',
    rateSubtext: 'per sq.ft. (Architectural Retainer)',
    verifiedBadges: ['COA: CA/2018/74219', 'Noida Authority Liaison', 'IGBC Green Certified'],
    skills: ['Villa Architecture', 'Structural Coordination', 'Authority Sanctions', 'Bioclimatic Design'],
    responseTime: '< 1 hour',
    bio: 'Council of Architecture registered architect with 14 years experience specializing in contemporary villas, structural steel & concrete detailing, and Noida Authority municipal sanctions.',
    sampleProjects: [
      {
        title: 'Sector 44 Cantilevered Concrete Luxury Villa',
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
        scope: 'Comprehensive Architecture & Structural Design',
      },
    ],
    availableForHire: true,
  },
  {
    id: 'tal_06',
    name: 'Vikram Singh',
    role: 'SITE_SUPERVISOR',
    roleTitle: 'Senior Interior Construction & Fitout Lead',
    location: 'Sector 137 Expressway Corridor, Noida',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80',
    avatarInitials: 'VS',
    rating: 4.86,
    reviewsCount: 19,
    completedJobs: 22,
    rateLabel: '₹45,000 - ₹55,000',
    rateSubtext: 'per Month Site Retainer',
    verifiedBadges: ['Civil Diploma (UP Board)', 'OSHA Safety Certified', 'Snag Auditor'],
    skills: ['Daily Progress Reports', 'Material Wastage Control', 'Snag-List Audits', 'Subcontractor Alignment'],
    responseTime: '< 30 mins',
    bio: 'Civil engineering diploma certified project lead with 9 years on-site managing luxury penthouses and turnkey villas across Sector 128, 137, and 150 Noida Expressway.',
    sampleProjects: [
      {
        title: 'Sector 150 Luxury Flat Execution Supervision',
        image: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f8?auto=format&fit=crop&w=600&q=80',
        scope: 'Full Site Quality Audits & Handover Certification',
      },
    ],
    availableForHire: true,
  },
];
