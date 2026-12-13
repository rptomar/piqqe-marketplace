'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building2,
  Layers,
  Compass,
  Palette,
  FileSpreadsheet,
  Hammer,
  Sparkles,
  Search,
  Filter,
  Plus,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
  ChevronDown,
  User,
  ShoppingBag,
  ExternalLink,
  Share2,
  Eye,
  Sliders,
  ShieldCheck,
  TrendingUp,
  Briefcase,
  Wallet,
  Menu,
  X,
  Phone,
  Mail,
  Home,
} from 'lucide-react';
import { ProjectPipelineItem } from '../boq-types';
import { PROJECTS_PIPELINE } from '../gallery-data';
import { INITIAL_STUDIO_STATE, StudioOnboardingState } from '../types';

export default function StudioProjectsHubPage() {
  const router = useRouter();

  // Active Stage Filter: ALL | PRESALES | DOP | EXECUTION
  const [activeStage, setActiveStage] = useState<'ALL' | 'PRESALES' | 'DOP' | 'EXECUTION'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [propertyTypeFilter, setPropertyTypeFilter] = useState('ALL');
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectPipelineItem[]>(PROJECTS_PIPELINE);

  // Sync with localStorage if user created/edited project in onboarding
  useEffect(() => {
    try {
      const saved = localStorage.getItem('piqqe_design_studio_state');
      if (saved) {
        const parsed: StudioOnboardingState = JSON.parse(saved);
        if (parsed.project && parsed.project.id) {
          // If project exists in PROJECTS_PIPELINE, update it; otherwise add it to DOP stage
          setProjects((prev) => {
            const exists = prev.some((p) => p.id === parsed.project.id);
            if (exists) {
              return prev.map((p) => {
                if (p.id === parsed.project.id) {
                  return {
                    ...p,
                    name: parsed.project.name || p.name,
                    clientName: parsed.project.clientName || p.clientName,
                    propertyType: parsed.project.propertyType || p.propertyType,
                    carpetAreaSqFt: parsed.project.carpetAreaSqFt || p.carpetAreaSqFt,
                    superAreaSqFt: parsed.project.superAreaSqFt || p.superAreaSqFt,
                    city: parsed.project.city || p.city,
                    locationArea: parsed.project.locationArea || p.locationArea,
                  };
                }
                return p;
              });
            } else {
              // Add new project from onboarding
              const newProj: ProjectPipelineItem = {
                id: parsed.project.id,
                name: parsed.project.name || 'Bespoke Design Project',
                clientName: parsed.project.clientName || 'Client Residence',
                clientPhone: parsed.project.clientPhone || '+91 98765 43210',
                clientEmail: parsed.project.clientEmail || 'client@piqqe.in',
                propertyType: parsed.project.propertyType || 'Apartment / High-Rise Flat',
                subTypeConfig: parsed.project.subTypeConfig || '3 BHK Standard',
                carpetAreaSqFt: parsed.project.carpetAreaSqFt || 2000,
                superAreaSqFt: parsed.project.superAreaSqFt || 2600,
                city: parsed.project.city || 'Noida',
                locationArea: parsed.project.locationArea || 'Sector 150',
                stage: 'DOP',
                statusLabel: 'Spatial 2D CAD & Initial Moodboard Setup',
                progressPercent: 60,
                currentVersion: 'v1.0',
                thumbnailUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
                budgetEstLakhs: parsed.project.budgetEstLakhs || 45,
                budgetTurnkeyLakhs: (parsed.project.budgetEstLakhs || 45) * 0.9,
                targetDays: parsed.project.targetDays || 60,
                createdAt: parsed.project.createdAt || new Date().toISOString(),
                lastActivity: 'Project created via 2D Studio Onboarding',
                roomsCount: parsed.rooms ? parsed.rooms.length : 6,
                executiveSummary: 'Custom interior design project with auto-generated CAD zoning and factory-linked BOQ.',
              };
              return [newProj, ...prev];
            }
          });
        }
      }
    } catch {
      // fallback
    }
  }, []);

  // Filtered Projects
  const filteredProjects = projects.filter((project) => {
    // Stage Filter
    if (activeStage !== 'ALL' && project.stage !== activeStage) return false;

    // Property Type Filter
    if (propertyTypeFilter !== 'ALL' && !project.propertyType.toLowerCase().includes(propertyTypeFilter.toLowerCase())) {
      return false;
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = project.name.toLowerCase().includes(q);
      const matchClient = project.clientName.toLowerCase().includes(q);
      const matchCity = project.city.toLowerCase().includes(q);
      const matchLocation = project.locationArea.toLowerCase().includes(q);
      const matchType = project.propertyType.toLowerCase().includes(q);
      return matchName || matchClient || matchCity || matchLocation || matchType;
    }

    return true;
  });

  // KPI Calculations
  const presalesCount = projects.filter((p) => p.stage === 'PRESALES').length;
  const dopCount = projects.filter((p) => p.stage === 'DOP').length;
  const execCount = projects.filter((p) => p.stage === 'EXECUTION').length;

  const presalesSumLakhs = projects
    .filter((p) => p.stage === 'PRESALES')
    .reduce((sum, p) => sum + (p.budgetEstLakhs || 0), 0);
  const dopSumLakhs = projects
    .filter((p) => p.stage === 'DOP')
    .reduce((sum, p) => sum + (p.budgetTurnkeyLakhs || 0), 0);
  const execSumLakhs = projects
    .filter((p) => p.stage === 'EXECUTION')
    .reduce((sum, p) => sum + (p.budgetTurnkeyLakhs || 0), 0);

  // Handle Opening a Project in Studio Dashboard
  const handleOpenProjectInStudio = (project: ProjectPipelineItem) => {
    try {
      const existingRaw = localStorage.getItem('piqqe_design_studio_state');
      let baseState: StudioOnboardingState = INITIAL_STUDIO_STATE;
      if (existingRaw) {
        baseState = JSON.parse(existingRaw);
      }

      // Merge selected project into active state
      const updatedState: StudioOnboardingState = {
        ...baseState,
        project: {
          id: project.id,
          name: project.name,
          clientName: project.clientName,
          clientPhone: project.clientPhone,
          clientEmail: project.clientEmail,
          propertyType: project.propertyType,
          subTypeConfig: project.subTypeConfig,
          carpetAreaSqFt: project.carpetAreaSqFt,
          superAreaSqFt: project.superAreaSqFt,
          budgetEstLakhs: project.budgetEstLakhs,
          targetDays: project.targetDays,
          city: project.city,
          locationArea: project.locationArea,
          createdAt: project.createdAt,
          stage: project.stage,
          statusLabel: project.statusLabel,
          progressPercent: project.progressPercent,
          currentVersion: project.currentVersion,
          thumbnailUrl: project.thumbnailUrl,
          lastActivity: project.lastActivity,
        },
      };

      localStorage.setItem('piqqe_design_studio_state', JSON.stringify(updatedState));
      router.push('/studio/dashboard');
    } catch {
      router.push('/studio/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#071316] text-[#FAF7F2] font-sans flex flex-col">
      {/* ===================================================================== */}
      {/* TOP BAR / NAVIGATION                                                  */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0E2024]/95 backdrop-blur-md border-b border-[#1F4E5A] px-4 sm:px-8 py-3.5 flex items-center justify-between">
        {/* Left: Brand & Studio Profile */}
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1F4E5A] to-[#0A181B] text-[#B8924A] flex items-center justify-center font-serif font-black text-xl shadow-md border border-[#B8924A]/40 group-hover:scale-105 transition-all">
              P
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold tracking-tight text-white text-base">
                  PIQQE <span className="text-[#B8924A] font-light">STUDIO</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#B8924A]/20 text-[#B8924A] border border-[#B8924A]/30 px-2 py-0.5 rounded-full">
                  Projects Hub
                </span>
              </div>
              <p className="text-[11px] text-white/50 hidden sm:block">
                Presales • Design Optimization (DOP) • Site Execution
              </p>
            </div>
          </Link>
        </div>

        {/* Center: Stage Shortcut Pills */}
        <div className="hidden lg:flex items-center bg-[#071316] p-1 rounded-xl border border-white/10 text-xs">
          <button
            onClick={() => setActiveStage('ALL')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all ${
              activeStage === 'ALL'
                ? 'bg-[#1F4E5A] text-white shadow-xs'
                : 'text-white/60 hover:text-white'
            }`}
          >
            All Projects ({projects.length})
          </button>
          <button
            onClick={() => setActiveStage('PRESALES')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeStage === 'PRESALES'
                ? 'bg-[#B8924A] text-white shadow-xs'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Presales ({presalesCount})</span>
          </button>
          <button
            onClick={() => setActiveStage('DOP')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeStage === 'DOP'
                ? 'bg-[#1F4E5A] text-white border border-[#B8924A]/50 shadow-xs'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-teal-300" />
            <span>DOP Design ({dopCount})</span>
          </button>
          <button
            onClick={() => setActiveStage('EXECUTION')}
            className={`px-3.5 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              activeStage === 'EXECUTION'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Hammer className="w-3.5 h-3.5 text-emerald-300" />
            <span>Execution ({execCount})</span>
          </button>
        </div>

        {/* Right: Platform Menu Dropdown, Marketplace, & Create Project */}
        <div className="flex items-center gap-3">
          {/* Platform Navigation Menu Toggle */}
          <div className="relative">
            <button
              onClick={() => setIsNavMenuOpen(!isNavMenuOpen)}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-1.5 text-white/90 transition-all"
              title="Platform Routing Menu"
            >
              <Menu className="w-3.5 h-3.5 text-[#B8924A]" />
              <span className="hidden md:inline">Platform Menu</span>
              <ChevronDown className="w-3 h-3 text-white/40" />
            </button>

            {/* Platform Menu Dropdown */}
            {isNavMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-[#0E2024] border border-[#1F4E5A] rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between pb-2 border-b border-white/10 px-2">
                  <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider">
                    Quick Navigation
                  </span>
                  <button
                    onClick={() => setIsNavMenuOpen(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-1 pt-2">
                  <Link
                    href="/"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <Home className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div className="font-bold">Home Page</div>
                      <div className="text-[10px] text-white/40">PIQQE Platform Landing</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/projects"
                    className="p-2 rounded-xl bg-[#1F4E5A]/40 flex items-center gap-2.5 text-xs text-white font-bold transition-all"
                  >
                    <Layers className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div>Projects Hub</div>
                      <div className="text-[10px] text-white/40 font-normal">Presales • DOP • Execution</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/dashboard"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <Palette className="w-4 h-4 text-teal-400" />
                    <div>
                      <div className="font-bold">Active Studio Dashboard</div>
                      <div className="text-[10px] text-white/40">2D CAD • Moodboard • BOQ</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/review"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <Eye className="w-4 h-4 text-amber-300" />
                    <div>
                      <div className="font-bold">Client Review Portal</div>
                      <div className="text-[10px] text-white/40">Homeowner Feedback & Versions</div>
                    </div>
                  </Link>

                  <div className="h-px bg-white/10 my-1" />

                  <Link
                    href="/app/leads"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div className="font-bold">Lead Marketplace</div>
                      <div className="text-[10px] text-white/40">Buy Verified Luxury Client Leads</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/hire-person"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <User className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-bold">Hire Professionals</div>
                      <div className="text-[10px] text-white/40">3D Visualisers & Site Contractors</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/create-jobs"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="font-bold">Post Tenders / Jobs</div>
                      <div className="text-[10px] text-white/40">Carpentry, Civil & MEP Tenders</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/my-leads"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <ShieldCheck className="w-4 h-4 text-teal-400" />
                    <div>
                      <div className="font-bold">My Claimed Leads</div>
                      <div className="text-[10px] text-white/40">Track Active Homeowner Enquiries</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/wallet"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <Wallet className="w-4 h-4 text-yellow-400" />
                    <div>
                      <div className="font-bold">Studio Wallet & Escrow</div>
                      <div className="text-[10px] text-white/40">Lead Credits & Milestone Escrows</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/insights"
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white transition-all"
                  >
                    <TrendingUp className="w-4 h-4 text-sky-400" />
                    <div>
                      <div className="font-bold">Marketplace Insights</div>
                      <div className="text-[10px] text-white/40">City Demand & Pricing Trends</div>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Buy Leads Button */}
          <Link
            href="/app/leads"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#B8924A]/40 bg-[#B8924A]/10 hover:bg-[#B8924A]/20 text-xs font-semibold text-[#B8924A] transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Marketplace</span>
          </Link>

          {/* Create Project Button */}
          <Link
            href="/studio/onboarding"
            className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Project</span>
          </Link>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* HERO & PIPELINE STAGES KPI STRIP                                      */}
      {/* ===================================================================== */}
      <section className="px-4 sm:px-8 pt-8 pb-6 bg-gradient-to-b from-[#0E2024]/60 to-transparent">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Title */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#B8924A] font-semibold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#B8924A]" />
                <span>Interior Architecture & Execution Pipeline</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
                Spatial Projects Ecosystem
              </h1>
              <p className="text-xs sm:text-sm text-white/60 max-w-2xl mt-1">
                Manage your firm&apos;s active portfolio across three critical phases: Presales pitching, Design
                Optimization &amp; Planning (DOP), and on-site factory execution.
              </p>
            </div>

            {/* Firm Identity Chip */}
            <div className="flex items-center gap-3 bg-[#0A181B] border border-white/10 p-2.5 rounded-2xl shrink-0">
              <div className="w-10 h-10 rounded-xl bg-[#1F4E5A] text-[#B8924A] flex items-center justify-center font-bold font-serif text-lg">
                RV
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Ar. Rohan Varma</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-[10px] text-white/50">Studio Varma Spatial Architecture</div>
                <div className="text-[9px] text-[#B8924A] font-medium">PIQQE Verified Practice • NCR</div>
              </div>
            </div>
          </div>

          {/* 3-Stage Pipeline Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. PRESALES CARD */}
            <div
              onClick={() => setActiveStage('PRESALES')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                activeStage === 'PRESALES'
                  ? 'bg-gradient-to-br from-[#B8924A]/20 to-[#0A181B] border-[#B8924A] shadow-lg shadow-[#B8924A]/10 scale-[1.02]'
                  : 'bg-[#0E2024]/70 border-white/10 hover:border-white/20 hover:bg-[#0E2024]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-[#B8924A]/20 text-[#B8924A] flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#B8924A]/15 text-[#B8924A] px-2 py-0.5 rounded-md border border-[#B8924A]/30">
                  Phase 01
                </span>
              </div>
              <div className="mt-3">
                <h3 className="font-serif text-base font-bold text-white">Presales &amp; Inception</h3>
                <p className="text-[11px] text-white/60 mt-0.5 line-clamp-1">
                  Floor plan intake, CAD survey, concept pitching &amp; budget qualification.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-lg font-black text-white">{presalesCount}</span>
                  <span className="text-xs text-white/50 ml-1">Projects</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#B8924A]">₹{(presalesSumLakhs / 100).toFixed(2)} Cr</span>
                  <div className="text-[9px] text-white/40">Pipeline Target</div>
                </div>
              </div>
            </div>

            {/* 2. DOP (DESIGN PROJECTS) CARD */}
            <div
              onClick={() => setActiveStage('DOP')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                activeStage === 'DOP'
                  ? 'bg-gradient-to-br from-[#1F4E5A]/40 to-[#0A181B] border-[#1F4E5A] border-l-4 border-l-[#B8924A] shadow-lg shadow-teal-900/30 scale-[1.02]'
                  : 'bg-[#0E2024]/70 border-white/10 hover:border-white/20 hover:bg-[#0E2024]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-[#1F4E5A] text-teal-300 flex items-center justify-center">
                  <Palette className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#1F4E5A] text-teal-200 px-2 py-0.5 rounded-md border border-teal-500/30">
                  Phase 02 • Core Design
                </span>
              </div>
              <div className="mt-3">
                <h3 className="font-serif text-base font-bold text-white">DOP (Design Projects)</h3>
                <p className="text-[11px] text-white/60 mt-0.5 line-clamp-1">
                  2D spatial layouts, Canva moodboards, live BOQ sync &amp; client signoff.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-lg font-black text-white">{dopCount}</span>
                  <span className="text-xs text-white/50 ml-1">In Studio</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-teal-300">₹{dopSumLakhs.toFixed(2)} Lakhs</span>
                  <div className="text-[9px] text-white/40">Under Sign-Off</div>
                </div>
              </div>
            </div>

            {/* 3. EXECUTION CARD */}
            <div
              onClick={() => setActiveStage('EXECUTION')}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                activeStage === 'EXECUTION'
                  ? 'bg-gradient-to-br from-emerald-900/30 to-[#0A181B] border-emerald-600 shadow-lg shadow-emerald-950/40 scale-[1.02]'
                  : 'bg-[#0E2024]/70 border-white/10 hover:border-white/20 hover:bg-[#0E2024]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-lg bg-emerald-900/40 text-emerald-400 flex items-center justify-center">
                  <Hammer className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-900/30 text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-500/30">
                  Phase 03
                </span>
              </div>
              <div className="mt-3">
                <h3 className="font-serif text-base font-bold text-white">On-Site Execution</h3>
                <p className="text-[11px] text-white/60 mt-0.5 line-clamp-1">
                  Factory millwork cutting, civil work, electrical MEP &amp; site handover.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-lg font-black text-white">{execCount}</span>
                  <span className="text-xs text-white/50 ml-1">Active Sites</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-400">₹{execSumLakhs.toFixed(2)} Lakhs</span>
                  <div className="text-[9px] text-white/40">Turnkey Value</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SEARCH, STAGE TABS & PROJECTS GRID                                    */}
      {/* ===================================================================== */}
      <main className="flex-1 px-4 sm:px-8 py-6 max-w-7xl mx-auto w-full">
        {/* Controls Bar: Search & Property Type Filter */}
        <div className="bg-[#0E2024] p-3 rounded-2xl border border-[#1F4E5A]/50 flex flex-col md:flex-row items-center justify-between gap-3 mb-6">
          {/* Search Input */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by project name, client, sector or city..."
              className="w-full bg-[#071316] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-white/40 focus:outline-hidden focus:border-[#B8924A]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Mobile Stage Selector */}
          <div className="flex lg:hidden items-center gap-1 w-full overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => setActiveStage('ALL')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                activeStage === 'ALL' ? 'bg-[#1F4E5A] text-white' : 'bg-white/5 text-white/60'
              }`}
            >
              All ({projects.length})
            </button>
            <button
              onClick={() => setActiveStage('PRESALES')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                activeStage === 'PRESALES' ? 'bg-[#B8924A] text-white' : 'bg-white/5 text-white/60'
              }`}
            >
              Presales ({presalesCount})
            </button>
            <button
              onClick={() => setActiveStage('DOP')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                activeStage === 'DOP' ? 'bg-[#1F4E5A] text-white' : 'bg-white/5 text-white/60'
              }`}
            >
              DOP ({dopCount})
            </button>
            <button
              onClick={() => setActiveStage('EXECUTION')}
              className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                activeStage === 'EXECUTION' ? 'bg-emerald-700 text-white' : 'bg-white/5 text-white/60'
              }`}
            >
              Execution ({execCount})
            </button>
          </div>

          {/* Property Filter Dropdown */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs text-white/50 shrink-0 hidden sm:inline">Property Typology:</span>
            <select
              value={propertyTypeFilter}
              onChange={(e) => setPropertyTypeFilter(e.target.value)}
              className="bg-[#071316] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-hidden focus:border-[#B8924A] w-full md:w-auto"
            >
              <option value="ALL">All Typologies</option>
              <option value="Penthouse">Luxury Penthouse</option>
              <option value="Duplex">Duplex / Triplex</option>
              <option value="Villa">Villa / Bungalow</option>
              <option value="Apartment">Apartment / High-Rise</option>
            </select>
          </div>
        </div>

        {/* Section Heading & Result Count */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {activeStage === 'ALL'
                ? 'All Architectural Projects'
                : activeStage === 'PRESALES'
                ? 'Presales Inception & Feasibility'
                : activeStage === 'DOP'
                ? 'Design Optimization & Planning (DOP)'
                : 'Active Execution & Millwork Handover'}
            </span>
            <span className="text-[10px] bg-white/10 text-white/70 px-2 py-0.5 rounded-full font-mono">
              {filteredProjects.length} Result{filteredProjects.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="text-xs text-white/50">
            Click any project to enter its <span className="text-[#B8924A] font-bold">2D Studio Dashboard</span>
          </div>
        </div>

        {/* =================================================================== */}
        {/* PROJECTS CARDS GRID                                                 */}
        {/* =================================================================== */}
        {filteredProjects.length === 0 ? (
          <div className="bg-[#0E2024] rounded-2xl border border-white/10 p-12 text-center max-w-md mx-auto my-12">
            <Search className="w-10 h-10 text-white/20 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-white">No projects found</h3>
            <p className="text-xs text-white/50 mt-1 mb-5">
              No architectural project matches the selected stage or search keywords.
            </p>
            <button
              onClick={() => {
                setActiveStage('ALL');
                setSearchQuery('');
                setPropertyTypeFilter('ALL');
              }}
              className="px-4 py-2 bg-[#1F4E5A] hover:bg-[#15363E] text-white text-xs font-bold rounded-xl"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredProjects.map((project) => {
              const isPresales = project.stage === 'PRESALES';
              const isDOP = project.stage === 'DOP';
              const isExecution = project.stage === 'EXECUTION';

              return (
                <div
                  key={project.id}
                  className="bg-[#0E2024] rounded-2xl border border-[#1F4E5A]/50 hover:border-[#B8924A]/60 shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden group"
                >
                  {/* Card Header with Image & Badges */}
                  <div className="relative h-44 w-full bg-[#071316] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.thumbnailUrl}
                      alt={project.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E2024] via-[#0E2024]/40 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      {/* Stage Pill */}
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg shadow-md border ${
                          isPresales
                            ? 'bg-[#B8924A] text-white border-[#B8924A]'
                            : isDOP
                            ? 'bg-[#1F4E5A] text-teal-200 border-teal-400/40'
                            : 'bg-emerald-800 text-white border-emerald-500/40'
                        }`}
                      >
                        {isPresales ? 'Phase 1: Presales' : isDOP ? 'Phase 2: DOP Design' : 'Phase 3: Execution'}
                      </span>

                      {/* Version Tag */}
                      <span className="text-[10px] font-mono font-bold bg-black/60 backdrop-blur-sm text-[#B8924A] border border-[#B8924A]/30 px-2 py-0.5 rounded-md">
                        {project.currentVersion}
                      </span>
                    </div>

                    {/* Bottom Metadata in Image */}
                    <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A]">
                          {project.propertyType}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-white/80">
                          <MapPin className="w-3 h-3 text-white/50" />
                          <span>{project.locationArea}, {project.city}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-white/50 block">Est. Turnkey BOQ</span>
                        <span className="font-mono text-sm font-black text-emerald-400">
                          ₹{project.budgetTurnkeyLakhs ? `${project.budgetTurnkeyLakhs.toFixed(2)} L` : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Title & Client */}
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="font-serif text-base font-bold text-white group-hover:text-[#B8924A] transition-colors">
                          {project.name}
                        </h2>
                      </div>

                      {/* Client Representative Bar */}
                      <div className="mt-2 flex items-center justify-between text-xs bg-[#071316] p-2 rounded-xl border border-white/5">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-[#1F4E5A] text-[#B8924A] flex items-center justify-center font-bold text-[10px]">
                            {project.clientName.charAt(0)}
                          </div>
                          <div>
                            <span className="text-white font-semibold block">{project.clientName}</span>
                            <span className="text-[10px] text-white/40">{project.subTypeConfig}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 text-white/60 text-[11px]">
                          <span className="font-mono">{project.carpetAreaSqFt} sq.ft carpet</span>
                          <span>•</span>
                          <span>{project.roomsCount || 6} Rooms</span>
                        </div>
                      </div>

                      {/* Status / Activity Note */}
                      <div className="mt-3 text-xs text-white/70 flex items-start gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#B8924A] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-white font-medium">{project.statusLabel}</span>
                          <p className="text-[10px] text-white/40 mt-0.5">{project.lastActivity}</p>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[10px] text-white/50 mb-1">
                          <span>Milestone Completion</span>
                          <span className="font-mono font-bold text-white">{project.progressPercent}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              isPresales
                                ? 'bg-gradient-to-r from-[#B8924A] to-amber-300'
                                : isDOP
                                ? 'bg-gradient-to-r from-teal-500 to-emerald-400'
                                : 'bg-gradient-to-r from-emerald-500 to-teal-300'
                            }`}
                            style={{ width: `${project.progressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {/* Client Review Link */}
                        <Link
                          href="/studio/review?view=moodboard"
                          className="px-2.5 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-white/80 hover:text-white flex items-center gap-1.5 transition-all"
                          title="Open Client-Facing Moodboard &amp; BOQ Review"
                        >
                          <Eye className="w-3 h-3 text-amber-300" />
                          <span>Client View</span>
                        </Link>

                        {/* Setup / Onboarding Specs */}
                        <Link
                          href="/studio/onboarding"
                          className="px-2.5 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-white/80 hover:text-white flex items-center gap-1.5 transition-all"
                          title="Modify Project Parameters"
                        >
                          <Sliders className="w-3 h-3 text-[#B8924A]" />
                          <span className="hidden sm:inline">Specs</span>
                        </Link>
                      </div>

                      {/* Primary Open Studio Dashboard Button */}
                      <button
                        onClick={() => handleOpenProjectInStudio(project)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1F4E5A] to-[#15363E] hover:from-[#15363E] hover:to-[#0F262C] border border-[#B8924A]/40 text-white text-xs font-bold flex items-center gap-1.5 shadow-md hover:scale-[1.02] transition-all cursor-pointer"
                      >
                        <span>Open Dashboard</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#B8924A]" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* ===================================================================== */}
      {/* FOOTER                                                                */}
      {/* ===================================================================== */}
      <footer className="border-t border-[#1F4E5A] bg-[#0A181B] px-4 sm:px-8 py-5 mt-12 text-center text-xs text-white/40 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[#1F4E5A] text-[#B8924A] flex items-center justify-center font-serif font-bold text-xs">
            P
          </div>
          <span>PIQQE Spatial Architecture &amp; Execution System • 2026</span>
        </div>
        <div className="flex items-center gap-4 text-white/60">
          <Link href="/app/leads" className="hover:text-white transition-colors">
            Lead Marketplace
          </Link>
          <Link href="/app/hire-person" className="hover:text-white transition-colors">
            Hire Contractors
          </Link>
          <Link href="/studio/dashboard" className="hover:text-white transition-colors">
            Active 2D Studio
          </Link>
        </div>
      </footer>
    </div>
  );
}
