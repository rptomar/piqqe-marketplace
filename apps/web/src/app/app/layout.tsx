'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  ChevronDown,
  Layers,
  Palette,
  Eye,
  ShoppingBag,
  UserCheck,
  Briefcase,
  ShieldCheck,
  Wallet,
  TrendingUp,
  Home,
  Plus,
} from 'lucide-react';

export default function StudioMarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { label: 'Available Opportunities', href: '/app/leads', badge: '4 New' },
    { label: 'My Pipeline', href: '/app/my-leads', badge: '4 Active' },
    { label: 'Create Jobs', href: '/app/create-jobs', badge: 'Post & Manage' },
    { label: 'Hire Person', href: '/app/hire-person', badge: 'Talent & Gigs' },
    { label: 'Wallet & Grants', href: '/app/wallet', badge: '1 Free Lead' },
    { label: 'Claims & Refunds', href: '/app/claims', badge: undefined },
    { label: 'Studio Insights', href: '/app/insights', badge: 'Score 88' },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1B1B1F] flex flex-col font-sans">
      {/* Top Studio Bar */}
      <header className="bg-[#1F4E5A] text-white px-4 sm:px-6 py-3 flex items-center justify-between border-b border-[#B8924A]/30 shadow-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/app/leads" className="flex items-center gap-2">
            <span className="text-2xl font-serif font-light tracking-wider text-white">PIQQE</span>
            <span className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded bg-[#B8924A] text-white font-bold font-sans">
              MARKETPLACE
            </span>
          </Link>

          {/* Quick link to Projects Hub */}
          <Link
            href="/studio/projects"
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all border border-white/10"
            title="Projects Hub (Presales, DOP, Execution)"
          >
            <Layers className="w-3.5 h-3.5 text-[#B8924A]" />
            <span>Projects Hub</span>
          </Link>

          {/* Quick link to 2D Studio */}
          <Link
            href="/studio/dashboard"
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all border border-white/10"
            title="Active 2D Studio Workspace"
          >
            <Palette className="w-3.5 h-3.5 text-teal-300" />
            <span>2D Studio</span>
          </Link>

          {/* Platform Routing Menu Button */}
          <div className="relative">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="px-2.5 py-1 rounded-lg bg-[#B8924A]/30 hover:bg-[#B8924A]/50 border border-[#B8924A]/50 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="Platform Routing Menu"
            >
              <Menu className="w-3.5 h-3.5 text-[#B8924A]" />
              <span>Platform Menu</span>
              <ChevronDown className="w-3 h-3 text-white/70" />
            </button>

            {/* Platform Dropdown */}
            {isMenuOpen && (
              <div className="absolute left-0 mt-2 w-72 bg-[#0E2024] border border-[#1F4E5A] rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in zoom-in-95 text-white">
                <div className="flex items-center justify-between pb-2 border-b border-white/10 px-2">
                  <span className="text-[11px] font-bold text-white/40 uppercase tracking-wider">
                    Platform Routing
                  </span>
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-1 pt-2">
                  <Link
                    href="/"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Home className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div className="font-bold">Home Page</div>
                      <div className="text-[10px] text-white/40">PIQQE Landing Page</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/projects"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Layers className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div className="font-bold">Projects Hub</div>
                      <div className="text-[10px] text-white/40">Presales • DOP • Execution</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Palette className="w-4 h-4 text-teal-300" />
                    <div>
                      <div className="font-bold">2D Studio Dashboard</div>
                      <div className="text-[10px] text-white/40">Active Project CAD &amp; Moodboard</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/review"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Eye className="w-4 h-4 text-amber-300" />
                    <div>
                      <div className="font-bold">Client Review Portal</div>
                      <div className="text-[10px] text-white/40">Homeowner Feedback Portal</div>
                    </div>
                  </Link>

                  <div className="h-px bg-white/10 my-1" />

                  <Link
                    href="/app/leads"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl bg-[#1F4E5A]/50 flex items-center gap-2.5 text-xs text-white font-bold"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#B8924A]" />
                    <div>
                      <div>Lead Marketplace</div>
                      <div className="text-[10px] text-white/50 font-normal">Buy Verified Luxury Client Leads</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/hire-person"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="font-bold">Hire Professionals</div>
                      <div className="text-[10px] text-white/40">3D Visualisers &amp; Contractors</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/create-jobs"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="font-bold">Post Tenders / Jobs</div>
                      <div className="text-[10px] text-white/40">Carpentry, Civil &amp; MEP Tenders</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/my-leads"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <ShieldCheck className="w-4 h-4 text-teal-400" />
                    <div>
                      <div className="font-bold">My Claimed Leads</div>
                      <div className="text-[10px] text-white/40">Track Active Leads</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/wallet"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Wallet className="w-4 h-4 text-yellow-400" />
                    <div>
                      <div className="font-bold">Studio Wallet</div>
                      <div className="text-[10px] text-white/40">Lead Credits &amp; Escrow</div>
                    </div>
                  </Link>

                  <Link
                    href="/app/insights"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <TrendingUp className="w-4 h-4 text-sky-400" />
                    <div>
                      <div className="font-bold">Marketplace Insights</div>
                      <div className="text-[10px] text-white/40">City Demand Analytics</div>
                    </div>
                  </Link>

                  <Link
                    href="/studio/onboarding"
                    onClick={() => setIsMenuOpen(false)}
                    className="p-2 rounded-xl hover:bg-white/5 flex items-center gap-2.5 text-xs text-white/80 hover:text-white"
                  >
                    <Plus className="w-4 h-4 text-rose-400" />
                    <div>
                      <div className="font-bold">+ New Project Setup</div>
                      <div className="text-[10px] text-white/40">Create 2D Studio Project</div>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Studio Wallet & Quick Switchers */}
        <div className="flex items-center gap-2.5 text-xs">
          {/* Free Lead Badge */}
          <Link
            href="/app/wallet"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#B8924A]/90 hover:bg-[#B8924A] text-white font-semibold transition-all shadow-sm"
          >
            <span>🎁</span>
            <span className="hidden sm:inline">1 Free Premium Lead</span>
          </Link>

          {/* Wallet Balance */}
          <Link
            href="/app/wallet"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-medium border border-white/20 transition-all"
          >
            <span>💳</span>
            <span>₹14,500</span>
          </Link>

          <Link
            href="/admin"
            className="hidden xl:block text-white/60 hover:text-white transition-colors text-[11px] border-l border-white/20 pl-3"
          >
            Staff Admin Console →
          </Link>
        </div>
      </header>

      {/* Marketplace Tab Navigation */}
      <nav className="bg-white border-b border-[#E4DED3] px-6 sticky top-[57px] z-40 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href === '/app/leads' && pathname === '/app');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${isActive
                    ? 'bg-[#1F4E5A] text-white shadow-sm'
                    : 'text-[#6B7280] hover:text-[#1F4E5A] hover:bg-[#FAF7F2]'
                  }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isActive
                        ? 'bg-white/20 text-white'
                        : item.badge.includes('Free')
                          ? 'bg-[#B8924A] text-white'
                          : 'bg-[#1F4E5A]/10 text-[#1F4E5A]'
                      }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Main Content View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">{children}</main>
    </div>
  );
}
