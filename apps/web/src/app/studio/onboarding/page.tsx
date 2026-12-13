'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  STUDIO_ROLES,
  StudioRoleType,
  DesignerProfile,
  DesignProject,
  DEFAULT_DESIGN_ROOMS,
  FloorPlanData,
  PROPERTY_TYPES,
  PROPERTY_TYPE_CONFIGS,
} from '../types';
import { SAMPLE_FLOOR_PLAN_SVG } from '../blueprint-assets';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Building2,
  Palette,
  Layers,
  Compass,
  Hammer,
  Factory,
  Upload,
  FileCheck,
  Zap,
} from 'lucide-react';

export default function StudioOnboardingPage() {
  const router = useRouter();

  // 3-Step Flow:
  // Step 1: Role
  // Step 2: Profile
  // Step 3: Project Setup
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form States
  const [selectedRole, setSelectedRole] = useState<StudioRoleType>('INTERIOR_DESIGNER');
  
  // Profile (Only: Full Name, Organisation (if any), Email, Phone, City)
  const [profile, setProfile] = useState<DesignerProfile>({
    fullName: 'Ar. Rohan Varma',
    orgName: 'Studio Varma Spatial Architecture',
    email: 'rohan.varma@studiovarma.in',
    phone: '9876543210',
    city: 'Noida Expressway, Sector 150',
  });

  // Project Setup (First Project, Property Type, Dynamic Sub-options, Carpet Area, Super Area, Floor Plan)
  const [project, setProject] = useState<DesignProject>({
    id: 'proj_' + Math.random().toString(36).substring(2, 9),
    name: 'First Project',
    propertyType: 'Apartment / High-Rise Flat',
    subTypeConfig: '3 BHK',
    subTypeElevation: 'High Rise (15 - 28)',
    carpetAreaSqFt: 1850,
    superAreaSqFt: 2450,
    budgetEstLakhs: 45,
    targetDays: 60,
    city: 'Noida',
    locationArea: 'Sector 150, Noida Expressway',
    createdAt: new Date().toISOString(),
  });

  // Floor Plan State
  const [floorPlan, setFloorPlan] = useState<FloorPlanData>({
    hasFloorPlan: false,
    fileName: undefined,
    dataUrl: undefined,
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load existing draft from local storage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem('piqqe_design_studio_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.role) setSelectedRole(parsed.role);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.project) {
          setProject((prev) => ({
            ...prev,
            ...parsed.project,
            name: parsed.project.name || 'First Project',
          }));
        }
        if (parsed.floorPlan) {
          setFloorPlan(parsed.floorPlan);
        }
      }
    } catch {
      // Ignore local storage parse error
    }
  }, []);

  // When property type changes, update dynamic sub-options
  const handlePropertyTypeChange = (newType: string) => {
    const config = PROPERTY_TYPE_CONFIGS[newType];
    setProject((prev) => ({
      ...prev,
      propertyType: newType,
      subTypeConfig: config ? config.options1[0] : '',
      subTypeElevation: config ? config.options2[0] : '',
    }));
  };

  // File Upload Handler (PDF or Image)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      const fileData: FloorPlanData = {
        hasFloorPlan: true,
        fileName: file.name,
        fileType: file.type || 'image/png',
        fileSizeKb: Math.round(file.size / 1024),
        dataUrl: resultStr,
        uploadedAt: new Date().toISOString(),
      };
      setFloorPlan(fileData);
      try {
        localStorage.setItem('piqqe_studio_floorplan_cache', JSON.stringify(fileData));
      } catch {}
    };
    reader.readAsDataURL(file);
  };

  // Load Sample 3BHK Noida Floor Plan
  const handleLoadSampleBlueprint = () => {
    const sampleData: FloorPlanData = {
      hasFloorPlan: true,
      fileName: 'Noida_Sec150_3BHK_Architectural_Blueprint.svg',
      fileType: 'image/svg+xml',
      fileSizeKb: 145,
      dataUrl: SAMPLE_FLOOR_PLAN_SVG,
      isSampleMock: true,
      uploadedAt: new Date().toISOString(),
    };
    setFloorPlan(sampleData);
    try {
      localStorage.setItem('piqqe_studio_floorplan_cache', JSON.stringify(sampleData));
    } catch {}
  };

  // Finish and navigate directly to 2D design studio dashboard
  const handleProceedToStudio = () => {
    const stateToSave = {
      role: selectedRole,
      profile,
      project,
      rooms: DEFAULT_DESIGN_ROOMS,
      floorPlan,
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
      currentStep: 3,
      isComplete: true,
      updatedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem('piqqe_design_studio_state', JSON.stringify(stateToSave));
    } catch (err) {
      console.warn('LocalStorage save error:', err);
    }

    router.push('/studio/dashboard');
  };

  // Role icon helper
  const renderRoleIcon = (roleId: StudioRoleType, className = 'w-5 h-5') => {
    switch (roleId) {
      case 'INTERIOR_DESIGNER':
        return <Building2 className={className} />;
      case 'FREELANCE_DESIGNER':
        return <Palette className={className} />;
      case '3D_VISUALISER':
        return <Layers className={className} />;
      case 'ARCHITECT':
        return <Compass className={className} />;
      case 'TURNKEY_CONTRACTOR':
        return <Hammer className={className} />;
      case 'MODULAR_SPECIALIST':
        return <Factory className={className} />;
      default:
        return <Building2 className={className} />;
    }
  };

  // 3-Step Navigation List
  const stepsList = [
    { num: 1, label: 'Role' },
    { num: 2, label: 'Profile' },
    { num: 3, label: 'Project Setup' },
  ];

  const currentPropertyConfig = PROPERTY_TYPE_CONFIGS[project.propertyType] || PROPERTY_TYPE_CONFIGS['Apartment / High-Rise Flat'];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1B1B1F] flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E4DED3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-[#1F4E5A] rounded-xl flex items-center justify-center text-[#B8924A] font-serif font-bold text-lg shadow-sm">
                P
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-xl font-bold tracking-tight text-[#1B1B1F]">PIQQE</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-[#1F4E5A] text-[#FAF7F2] px-2 py-0.5 rounded">
                    2D STUDIO ONBOARDING
                  </span>
                </div>
                <span className="text-[11px] text-[#3A3A42] block">
                  Quick Design Setup
                </span>
              </div>
            </Link>
          </div>

          {/* Stepper Indicator (3 Steps) */}
          <div className="flex items-center gap-1.5 bg-white border border-[#E4DED3] px-3.5 py-1.5 rounded-full shadow-xs">
            {stepsList.map((st, idx) => (
              <React.Fragment key={st.num}>
                <div
                  onClick={() => {
                    if (st.num < currentStep) setCurrentStep(st.num);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    currentStep === st.num
                      ? 'bg-[#1F4E5A] text-white shadow-xs'
                      : st.num < currentStep
                      ? 'bg-[#E8F1F3] text-[#1F4E5A] cursor-pointer hover:bg-[#C7DFE3]'
                      : 'text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border border-current">
                    {st.num < currentStep ? '✓' : st.num}
                  </span>
                  <span>{st.label}</span>
                </div>
                {idx < stepsList.length - 1 && (
                  <span className="text-gray-300 text-xs">/</span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/studio/projects"
              className="text-xs text-[#3A3A42] hover:text-[#1F4E5A] px-3 py-1.5 rounded-lg border border-[#E4DED3] bg-white transition-all font-semibold"
            >
              ← Projects Hub
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* ========================================================================= */}
        {/* STEP 1: SELECT YOUR ROLE (CLEAN & SIMPLE)                                 */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <span className="px-3 py-1 rounded-full bg-[#B8924A]/15 text-[#8E6E32] text-xs font-bold uppercase tracking-wider">
                Step 1 of 3 • Select Role
              </span>
              <h1 className="font-serif text-3xl font-semibold text-[#1B1B1F]">
                Choose Your Role
              </h1>
              <p className="text-sm text-[#3A3A42]">
                Select your industry practice to begin setting up your 2D design environment.
              </p>
            </div>

            {/* Simple, clean role selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {STUDIO_ROLES.map((role) => {
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between bg-white ${
                      isSelected
                        ? 'border-[#B8924A] bg-[#FAF7F2] ring-2 ring-[#B8924A]/30 shadow-xs'
                        : 'border-[#E4DED3] hover:border-[#1F4E5A]/50 hover:bg-[#FAF7F2]/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                          isSelected ? 'bg-[#1F4E5A] text-[#B8924A]' : 'bg-[#FAF7F2] text-[#1F4E5A]'
                        }`}
                      >
                        {renderRoleIcon(role.id, 'w-5 h-5')}
                      </div>
                      <span className={`text-sm ${isSelected ? 'font-bold text-[#1B1B1F]' : 'font-medium text-[#3A3A42]'}`}>
                        {role.title}
                      </span>
                    </div>

                    <div className="shrink-0 ml-2">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                          isSelected ? 'bg-[#1F4E5A] text-[#B8924A]' : 'border border-[#D9D0C3]'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-4 border-t border-[#E4DED3]">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-7 py-3 rounded-xl bg-[#1F4E5A] hover:bg-[#15363E] text-white font-semibold text-sm shadow-md transition-all flex items-center gap-2"
              >
                <span>Continue to Profile</span>
                <ArrowRight className="w-4 h-4 text-[#B8924A]" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 2: PROFILE (CLEAN: NAME, ORG, EMAIL, PHONE, CITY)                   */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <span className="px-3 py-1 rounded-full bg-[#B8924A]/15 text-[#8E6E32] text-xs font-bold uppercase tracking-wider">
                Step 2 of 3 • Basic Information
              </span>
              <h1 className="font-serif text-3xl font-semibold text-[#1B1B1F]">
                Your Details
              </h1>
              <p className="text-sm text-[#3A3A42]">
                Provide your profile details to personalize your workspace and project exports.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E4DED3] shadow-xs space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                  placeholder="e.g. Ar. Rohan Varma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium focus:border-[#B8924A] focus:outline-hidden"
                />
              </div>

              {/* Organisation (if any) */}
              <div>
                <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                  Organisation (If Any)
                </label>
                <input
                  type="text"
                  value={profile.orgName}
                  onChange={(e) => setProfile({ ...profile, orgName: e.target.value })}
                  placeholder="e.g. Studio Varma Spatial Architecture"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium focus:border-[#B8924A] focus:outline-hidden"
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    placeholder="rohan@studiovarma.in"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                    Phone Number (+91) *
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* City */}
              <div>
                <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  placeholder="e.g. Noida, Delhi NCR, Mumbai, Bengaluru"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium focus:border-[#B8924A] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Bottom Actions: Back + Buy Premium Leads + Create Project */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#E4DED3]">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#E4DED3] bg-white text-xs font-semibold text-[#1B1B1F] hover:bg-[#FAF7F2] flex items-center justify-center gap-1.5 order-2 sm:order-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto order-1 sm:order-2">
                {/* Buy Premium Leads Button -> redirects to /app/leads */}
                <Link
                  href="/app/leads"
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white font-bold text-xs shadow-soft transition-all flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-amber-200 fill-amber-200" />
                  <span>Buy Premium Leads</span>
                </Link>

                {/* Create Project Button -> proceeds to Step 3 */}
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#1F4E5A] hover:bg-[#15363E] text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <span>Create Project</span>
                  <ArrowRight className="w-4 h-4 text-[#B8924A]" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STEP 3: PROJECT SETUP (EDITABLE "First Project", PROPERTY TYPE DROPDOWNS,  */}
        {/* CARPET & SUPER AREA, FLOOR PLAN UPLOAD & PROCEED)                        */}
        {/* ========================================================================= */}
        {currentStep === 3 && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-200">
            <div className="text-center space-y-2">
              <span className="px-3 py-1 rounded-full bg-[#B8924A]/15 text-[#8E6E32] text-xs font-bold uppercase tracking-wider">
                Step 3 of 3 • Project Setup
              </span>
              <h1 className="font-serif text-3xl font-semibold text-[#1B1B1F]">
                Configure Your First Project
              </h1>
              <p className="text-sm text-[#3A3A42]">
                Name your project, select the property specifications, and attach a floor plan to begin designing.
              </p>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E4DED3] shadow-xs space-y-5">
              
              {/* 1. Project Name (Editable Textbox, default "First Project") */}
              <div>
                <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                  Project Name *
                </label>
                <input
                  type="text"
                  value={project.name}
                  onChange={(e) => setProject({ ...project, name: e.target.value })}
                  placeholder="First Project"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-base font-semibold text-[#1B1B1F] focus:border-[#B8924A] focus:outline-hidden"
                />
              </div>

              {/* 2. Property Type Dropdown */}
              <div>
                <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                  Property Type *
                </label>
                <select
                  value={project.propertyType}
                  onChange={(e) => handlePropertyTypeChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium text-[#1B1B1F] focus:border-[#B8924A] focus:outline-hidden cursor-pointer"
                >
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>

              {/* 3. Contextual Dynamic Sub-Dropdowns based on Property Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAF7F2] p-4 rounded-xl border border-[#E4DED3]">
                <div>
                  <label className="block text-[11px] font-bold text-[#1F4E5A] uppercase tracking-wider mb-1.5">
                    {currentPropertyConfig.label1} *
                  </label>
                  <select
                    value={project.subTypeConfig || currentPropertyConfig.options1[0]}
                    onChange={(e) => setProject({ ...project, subTypeConfig: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E4DED3] bg-white text-xs font-medium text-[#1B1B1F] focus:border-[#B8924A] focus:outline-hidden cursor-pointer"
                  >
                    {currentPropertyConfig.options1.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#1F4E5A] uppercase tracking-wider mb-1.5">
                    {currentPropertyConfig.label2} *
                  </label>
                  <select
                    value={project.subTypeElevation || currentPropertyConfig.options2[0]}
                    onChange={(e) => setProject({ ...project, subTypeElevation: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E4DED3] bg-white text-xs font-medium text-[#1B1B1F] focus:border-[#B8924A] focus:outline-hidden cursor-pointer"
                  >
                    {currentPropertyConfig.options2.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4. Carpet Area and Super Area Textboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                    Carpet Area (sq.ft) *
                  </label>
                  <input
                    type="number"
                    value={project.carpetAreaSqFt || ''}
                    onChange={(e) => setProject({ ...project, carpetAreaSqFt: Number(e.target.value) })}
                    placeholder="e.g. 1850"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1B1B1F] uppercase tracking-wider mb-1.5">
                    Super Area / Built-up Area (sq.ft) *
                  </label>
                  <input
                    type="number"
                    value={project.superAreaSqFt || ''}
                    onChange={(e) => setProject({ ...project, superAreaSqFt: Number(e.target.value) })}
                    placeholder="e.g. 2450"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-sm font-medium focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* 5. Upload Floor Plan Option */}
              <div className="pt-2 border-t border-[#F0ECE4] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#1B1B1F] uppercase tracking-wider">
                    Upload Floor Plan (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={handleLoadSampleBlueprint}
                    className="text-[11px] font-bold text-[#8E6E32] hover:text-[#1F4E5A] bg-[#B8924A]/10 hover:bg-[#B8924A]/20 px-2.5 py-1 rounded-lg border border-[#B8924A]/30 transition-all flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-[#B8924A]" />
                    <span>Sample Blueprint</span>
                  </button>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/png, image/jpeg, image/svg+xml, application/pdf"
                  className="hidden"
                />

                {floorPlan.dataUrl ? (
                  <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#B8924A]/40 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#1F4E5A] text-[#B8924A] flex items-center justify-center shrink-0">
                        <FileCheck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#1B1B1F] truncate block">
                          {floorPlan.fileName}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {floorPlan.fileSizeKb ? `${floorPlan.fileSizeKb} KB • ` : ''}Ready for 2D Design Canvas
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs text-[#1F4E5A] hover:underline font-semibold shrink-0 ml-2"
                    >
                      Change
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-[#E4DED3] hover:border-[#B8924A] p-5 rounded-xl text-center cursor-pointer bg-[#FAF7F2] transition-colors"
                  >
                    <Upload className="w-6 h-6 text-gray-400 mx-auto mb-1.5" />
                    <span className="text-xs font-bold text-[#1B1B1F] block">
                      Click to upload floor plan (PDF, PNG, JPG, SVG)
                    </span>
                    <span className="text-[10px] text-gray-500">
                      Or continue without upload — a clean CAD grid will be initialized
                    </span>
                  </div>
                )}
              </div>

            </div>

            {/* Bottom Actions: Back + Proceed to 2D Studio */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E4DED3]">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="px-5 py-2.5 rounded-xl border border-[#E4DED3] bg-white text-xs font-semibold text-[#1B1B1F] hover:bg-[#FAF7F2] flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleProceedToStudio}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-[#1F4E5A] to-[#15363E] hover:from-[#15363E] hover:to-[#0F262C] text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Proceed to 2D Design Studio</span>
                <ArrowRight className="w-4 h-4 text-[#B8924A]" />
              </button>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
