'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { INITIAL_LEADS, MarketplaceLead } from '../marketplace-mock-data';

export default function LeadsFeedPage() {
  const [leads, setLeads] = useState<MarketplaceLead[]>(INITIAL_LEADS);
  const [selectedLead, setSelectedLead] = useState<MarketplaceLead | null>(null);
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hasFreeLeadGrant, setHasFreeLeadGrant] = useState<boolean>(true);

  // Purchase Modal State
  const [purchaseMode, setPurchaseMode] = useState<'EXCLUSIVE' | 'SHARED'>('EXCLUSIVE');
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [purchaseStep, setPurchaseStep] = useState<string>('');
  const [purchasedLead, setPurchasedLead] = useState<MarketplaceLead | null>(null);

  // 30-minute call clock state for revealed lead
  const [secondsLeft, setSecondsLeft] = useState<number>(30 * 60);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (purchasedLead && secondsLeft > 0) {
      timer = setInterval(() => {
        setSecondsLeft((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [purchasedLead, secondsLeft]);

  // Format call timer mm:ss
  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Filter leads
  const filteredLeads = leads.filter((lead) => {
    if (cityFilter !== 'ALL' && lead.city !== cityFilter) return false;
    if (tierFilter !== 'ALL' && lead.tierCode !== tierFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        lead.locality.toLowerCase().includes(q) ||
        lead.propertyType.toLowerCase().includes(q) ||
        lead.budgetBand.toLowerCase().includes(q) ||
        lead.leadRef.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Execute Purchase Saga Simulation
  const handlePurchaseLead = (lead: MarketplaceLead) => {
    setIsPurchasing(true);
    setPurchaseStep('1. Acquiring atomic database lock on listing...');

    setTimeout(() => {
      setPurchaseStep('2. Placing wallet hold & verifying studio L2 eligibility...');
    }, 600);

    setTimeout(() => {
      setPurchaseStep('3. Requesting contact reveal from LMS (/leads/reveal)...');
    }, 1300);

    setTimeout(() => {
      setPurchaseStep('4. Purchase captured! Contact revealed. Starting 30-min call SLA clock.');

      // Mark lead as purchased and attach revealed contact details
      const revealed = {
        ...lead,
        revealedContact: {
          name: lead.city === 'Noida' ? 'Gaurav & Shweta Sharma' : 'Sunil & Ritu Singhania',
          phone: '+91 98118 77621',
          whatsapp: '+91 98118 77621',
          email: 'gaurav.sharma@noida-residences.in',
          fullAddress: `${lead.locality}, Tower 4, Flat 1802, ${lead.city}, Uttar Pradesh`,
          purchasedAt: 'Just now',
          callClockMinutesLeft: 30,
          callClockSecondsLeft: 0,
        },
      };

      setPurchasedLead(revealed);
      setSelectedLead(revealed);
      setSecondsLeft(30 * 60);
      setIsPurchasing(false);
      setHasFreeLeadGrant(false);

      // Update in state
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, buyersCount: l.buyersCount + 1 } : l))
      );
    }, 2200);
  };

  return (
    <div className="space-y-6">
      {/* 1. Free Lead Welcome Ribbon */}
      {hasFreeLeadGrant && (
        <div className="bg-gradient-to-r from-[#B8924A]/20 via-[#B8924A]/10 to-transparent border border-[#B8924A]/40 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🎁</span>
            <div>
              <p className="font-semibold text-sm text-[#1F4E5A]">
                Welcome Grant Active: Your First Premium Lead is 100% Free
              </p>
              <p className="text-xs text-[#6B7280]">
                Verified Studio Benefit: Pick any Premium or Standard opportunity below. No wallet deduction.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#B8924A] bg-white px-3 py-1 rounded-full border border-[#B8924A]/30">
            1 Free Lead Remaining
          </span>
        </div>
      )}

      {/* 2. Priority Window Alert Banner (For Elite Leads) */}
      <div className="bg-[#1F4E5A] text-white p-3.5 rounded-xl flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-[#B8924A] animate-ping"></span>
          <span className="font-semibold text-[#B8924A]">PRIORITY ACCESS:</span>
          <span className="text-white/90">
            Exclusive Elite Penthouse in Noida Sector 128 (Jaypee Greens) is in the 15-minute priority window for L2/Trusted Studios.
          </span>
        </div>
        <span className="text-xs font-mono font-bold text-[#B8924A] bg-black/30 px-2.5 py-1 rounded">
          ⏱ 14m 20s Window Left
        </span>
      </div>

      {/* 3. Filters & Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search locality, BHK, scope..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3.5 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none focus:border-[#1F4E5A] w-64"
          />

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none"
          >
            <option value="ALL">All Noida & NCR Sectors</option>
            <option value="Noida">Noida (Sector 128, 150, 44, 104, 78)</option>
            <option value="Greater Noida">Greater Noida (Expressway)</option>
            <option value="Delhi NCR">Delhi NCR</option>
          </select>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none"
          >
            <option value="ALL">All Tiers (Elite, Premium, Standard)</option>
            <option value="ELITE">Elite Tiers Only</option>
            <option value="PREMIUM">Premium Tiers Only</option>
            <option value="STANDARD">Standard Tiers Only</option>
          </select>
        </div>

        <div className="flex items-center gap-2 text-[#6B7280]">
          <span>Matching your Studio Profile: <strong>Bespoke Residential & Turnkey</strong></span>
        </div>
      </div>

      {/* 4. Opportunity Feed Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredLeads.map((lead) => (
          <div
            key={lead.id}
            className="bg-white rounded-2xl border border-[#E4DED3] hover:border-[#B8924A]/60 shadow-xs hover:shadow-md transition-all p-6 flex flex-col justify-between space-y-5 group"
          >
            {/* Header: Tier & Match Score */}
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold tracking-wide uppercase ${
                      lead.tierCode === 'ELITE'
                        ? 'bg-[#B8924A] text-white'
                        : lead.tierCode === 'PREMIUM'
                        ? 'bg-[#1F4E5A] text-white'
                        : 'bg-slate-700 text-white'
                    }`}
                  >
                    {lead.tierCode} TIER
                  </span>
                  <span className="text-[11px] font-mono text-[#6B7280]">Ref: {lead.leadRef}</span>
                  <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {lead.matchScore}% Studio Match
                  </span>
                </div>
                <h3 className="text-xl font-serif font-medium text-[#1F4E5A] mt-2">
                  {lead.bhk} • {lead.propertyType}
                </h3>
                <p className="text-xs font-semibold text-[#1B1B1F]">
                  📍 {lead.locality}, {lead.city}
                </p>
              </div>

              {/* LMS Qualification Score Ring */}
              <div className="text-center bg-[#FAF7F2] p-2 rounded-xl border border-[#E4DED3]">
                <span className="text-xs text-[#6B7280] block text-[10px] uppercase font-bold">LMS Score</span>
                <span className="text-2xl font-serif font-bold text-[#1F4E5A]">{lead.score}</span>
                <span className="text-[10px] text-emerald-600 font-medium block">Qualified</span>
              </div>
            </div>

            {/* Scope Tags */}
            <div className="flex flex-wrap gap-1.5">
              {lead.scope.map((tag) => (
                <span key={tag} className="px-2.5 py-1 bg-[#FAF7F2] border border-[#E4DED3] text-[#1F4E5A] text-[11px] font-medium rounded-md">
                  {tag}
                </span>
              ))}
            </div>

            {/* Client Profile Card */}
            {lead.clientProfile && (
              <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#E4DED3] text-xs space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#1F4E5A] text-[#B8924A] font-serif font-bold text-sm flex items-center justify-center border border-[#B8924A]/40 shadow-xs shrink-0">
                      {lead.clientProfile.avatarInitials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#1F4E5A] text-sm">
                          {lead.clientProfile.nameMasked}
                        </span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded font-semibold flex items-center gap-1">
                          ✓ Verified Client
                        </span>
                      </div>
                      <span className="text-[11px] text-[#6B7280] font-medium block">
                        {lead.clientProfile.profession}
                      </span>
                    </div>
                  </div>

                  {lead.clientProfile.floorPlanAttached && (
                    <span className="text-[10px] bg-[#B8924A]/15 text-[#B8924A] border border-[#B8924A]/30 px-2 py-0.5 rounded-full font-bold whitespace-nowrap hidden sm:inline-flex items-center gap-1">
                      📐 Floor Plan Ready
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E4DED3]/80 text-[11px]">
                  <div>
                    <span className="text-[#6B7280] block text-[10px] uppercase font-bold tracking-wider">Household</span>
                    <span className="text-[#1B1B1F] font-medium">{lead.clientProfile.familyComposition}</span>
                  </div>
                  <div>
                    <span className="text-[#6B7280] block text-[10px] uppercase font-bold tracking-wider">Experience Level</span>
                    <span className="text-[#1B1B1F] font-medium">{lead.clientProfile.renovationExperience}</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#4B5563] bg-white p-2.5 rounded-lg border border-[#E4DED3]/70 italic leading-snug">
                  &ldquo;{lead.clientProfile.notesFromHomeowner || lead.clientProfile.stylePreference}&rdquo;
                </div>
              </div>
            )}

            {/* Key Commercial & Timeline Details */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#FAF7F2] rounded-xl text-xs border border-[#E4DED3]">
              <div>
                <span className="text-[#6B7280] block text-[10px] uppercase tracking-wider">Client Budget</span>
                <strong className="text-[#1F4E5A] text-sm font-serif">{lead.budgetBand}</strong>
              </div>
              <div>
                <span className="text-[#6B7280] block text-[10px] uppercase tracking-wider">Execution Timeline</span>
                <strong className="text-[#1B1B1F]">{lead.startTimeline}</strong>
              </div>
              <div>
                <span className="text-[#6B7280] block text-[10px] uppercase tracking-wider">Property Readiness</span>
                <span className="text-[#1B1B1F]">{lead.propertyStatus}</span>
              </div>
              <div>
                <span className="text-[#6B7280] block text-[10px] uppercase tracking-wider">Stakeholder Presence</span>
                <span className="text-[#1B1B1F]">{lead.decisionMakerType}</span>
              </div>
            </div>

            {/* Trust Signals */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#6B7280]">
              <span className="flex items-center gap-1 text-emerald-700 font-medium">
                ✓ Phone OTP Verified
              </span>
              <span className="flex items-center gap-1 text-emerald-700 font-medium">
                ✓ Agreed to Studio Call
              </span>
              <span className="text-[#6B7280]">
                • Window: {lead.preferredMeetingWindow}
              </span>
            </div>

            {/* Footer: Price, Buyers & Purchase Action */}
            <div className="pt-4 border-t border-[#E4DED3] flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#6B7280]">Price:</span>
                  {hasFreeLeadGrant ? (
                    <div className="flex items-center gap-1">
                      <span className="line-through text-xs text-gray-400">₹{lead.basePrice.toLocaleString()}</span>
                      <span className="text-base font-bold font-serif text-emerald-700">FREE</span>
                      <span className="text-[10px] bg-[#B8924A] text-white px-1.5 rounded font-bold">1st Lead</span>
                    </div>
                  ) : (
                    <span className="text-base font-bold font-serif text-[#1F4E5A]">
                      ₹{lead.basePrice.toLocaleString()}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-[#6B7280] block">
                  {lead.isExclusive
                    ? '🔒 Exclusive Lead (1 Studio Only)'
                    : `👥 Shared Lead (${lead.buyersCount}/${lead.maxStudios} Studios bought)`}
                </span>
              </div>

              <button
                onClick={() => {
                  setSelectedLead(lead);
                  setPurchasedLead(lead.revealedContact ? lead : null);
                }}
                className="px-5 py-2.5 bg-[#1F4E5A] hover:bg-[#1F4E5A]/90 text-white rounded-xl text-xs font-bold shadow-sm transition-all group-hover:bg-[#B8924A]"
              >
                Review Opportunity →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* 5. SLIDE-OVER DETAIL & PURCHASE SAGA DRAWER */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-[#E4DED3]">
            {/* Drawer Header */}
            <div className="p-6 bg-[#1F4E5A] text-white flex items-center justify-between border-b border-[#B8924A]/30">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] bg-[#B8924A] text-white font-bold uppercase">
                    {selectedLead.tierCode}
                  </span>
                  <span className="text-xs text-white/70 font-mono">Ref: {selectedLead.leadRef}</span>
                </div>
                <h2 className="text-2xl font-serif font-light text-white mt-1">
                  {selectedLead.bhk} • {selectedLead.propertyType}
                </h2>
                <span className="text-xs text-white/80">📍 {selectedLead.locality}, {selectedLead.city}</span>
              </div>
              <button
                onClick={() => {
                  setSelectedLead(null);
                  setPurchasedLead(null);
                }}
                className="text-white/70 hover:text-white text-3xl font-light leading-none p-1"
              >
                ✕
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto text-xs">
              {/* REVEALED CONTACT STATE (AFTER PURCHASE) */}
              {purchasedLead?.revealedContact ? (
                <div className="space-y-6 animate-in slide-in-from-bottom duration-300">
                  {/* 30-Minute Call Clock Warning Banner */}
                  <div
                    className={`p-4 rounded-xl border flex items-center justify-between shadow-xs ${
                      secondsLeft <= 600
                        ? 'bg-rose-50 border-rose-300 text-rose-800'
                        : 'bg-amber-50 border-amber-300 text-amber-800'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-sm block">
                        ⏱ Call Clock SLA: {formatTimer(secondsLeft)} Remaining
                      </span>
                      <span className="text-[11px]">
                        Call homeowner within 30 minutes to protect your Studio Quality Score (25% weight).
                      </span>
                    </div>
                    <span className="text-2xl font-mono font-black">{formatTimer(secondsLeft)}</span>
                  </div>

                  {/* Revealed Contact Information */}
                  <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#B8924A]/50 space-y-4">
                    <div className="flex items-center justify-between border-b border-[#E4DED3] pb-3">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#B8924A]">Revealed Contact</span>
                        <h4 className="text-xl font-serif text-[#1F4E5A] font-semibold">
                          {purchasedLead.revealedContact.name}
                        </h4>
                      </div>
                      <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px]">
                        ✓ Verified by LMS
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-[#E4DED3]/60">
                        <span className="text-[#6B7280]">Phone Number:</span>
                        <span className="font-mono font-bold text-sm text-[#1F4E5A]">
                          {purchasedLead.revealedContact.phone}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#E4DED3]/60">
                        <span className="text-[#6B7280]">Email Address:</span>
                        <span className="font-medium text-[#1B1B1F]">
                          {purchasedLead.revealedContact.email}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#E4DED3]/60">
                        <span className="text-[#6B7280]">Site Address:</span>
                        <span className="font-medium text-right text-[#1B1B1F]">
                          {purchasedLead.revealedContact.fullAddress}
                        </span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-[#6B7280]">Preferred Call Slot:</span>
                        <span className="font-bold text-[#1F4E5A]">{selectedLead.preferredMeetingWindow}</span>
                      </div>
                    </div>

                    {/* Direct Contact CTAs */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <a
                        href={`tel:${purchasedLead.revealedContact.phone}`}
                        className="py-3 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm text-center"
                      >
                        <span>📞</span>
                        <span>Call Homeowner</span>
                      </a>
                      <a
                        href={`https://wa.me/${purchasedLead.revealedContact.whatsapp.replace(/\D/g, '')}?text=Hello%20${encodeURIComponent(
                          purchasedLead.revealedContact.name
                        )},%20this%20is%20Atelier%20Luxe%20Architecture%20from%20PIQQE.%20We%20received%20your%20request%20for%20your%20home%20interiors.`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm text-center"
                      >
                        <span>💬</span>
                        <span>WhatsApp Intro</span>
                      </a>
                    </div>
                  </div>

                  {/* Immediate Next Step CTA */}
                  <div className="p-4 bg-white rounded-xl border border-[#E4DED3] text-center space-y-2">
                    <p className="text-xs text-[#6B7280]">Called the client? Book the meeting to track confirmation.</p>
                    <Link
                      href="/app/my-leads"
                      className="inline-block px-5 py-2.5 bg-[#1F4E5A] text-white rounded-xl font-bold text-xs shadow-sm hover:bg-[#1F4E5A]/90"
                    >
                      Go to My Pipeline to Schedule Meeting →
                    </Link>
                  </div>
                </div>
              ) : (
                /* UNPURCHASED OPPORTUNITY DETAIL VIEW */
                <>
                  {/* Verified Client Profile Dossier */}
                  {selectedLead.clientProfile && (
                    <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#B8924A]/40 space-y-3">
                      <div className="flex items-center justify-between border-b border-[#E4DED3] pb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#1F4E5A] text-[#B8924A] font-serif font-bold text-sm flex items-center justify-center border border-[#B8924A]/40 shadow-xs">
                            {selectedLead.clientProfile.avatarInitials}
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">Verified Client Dossier</span>
                            <h4 className="text-base font-serif font-bold text-[#1F4E5A]">
                              {selectedLead.clientProfile.nameMasked}
                            </h4>
                          </div>
                        </div>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-bold">
                          ✓ {selectedLead.clientProfile.verificationBadge}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-[#6B7280] block text-[10px] uppercase font-bold">Profession &amp; Background:</span>
                          <span className="font-semibold text-[#1B1B1F]">{selectedLead.clientProfile.profession}</span>
                        </div>
                        <div>
                          <span className="text-[#6B7280] block text-[10px] uppercase font-bold">Household Structure:</span>
                          <span className="font-semibold text-[#1B1B1F]">{selectedLead.clientProfile.familyComposition}</span>
                        </div>
                        <div>
                          <span className="text-[#6B7280] block text-[10px] uppercase font-bold">Moving &amp; Handover Intent:</span>
                          <span className="text-[#1B1B1F]">{selectedLead.clientProfile.housingIntent}</span>
                        </div>
                        <div>
                          <span className="text-[#6B7280] block text-[10px] uppercase font-bold">Renovation Track Record:</span>
                          <span className="text-[#1B1B1F]">{selectedLead.clientProfile.renovationExperience}</span>
                        </div>
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-[#E4DED3] space-y-1">
                        <span className="text-[10px] font-bold uppercase text-[#1F4E5A] tracking-wider block">Homeowner Notes to Studio:</span>
                        <p className="text-xs text-[#4B5563] italic">
                          &ldquo;{selectedLead.clientProfile.notesFromHomeowner || selectedLead.clientProfile.stylePreference}&rdquo;
                        </p>
                      </div>
                    </div>
                  )}

                  {/* LMS Scoring Breakdown Gauge */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F4E5A] mb-3">
                      LMS Lead Qualification Breakdown (Score: {selectedLead.score}/100)
                    </h4>
                    <div className="space-y-2.5 bg-[#FAF7F2] p-4 rounded-xl border border-[#E4DED3]">
                      {[
                        { label: 'Budget Authenticity & Willingness', val: selectedLead.scoreBreakdown.budget },
                        { label: 'Timeline Immediacy', val: selectedLead.scoreBreakdown.timeline },
                        { label: 'Property Handover Status', val: selectedLead.scoreBreakdown.property },
                        { label: 'Decision Maker Availability', val: selectedLead.scoreBreakdown.decisionMaker },
                        { label: 'Scope Clarity & Value', val: selectedLead.scoreBreakdown.scope },
                        { label: 'Meeting Readiness via WhatsApp', val: selectedLead.scoreBreakdown.meeting },
                      ].map((bar) => (
                        <div key={bar.label}>
                          <div className="flex justify-between text-[11px] mb-1">
                            <span className="text-[#6B7280]">{bar.label}</span>
                            <span className="font-semibold text-[#1F4E5A]">{bar.val}%</span>
                          </div>
                          <div className="w-full bg-white h-2 rounded-full overflow-hidden border border-[#E4DED3]">
                            <div
                              className="bg-gradient-to-r from-[#1F4E5A] to-[#B8924A] h-full"
                              style={{ width: `${bar.val}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Full Scope Items */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F4E5A] mb-2">
                      Homeowner Scope Requirements
                    </h4>
                    <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#E4DED3] space-y-1.5">
                      {selectedLead.scope.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <span className="text-emerald-700 font-bold">✓</span>
                          <span className="text-[#1B1B1F]">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Exclusive vs Shared Option Toggle */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F4E5A] mb-2">
                      Purchase Mode Option
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPurchaseMode('EXCLUSIVE')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          purchaseMode === 'EXCLUSIVE'
                            ? 'border-[#B8924A] bg-[#B8924A]/10 shadow-xs'
                            : 'border-[#E4DED3] bg-white'
                        }`}
                      >
                        <span className="font-bold text-[#1F4E5A] block">Exclusive Purchase</span>
                        <span className="text-[11px] text-[#6B7280]">
                          Revealed only to your studio. 100% exclusivity.
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPurchaseMode('SHARED')}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          purchaseMode === 'SHARED'
                            ? 'border-[#B8924A] bg-[#B8924A]/10 shadow-xs'
                            : 'border-[#E4DED3] bg-white'
                        }`}
                      >
                        <span className="font-bold text-[#1F4E5A] block">Shared Opportunity</span>
                        <span className="text-[11px] text-[#6B7280]">
                          Max 3 studios. ~45% discount on base credit.
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Wallet & GST Breakdown Box */}
                  <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#E4DED3] space-y-2">
                    <span className="font-bold text-[#1F4E5A] block">Financial Summary</span>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">Base Price:</span>
                      <span>₹{(purchaseMode === 'EXCLUSIVE' ? selectedLead.basePrice : Math.round(selectedLead.basePrice * 0.55)).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6B7280]">GST (18% Input Tax Credit):</span>
                      <span>₹{(purchaseMode === 'EXCLUSIVE' ? Math.round(selectedLead.basePrice * 0.18) : Math.round(selectedLead.basePrice * 0.55 * 0.18)).toLocaleString()}</span>
                    </div>
                    {hasFreeLeadGrant && (
                      <div className="flex justify-between text-emerald-700 font-bold">
                        <span>Welcome Studio Free Lead Grant:</span>
                        <span>- 100% OFF</span>
                      </div>
                    )}
                    <div className="pt-2 border-t border-[#E4DED3] flex justify-between font-bold text-sm text-[#1F4E5A]">
                      <span>Total Deduction from Wallet:</span>
                      <span>{hasFreeLeadGrant ? '0 Credits (1 Free Lead)' : `₹${selectedLead.basePrice.toLocaleString()}`}</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Drawer Footer CTA */}
            {!purchasedLead?.revealedContact && (
              <div className="p-6 bg-white border-t border-[#E4DED3]">
                {isPurchasing ? (
                  <div className="p-3 bg-[#1F4E5A]/10 text-[#1F4E5A] rounded-xl text-center space-y-1">
                    <div className="animate-spin w-5 h-5 border-2 border-[#1F4E5A] border-t-transparent rounded-full mx-auto mb-1"></div>
                    <p className="font-bold text-xs">{purchaseStep}</p>
                    <span className="text-[10px] text-[#6B7280]">Executing atomic purchase saga & LMS reveal</span>
                  </div>
                ) : (
                  <button
                    onClick={() => handlePurchaseLead(selectedLead)}
                    className="w-full py-3.5 bg-[#1F4E5A] hover:bg-[#163c46] text-white font-bold rounded-xl shadow-md transition-all text-sm flex items-center justify-center gap-2"
                  >
                    <span>⚡</span>
                    <span>
                      {hasFreeLeadGrant
                        ? 'Claim This Lead Free (Use Welcome Grant)'
                        : `Purchase & Reveal Contact • ₹${selectedLead.basePrice.toLocaleString()}`}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
