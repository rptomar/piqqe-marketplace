'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Users, 
  Briefcase, 
  Search, 
  MapPin, 
  Clock, 
  Star, 
  CheckCircle2, 
  ShieldCheck, 
  Layers, 
  Hammer, 
  Palette, 
  Factory, 
  Compass, 
  ClipboardCheck, 
  DollarSign, 
  ArrowRight, 
  Send, 
  Sparkles,
  ExternalLink,
  Filter
} from 'lucide-react';
import { StakeholderRole } from '@piqqe/validation';
import { 
  VERIFIED_TALENT_PROFILES, 
  INITIAL_POSTED_JOBS, 
  TalentProfile, 
  JobPost 
} from '../jobs-mock-data';

export default function HirePersonPage() {
  // Main Mode: 'HIRE_TALENT' (Client/Studio hiring people) vs 'PICK_JOBS' (Freelancers/Contractors picking open project jobs)
  const [viewMode, setViewMode] = useState<'HIRE_TALENT' | 'PICK_JOBS'>('HIRE_TALENT');

  // Filter States
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('ALL');

  // Modal States
  const [selectedTalentForOffer, setSelectedTalentForOffer] = useState<TalentProfile | null>(null);
  const [selectedJobToApply, setSelectedJobToApply] = useState<JobPost | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Direct Offer Form State
  const [offerProjectName, setOfferProjectName] = useState('');
  const [offerAmount, setOfferAmount] = useState('35000');
  const [offerDeliveryDays, setOfferDeliveryDays] = useState('7');
  const [offerMessage, setOfferMessage] = useState('');

  // Bid / Proposal Form State (Verified Project Bids)
  const [bidAmount, setBidAmount] = useState('38000');
  const [bidDays, setBidDays] = useState('5');
  const [bidCoverLetter, setBidCoverLetter] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Filtered Talent List
  const filteredTalent = VERIFIED_TALENT_PROFILES.filter((t) => {
    const matchesRole = roleFilter === 'ALL' || t.role === roleFilter;
    const matchesQuery = 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.roleTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.skills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLoc = locationFilter === 'ALL' || t.location.toLowerCase().includes(locationFilter.toLowerCase());
    return matchesRole && matchesQuery && matchesLoc;
  });

  // Filtered Jobs List (for Pick Jobs mode)
  const openJobs = INITIAL_POSTED_JOBS.filter((j) => {
    const matchesRole = roleFilter === 'ALL' || j.roleNeeded === roleFilter;
    const matchesQuery = 
      j.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      j.requiredSkills.some((s) => s.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesRole && matchesQuery && j.status === 'OPEN';
  });

  const handleSendDirectOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTalentForOffer) return;
    showToast(`Direct contract offer sent to ${selectedTalentForOffer.name}! ₹${Number(offerAmount).toLocaleString()} held in Milestone Escrow.`);
    setSelectedTalentForOffer(null);
    setOfferProjectName('');
    setOfferMessage('');
  };

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobToApply) return;
    showToast(`Proposal of ₹${Number(bidAmount).toLocaleString()} submitted to ${selectedJobToApply.postedBy.studioName}! Track in My Proposals.`);
    setSelectedJobToApply(null);
    setBidCoverLetter('');
  };

  const getRoleIcon = (role: StakeholderRole) => {
    switch (role) {
      case 'VISUALISER_3D': return Layers;
      case 'CONTRACTOR': return Hammer;
      case 'FREELANCER': return Palette;
      case 'MANUFACTURER': return Factory;
      case 'SITE_SUPERVISOR': return ClipboardCheck;
      case 'ARCHITECT': return Compass;
      default: return Users;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1F4E5A] text-white px-5 py-3.5 rounded-xl shadow-xl border border-[#B8924A] flex items-center gap-2.5 animate-in slide-in-from-bottom duration-300 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 text-[#B8924A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner & Mode Switcher */}
      <div className="bg-gradient-to-r from-[#1F4E5A] via-[#163841] to-[#1F4E5A] text-white p-6 rounded-2xl border border-[#B8924A]/40 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#B8924A] text-white tracking-widest uppercase">
              INTERIOR TALENT &amp; GIG MARKETPLACE
            </span>
            <span className="text-xs text-white/80">• Verified Architecture &amp; Execution Network</span>
          </div>
          <h2 className="text-2xl font-serif font-light text-white">
            {viewMode === 'HIRE_TALENT' ? 'Find & Hire Verified Industry Talent' : 'Browse Open Jobs & Pick a Gig'}
          </h2>
          <p className="text-xs text-white/80 leading-relaxed">
            {viewMode === 'HIRE_TALENT'
              ? 'Browse certified 3D CGI artists, turnkey execution contractors, freelance interior designers, modular factories, and chartered architects across Noida Expressway and Delhi NCR.'
              : 'Looking for paid project work? Submit bids and proposals on active penthouse, villa, and apartment design gigs posted by verified studios.'}
          </p>
        </div>

        {/* Dual Mode Switcher Tabs */}
        <div className="bg-white/10 p-1.5 rounded-xl border border-white/20 flex items-center gap-1 shrink-0 backdrop-blur-xs">
          <button
            onClick={() => {
              setViewMode('HIRE_TALENT');
              setRoleFilter('ALL');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              viewMode === 'HIRE_TALENT'
                ? 'bg-white text-[#1F4E5A] shadow-md'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Hire Talent (Client / Studio)</span>
          </button>
          <button
            onClick={() => {
              setViewMode('PICK_JOBS');
              setRoleFilter('ALL');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              viewMode === 'PICK_JOBS'
                ? 'bg-[#B8924A] text-white shadow-md'
                : 'text-white/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Pick a Job</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder={viewMode === 'HIRE_TALENT' ? 'Search by name, skill, software...' : 'Search jobs by title, scope...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3.5 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none focus:border-[#1F4E5A] w-full text-xs"
            />
          </div>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none font-semibold text-[#1F4E5A]"
          >
            <option value="ALL">All Disciplines / Trades</option>
            <option value="VISUALISER_3D">3D Visualisers &amp; CGI</option>
            <option value="CONTRACTOR">Turnkey Contractors</option>
            <option value="FREELANCER">Freelance Interior Designers</option>
            <option value="MANUFACTURER">Modular &amp; Furniture Factories</option>
            <option value="ARCHITECT">Chartered Architects (COA)</option>
            <option value="SITE_SUPERVISOR">Site Supervisors / QA</option>
          </select>

          {/* Location Filter */}
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none"
          >
            <option value="ALL">All Noida &amp; NCR Locations</option>
            <option value="Sector 128">Sector 128 (Jaypee Greens)</option>
            <option value="Sector 150">Sector 150 Expressway</option>
            <option value="Sector 62">Sector 62 / 63 Electronic City</option>
            <option value="Sector 76">Sector 76 / 78 Central Noida</option>
            <option value="Sector 80">Sector 80 Industrial Phase II</option>
            <option value="Sector 16A">Sector 16A Film City</option>
          </select>
        </div>

        <div className="text-[11px] font-semibold text-[#6B7280]">
          Showing {viewMode === 'HIRE_TALENT' ? `${filteredTalent.length} Verified Professionals` : `${openJobs.length} Open Project Gigs`}
        </div>
      </div>

      {/* ========================================================= */}
      {/* VIEW MODE 1: HIRE TALENT DIRECTORY                       */}
      {/* ========================================================= */}
      {viewMode === 'HIRE_TALENT' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTalent.map((talent) => {
            const Icon = getRoleIcon(talent.role);
            return (
              <div
                key={talent.id}
                className="bg-white rounded-2xl border border-[#E4DED3] hover:border-[#B8924A]/60 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4 group"
              >
                <div>
                  {/* Header: Avatar, Name & Verified Badges */}
                  <div className="flex items-start gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={talent.avatar}
                      alt={talent.name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-[#B8924A]/40 shadow-xs shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-serif font-bold text-base text-[#1F4E5A] truncate">
                          {talent.name}
                        </h3>
                        <span title="DigiLocker Verified">
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#6B7280] block truncate">
                        {talent.roleTitle}
                      </span>
                      <div className="flex items-center gap-2 mt-1 text-[11px]">
                        <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{talent.rating}</span>
                        </span>
                        <span className="text-[#6B7280]">({talent.reviewsCount} reviews)</span>
                        <span>&bull;</span>
                        <span className="text-emerald-700 font-semibold">{talent.completedJobs} Jobs</span>
                      </div>
                    </div>
                  </div>

                  {/* Location & Response Time */}
                  <div className="flex items-center justify-between text-[11px] text-[#6B7280] mt-3 pt-2.5 border-t border-[#E4DED3]">
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 text-[#B8924A] shrink-0" />
                      <span className="truncate">{talent.location}</span>
                    </span>
                    <span className="text-emerald-700 font-medium whitespace-nowrap">
                      Responds {talent.responseTime}
                    </span>
                  </div>

                  <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-2 mt-2.5">
                    {talent.bio}
                  </p>

                  {/* Verified Badges Pills */}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {talent.verifiedBadges.map((badge) => (
                      <span
                        key={badge}
                        className="text-[10px] bg-[#FAF7F2] text-[#1F4E5A] px-2 py-0.5 rounded border border-[#E4DED3] font-semibold"
                      >
                        ✓ {badge}
                      </span>
                    ))}
                  </div>

                  {/* Sample Portfolio Preview */}
                  {talent.sampleProjects.length > 0 && (
                    <div className="mt-3.5">
                      <div className="relative rounded-xl overflow-hidden aspect-video border border-[#E4DED3] group-hover:shadow-xs transition-shadow">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={talent.sampleProjects[0].image}
                          alt={talent.sampleProjects[0].title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-2">
                          <span className="text-[10px] text-white font-medium truncate drop-shadow">
                            {talent.sampleProjects[0].title}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom Commercial Rate & Action */}
                <div className="pt-3 border-t border-[#E4DED3] flex items-center justify-between">
                  <div>
                    <span className="text-sm font-serif font-bold text-[#1F4E5A] block">
                      {talent.rateLabel}
                    </span>
                    <span className="text-[10px] text-[#6B7280] block">{talent.rateSubtext}</span>
                  </div>

                  <button
                    onClick={() => setSelectedTalentForOffer(talent)}
                    className="px-4 py-2 bg-[#1F4E5A] hover:bg-[#163841] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                  >
                    <span>Hire / Offer</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B8924A]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW MODE 2: OPEN PROJECT JOBS BOARD (PICK A JOB)         */}
      {/* ========================================================= */}
      {viewMode === 'PICK_JOBS' && (
        <div className="space-y-4">
          <div className="bg-[#B8924A]/10 border border-[#B8924A]/30 p-3.5 rounded-xl flex items-center justify-between text-xs text-[#1F4E5A]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B8924A]" />
              <span className="font-semibold">
                Looking for project contracts? Submit proposals on active gigs below. Funds are locked in escrow upon hire.
              </span>
            </div>
            <span className="text-[11px] font-bold text-[#B8924A] bg-white px-3 py-1 rounded-full border border-[#B8924A]/30">
              Zero Platform Commission for L2 Talent
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {openJobs.map((job) => {
              const Icon = getRoleIcon(job.roleNeeded);
              return (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl border border-[#E4DED3] hover:border-[#B8924A]/60 shadow-xs p-6 flex flex-col justify-between space-y-4 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-[#1F4E5A]/10 text-[#1F4E5A]">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="text-[11px] font-bold text-[#1F4E5A] bg-[#FAF7F2] px-2.5 py-0.5 rounded-full border border-[#E4DED3]">
                          {job.roleLabel}
                        </span>
                        <span className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-semibold border border-emerald-200">
                          Verified Payment
                        </span>
                      </div>
                      <span className="text-[11px] text-[#6B7280] font-mono">{job.postedAt}</span>
                    </div>

                    <h3 className="text-lg font-serif font-bold text-[#1F4E5A] leading-snug">
                      {job.title}
                    </h3>

                    <div className="flex items-center gap-3 text-xs text-[#6B7280] mt-1.5 mb-3">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#B8924A]" />
                        <span>{job.location}</span>
                      </span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#6B7280]" />
                        <span>{job.timeline}</span>
                      </span>
                      <span>&bull;</span>
                      <span>Posted by: <strong>{job.postedBy.studioName}</strong></span>
                    </div>

                    <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-3 mb-4">
                      {job.scopeDescription}
                    </p>

                    <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E4DED3] text-xs space-y-1 mb-4">
                      <span className="font-bold text-[#1F4E5A] block text-[10px] uppercase tracking-wider">
                        Key Deliverables Required:
                      </span>
                      <ul className="list-disc pl-4 text-[11px] text-[#6B7280] space-y-0.5">
                        {job.deliverables.slice(0, 2).map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {job.requiredSkills.map((sk) => (
                        <span key={sk} className="text-[10px] bg-white text-[#1F4E5A] px-2 py-0.5 rounded border border-[#E4DED3] font-medium">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E4DED3] flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-[#6B7280] block">Client Budget</span>
                      <span className="text-base font-serif font-bold text-[#1F4E5A]">
                        {job.budgetLabel}
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedJobToApply(job);
                        setBidAmount(String(job.budgetINR));
                      }}
                      className="px-5 py-2.5 bg-[#B8924A] hover:bg-[#a37e3b] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Proposal / Apply</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 1: SEND DIRECT CONTRACT OFFER TO TALENT             */}
      {/* ========================================================= */}
      {selectedTalentForOffer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-[#B8924A]/40 space-y-5 animate-in zoom-in-95 my-8">
            <div className="flex items-start justify-between border-b border-[#E4DED3] pb-4">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedTalentForOffer.avatar}
                  alt={selectedTalentForOffer.name}
                  className="w-12 h-12 rounded-full object-cover border border-[#B8924A]"
                />
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                    Direct Subcontract Offer
                  </span>
                  <h3 className="text-xl font-serif font-bold text-[#1F4E5A]">
                    Hire {selectedTalentForOffer.name}
                  </h3>
                  <span className="text-xs text-[#6B7280]">{selectedTalentForOffer.roleTitle}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTalentForOffer(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSendDirectOffer} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#1B1B1F] mb-1">Project Name &amp; Site *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kalpataru Vista 4.5 BHK Luxury Fitout"
                  value={offerProjectName}
                  onChange={(e) => setOfferProjectName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Total Contract Value (INR) *</label>
                  <input
                    type="number"
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Target Delivery (Days) *</label>
                  <input
                    type="number"
                    value={offerDeliveryDays}
                    onChange={(e) => setOfferDeliveryDays(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1B1B1F] mb-1">Scope of Work &amp; Specific Milestones *</label>
                <textarea
                  rows={3}
                  required
                  value={offerMessage}
                  onChange={(e) => setOfferMessage(e.target.value)}
                  placeholder="Detail your drawing checklist, site inspection schedule, or 3D camera angles needed..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] text-xs"
                />
              </div>

              <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#B8924A]/30 text-[11px] text-[#6B7280] space-y-1">
                <span className="font-bold text-[#1F4E5A] block">PIQQE Escrow Guarantee:</span>
                <p>
                  Your offer is binding once accepted by {selectedTalentForOffer.name}. Funds are released across agreed milestones upon your explicit digital sign-off.
                </p>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[#E4DED3]">
                <button
                  type="button"
                  onClick={() => setSelectedTalentForOffer(null)}
                  className="px-4 py-2 border border-[#E4DED3] rounded-xl font-bold text-xs text-[#6B7280] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1F4E5A] hover:bg-[#163841] text-white rounded-xl font-bold text-xs shadow-md"
                >
                  Send Direct Contract Offer →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: SUBMIT BID / PROPOSAL ON A JOB                   */}
      {/* ========================================================= */}
      {selectedJobToApply && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-[#B8924A]/40 space-y-5 animate-in zoom-in-95 my-8">
            <div className="flex items-start justify-between border-b border-[#E4DED3] pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Submit Project Bid / Proposal
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1F4E5A]">
                  {selectedJobToApply.title}
                </h3>
                <span className="text-xs text-[#6B7280]">
                  Client Budget: <strong>{selectedJobToApply.budgetLabel}</strong> &bull; {selectedJobToApply.location}
                </span>
              </div>
              <button
                onClick={() => setSelectedJobToApply(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitProposal} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Your Proposed Bid (INR) *</label>
                  <input
                    type="number"
                    required
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E4DED3] text-xs font-mono font-bold text-[#1F4E5A]"
                  />
                  <span className="text-[10px] text-[#6B7280] mt-0.5 block">Client Budget: ₹{selectedJobToApply.budgetINR.toLocaleString()}</span>
                </div>
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Delivery Timeframe (Days) *</label>
                  <input
                    type="number"
                    required
                    value={bidDays}
                    onChange={(e) => setBidDays(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E4DED3] text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1B1B1F] mb-1">Cover Note &amp; Execution Strategy *</label>
                <textarea
                  rows={4}
                  required
                  value={bidCoverLetter}
                  onChange={(e) => setBidCoverLetter(e.target.value)}
                  placeholder="Explain why you are the best fit for this project. Mention relevant past sites executed in Noida/NCR, your turnaround timeline, and asset readiness..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] text-xs"
                />
              </div>

              <div className="p-3 bg-[#FAF7F2] rounded-xl border border-stone text-[11px] text-[#6B7280] space-y-1">
                <span className="font-bold text-[#1F4E5A] block">Milestone Escrow Terms:</span>
                <p>
                  Upon client acceptance, 100% of the bid amount will be held in PIQQE Escrow. You receive instant payouts as milestones are signed off.
                </p>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[#E4DED3]">
                <button
                  type="button"
                  onClick={() => setSelectedJobToApply(null)}
                  className="px-4 py-2 border border-[#E4DED3] rounded-xl font-bold text-xs text-[#6B7280] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#B8924A] hover:bg-[#a37e3b] text-white rounded-xl font-bold text-xs shadow-md"
                >
                  Submit Proposal to Studio →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
