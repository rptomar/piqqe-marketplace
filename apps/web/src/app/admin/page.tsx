'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface QueueItem {
  id: string;
  applicantName: string;
  mobile: string;
  role: string;
  city: string;
  status: string;
  riskScore: number;
  riskTier: 'FAST_TRACK' | 'FULL_REVIEW' | 'SENIOR_REVIEW';
  flags: string[];
  submittedAt: string;
  slaRemainingHours: number;
  slaStatus: 'ON_TRACK' | 'WARNING' | 'ESCALATED';
  appealCount: number;
}

interface ApplicationDetail {
  application: {
    id: string;
    role: string;
    ownerType: string;
    status: string;
    riskScore: number;
    flags: string[];
    stepData: Record<string, any>;
    rejectionCode?: string;
    appealCount: number;
  };
  user: {
    id: string;
    mobile: string;
    email?: string;
    name?: string;
  } | null;
  checks: Array<{
    id: string;
    checkType: string;
    provider: string;
    result: string;
    details: Record<string, any>;
  }>;
  projects: Array<{
    id: string;
    title: string;
    type: string;
    city: string;
    scope: string;
    images: Array<{ url: string; isCover: boolean }>;
  }>;
  documents: Array<{
    id: string;
    type: string;
    fileKey: string;
    status: string;
  }>;
  auditLogs: Array<{
    id: string;
    actorType: string;
    action: string;
    createdAt: string;
  }>;
}

export default function AdminConsolePage() {
  const [activeTab, setActiveTab] = useState<'queue' | 'blacklist' | 'invites' | 'metrics'>('queue');
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [filterSla, setFilterSla] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Reviewer Split Modal
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [appDetail, setAppDetail] = useState<ApplicationDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [decisionAction, setDecisionAction] = useState<'APPROVE' | 'NEEDS_INFO' | 'REJECT'>('APPROVE');
  const [rejectionReason, setRejectionReason] = useState<string>('NAME_MISMATCH');
  const [reviewerNotes, setReviewerNotes] = useState<string>('');
  const [decisionMessage, setDecisionMessage] = useState<string | null>(null);

  // Blacklist tab state
  const [blacklist, setBlacklist] = useState<Array<{ id: string; type: string; value: string; reason: string }>>([
    { id: '1', type: 'PHONE', value: '9876543299', reason: 'Repeated impersonation attempts' },
    { id: '2', type: 'PAN', value: 'AAACB1234F', reason: 'Forged partnership registration deed' },
  ]);
  const [newBlType, setNewBlType] = useState<string>('PHONE');
  const [newBlValue, setNewBlValue] = useState<string>('');
  const [newBlReason, setNewBlReason] = useState<string>('');

  // Invites tab state
  const [invites, setInvites] = useState<Array<{ code: string; role: string; maxUses: number; usesCount: number; fastTrack: boolean }>>([
    { code: 'ELITE-STUDIO-2026', role: 'STUDIO', maxUses: 50, usesCount: 8, fastTrack: true },
    { code: 'VIP-DESIGNER-NOIDA', role: 'FREELANCER', maxUses: 100, usesCount: 34, fastTrack: false },
    { code: 'TOP-ARCHITECTS-IN', role: 'ARCHITECT', maxUses: 30, usesCount: 12, fastTrack: true },
  ]);
  const [newInvCode, setNewInvCode] = useState<string>('');
  const [newInvRole, setNewInvRole] = useState<string>('STUDIO');
  const [newInvMaxUses, setNewInvMaxUses] = useState<number>(25);

  // Initial seed demo queue
  useEffect(() => {
    // Seed realistic applications if queue is empty
    setQueue([
      {
        id: 'app_demo_01',
        applicantName: 'Elysian Interior Architecture',
        mobile: '9876543210',
        role: 'STUDIO',
        city: 'Noida',
        status: 'IN_REVIEW',
        riskScore: 15,
        riskTier: 'FAST_TRACK',
        flags: [],
        submittedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        slaRemainingHours: 21.0,
        slaStatus: 'ON_TRACK',
        appealCount: 0,
      },
      {
        id: 'app_demo_02',
        applicantName: 'Studio Vistara Crafts',
        mobile: '9820011223',
        role: 'STUDIO',
        city: 'Greater Noida',
        status: 'IN_REVIEW',
        riskScore: 42,
        riskTier: 'FULL_REVIEW',
        flags: ['PAN_NAME_SIMILARITY_BORDERLINE'],
        submittedAt: new Date(Date.now() - 21 * 3600 * 1000).toISOString(),
        slaRemainingHours: 3.0,
        slaStatus: 'ESCALATED',
        appealCount: 0,
      },
      {
        id: 'app_demo_03',
        applicantName: 'Rajesh Sharma Turnkey Execution',
        mobile: '9711223344',
        role: 'CONTRACTOR',
        city: 'Delhi NCR',
        status: 'RESUBMITTED',
        riskScore: 25,
        riskTier: 'FULL_REVIEW',
        flags: ['NO_GST_REGISTERED'],
        submittedAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
        slaRemainingHours: 10.0,
        slaStatus: 'WARNING',
        appealCount: 1,
      },
      {
        id: 'app_demo_04',
        applicantName: 'Kaveri Woodworks & Veneer',
        mobile: '9988776655',
        role: 'SUPPLIER',
        city: 'Chennai',
        status: 'SUBMITTED',
        riskScore: 10,
        riskTier: 'FAST_TRACK',
        flags: [],
        submittedAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
        slaRemainingHours: 23.0,
        slaStatus: 'ON_TRACK',
        appealCount: 0,
      },
    ]);
  }, []);

  const openReviewModal = (item: QueueItem) => {
    setSelectedAppId(item.id);
    setLoadingDetail(true);
    setDecisionMessage(null);

    // Simulate 360 view load
    setTimeout(() => {
      setAppDetail({
        application: {
          id: item.id,
          role: item.role,
          ownerType: 'ORGANISATION',
          status: item.status,
          riskScore: item.riskScore,
          flags: item.flags,
          stepData: {
            step3_details: {
              displayName: item.applicantName,
              tagline: 'Luxury turnkey residential interiors and architectural masterplans.',
              city: item.city,
              yearsOfExperience: 8,
              teamSize: 14,
              foundedYear: 2016,
              languages: ['English', 'Hindi'],
            },
            step5_identity: {
              panNumber: 'AAACD1234F',
              panHolderName: item.applicantName,
              gstinNumber: '27AAACD1234F1Z5',
            },
            step7_payout: {
              bankAccountNumber: '00981020003411',
              ifscCode: 'HDFC0000123',
              accountHolderName: item.applicantName,
            },
          },
          appealCount: item.appealCount,
        },
        user: {
          id: 'user_mock',
          mobile: item.mobile,
          name: 'Priya Deshmukh',
          email: 'priya@elysiandesign.in',
        },
        checks: [
          {
            id: 'c1',
            checkType: 'PAN_MATCH',
            provider: 'NSDL / ITD Gov',
            result: 'PASS',
            details: { nameMatchScore: 0.94, status: 'ACTIVE' },
          },
          {
            id: 'c2',
            checkType: 'GST_ACTIVE',
            provider: 'GSTN Portal API',
            result: 'PASS',
            details: { status: 'ACTIVE', state: 'Maharashtra', embeddedPanMatches: true },
          },
          {
            id: 'c3',
            checkType: 'BANK_PENNY_DROP',
            provider: 'NPCI IMPS FastRail',
            result: 'PASS',
            details: { nameMatchScore: 0.91, utr: 'IMPS202610168899' },
          },
          {
            id: 'c4',
            checkType: 'BLACKLIST',
            provider: 'Internal Sentinel Risk Engine',
            result: 'PASS',
            details: { status: 'Clean across Phone, PAN, GSTIN & Device' },
          },
        ],
        projects: [
          {
            id: 'p1',
            title: 'Jaypee Greens Golf Vista Penthouse',
            type: 'Luxury Residential',
            city: 'Noida',
            scope: 'Turnkey Design & Execution',
            images: [
              { url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80', isCover: true },
              { url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80', isCover: false },
            ],
          },
          {
            id: 'p2',
            title: 'Sector 44 Independent Bungalow Enclave',
            type: 'Villa Architecture',
            city: 'Noida',
            scope: 'Full Scope Architecture',
            images: [
              { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80', isCover: true },
            ],
          },
        ],
        documents: [
          { id: 'd1', type: 'PAN_CARD', fileKey: 'docs/pan_verified.pdf', status: 'VERIFIED' },
          { id: 'd2', type: 'GST_CERTIFICATE', fileKey: 'docs/gst_certificate_active.pdf', status: 'VERIFIED' },
        ],
        auditLogs: [
          { id: 'a1', actorType: 'USER', action: 'APPLICATION_SUBMITTED', createdAt: item.submittedAt },
          { id: 'a2', actorType: 'SYSTEM', action: 'AUTO_CHECKS_COMPLETED', createdAt: item.submittedAt },
        ],
      });
      setLoadingDetail(false);
    }, 400);
  };

  const handleDecisionSubmit = () => {
    if (!selectedAppId) return;

    // Apply decision to queue state
    setQueue((prev) => prev.filter((item) => item.id !== selectedAppId));
    setDecisionMessage(
      decisionAction === 'APPROVE'
        ? 'Application APPROVED. Trust level set to L2. Wallet created with free lead grant. Welcome notification sent.'
        : decisionAction === 'NEEDS_INFO'
        ? 'Fix request dispatched via WhatsApp/SMS. Application moved to NEEDS_INFO state.'
        : `Application REJECTED with reason code: ${rejectionReason}. Member notified with 1-appeal option.`
    );

    setTimeout(() => {
      setSelectedAppId(null);
      setAppDetail(null);
      setDecisionMessage(null);
    }, 2200);
  };

  const handleAddBlacklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlValue || !newBlReason) return;
    setBlacklist([
      ...blacklist,
      {
        id: String(Date.now()),
        type: newBlType,
        value: newBlValue.toUpperCase(),
        reason: newBlReason,
      },
    ]);
    setNewBlValue('');
    setNewBlReason('');
  };

  const handleCreateInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvCode) return;
    setInvites([
      ...invites,
      {
        code: newInvCode.toUpperCase(),
        role: newInvRole,
        maxUses: newInvMaxUses,
        usesCount: 0,
        fastTrack: true,
      },
    ]);
    setNewInvCode('');
  };

  // Filter queue
  const filteredQueue = queue.filter((item) => {
    if (filterRole !== 'ALL' && item.role !== filterRole) return false;
    if (filterSla !== 'ALL' && item.slaStatus !== filterSla) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.applicantName.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.mobile.includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1B1B1F] flex flex-col font-sans">
      {/* Top Staff Navigation Header */}
      <header className="bg-[#1F4E5A] text-white px-6 py-4 flex items-center justify-between border-b border-[#B8924A]/30 shadow-md">
        <div className="flex items-center gap-4">
          <Link href="/onboarding" className="text-2xl font-serif tracking-wider font-light text-white">
            PIQQE <span className="text-xs uppercase tracking-widest text-[#B8924A] font-sans ml-1">Staff Console</span>
          </Link>
          <span className="text-xs px-2 py-0.5 rounded bg-white/10 text-white/80 border border-white/20">
            Admin v1.0 • SLA 24h Queue
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 bg-black/20 px-3 py-1.5 rounded-full border border-white/10">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-medium text-white/90">Reviewer: Aditi Deshmukh (Ops Reviewer)</span>
          </div>
          <Link
            href="/onboarding"
            className="hover:text-[#B8924A] text-white/70 transition-colors border-l border-white/20 pl-4"
          >
            ← Back to Onboarding Portal
          </Link>
        </div>
      </header>

      {/* Admin Tabs */}
      <div className="bg-[#1F4E5A]/10 border-b border-[#E4DED3] px-6 py-2.5 flex items-center gap-2">
        <button
          onClick={() => setActiveTab('queue')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === 'queue'
              ? 'bg-[#1F4E5A] text-white shadow-sm'
              : 'text-[#1F4E5A] hover:bg-white/60'
          }`}
        >
          Verification Queue ({queue.length})
        </button>
        <button
          onClick={() => setActiveTab('blacklist')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === 'blacklist'
              ? 'bg-[#1F4E5A] text-white shadow-sm'
              : 'text-[#1F4E5A] hover:bg-white/60'
          }`}
        >
          Blacklist Management ({blacklist.length})
        </button>
        <button
          onClick={() => setActiveTab('invites')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === 'invites'
              ? 'bg-[#1F4E5A] text-white shadow-sm'
              : 'text-[#1F4E5A] hover:bg-white/60'
          }`}
        >
          Launch & VIP Invites ({invites.length})
        </button>
        <button
          onClick={() => setActiveTab('metrics')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            activeTab === 'metrics'
              ? 'bg-[#1F4E5A] text-white shadow-sm'
              : 'text-[#1F4E5A] hover:bg-white/60'
          }`}
        >
          Funnel Analytics
        </button>
      </div>

      {/* Main Content Area */}
      <main className="p-6 max-w-7xl mx-auto w-full flex-1">
        {/* TAB 1: VERIFICATION QUEUE */}
        {activeTab === 'queue' && (
          <div className="space-y-6">
            {/* SLA Metrics Banner */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-sm">
                <span className="text-xs uppercase tracking-wider text-[#6B7280]">Pending in Queue</span>
                <p className="text-2xl font-serif font-semibold text-[#1F4E5A] mt-1">{queue.length} Applications</p>
                <span className="text-[11px] text-emerald-600 font-medium">SLA Target: 24.0 Hours</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-sm">
                <span className="text-xs uppercase tracking-wider text-[#6B7280]">Escalated (&lt;4h Left)</span>
                <p className="text-2xl font-serif font-semibold text-rose-600 mt-1">
                  {queue.filter((q) => q.slaStatus === 'ESCALATED').length} Urgent
                </p>
                <span className="text-[11px] text-rose-600 font-medium">Automatic Senior Escalation</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-sm">
                <span className="text-xs uppercase tracking-wider text-[#6B7280]">Fast-Track Queue</span>
                <p className="text-2xl font-serif font-semibold text-[#B8924A] mt-1">
                  {queue.filter((q) => q.riskTier === 'FAST_TRACK').length} Clean Pass
                </p>
                <span className="text-[11px] text-[#B8924A] font-medium">Risk Score &lt;= 20, 5-Min Target</span>
              </div>
              <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-sm">
                <span className="text-xs uppercase tracking-wider text-[#6B7280]">30-Day Approval Rate</span>
                <p className="text-2xl font-serif font-semibold text-[#1F4E5A] mt-1">87.4%</p>
                <span className="text-[11px] text-[#6B7280]">Average review turnaround 4.8h</span>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  placeholder="Search studio, contact or city..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none focus:border-[#1F4E5A] w-64"
                />

                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none focus:border-[#1F4E5A]"
                >
                  <option value="ALL">All Roles</option>
                  <option value="STUDIO">Design Studios</option>
                  <option value="ARCHITECT">Architects</option>
                  <option value="CONTRACTOR">Contractors</option>
                  <option value="SUPPLIER">Suppliers</option>
                  <option value="FREELANCER">Freelance Designers</option>
                </select>

                <select
                  value={filterSla}
                  onChange={(e) => setFilterSla(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none focus:border-[#1F4E5A]"
                >
                  <option value="ALL">All SLA Statuses</option>
                  <option value="ESCALATED">Urgent / Escalated (&lt;4h)</option>
                  <option value="WARNING">Warning (4h - 12h)</option>
                  <option value="ON_TRACK">On Track (&gt;12h)</option>
                </select>
              </div>

              <span className="text-xs text-[#6B7280]">Showing {filteredQueue.length} of {queue.length} records</span>
            </div>

            {/* Queue Table */}
            <div className="bg-white rounded-xl border border-[#E4DED3] shadow-sm overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#6B7280] uppercase tracking-wider text-[10px] border-b border-[#E4DED3]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Applicant & Business</th>
                    <th className="px-4 py-3 font-medium">Role & City</th>
                    <th className="px-4 py-3 font-medium">Risk Score</th>
                    <th className="px-4 py-3 font-medium">24h SLA Countdown</th>
                    <th className="px-4 py-3 font-medium">Flags & Appeals</th>
                    <th className="px-5 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DED3]">
                  {filteredQueue.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-sm text-[#1F4E5A]">{item.applicantName}</p>
                        <p className="text-[#6B7280] text-[11px] mt-0.5">+91 {item.mobile}</p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-[#1F4E5A]/10 text-[#1F4E5A]">
                          {item.role}
                        </span>
                        <p className="text-[#6B7280] text-[11px] mt-1">{item.city}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              item.riskScore <= 20
                                ? 'bg-emerald-500'
                                : item.riskScore <= 50
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                          ></span>
                          <span className="font-semibold text-sm">{item.riskScore}</span>
                          <span className="text-[10px] text-[#6B7280]">
                            {item.riskTier === 'FAST_TRACK' ? 'Fast' : item.riskTier === 'SENIOR_REVIEW' ? 'Senior' : 'Full'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            item.slaStatus === 'ESCALATED'
                              ? 'bg-rose-100 text-rose-700 border border-rose-200 animate-pulse'
                              : item.slaStatus === 'WARNING'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          🕒 {item.slaRemainingHours}h Left
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        {item.flags.length > 0 ? (
                          <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            {item.flags[0]}
                          </span>
                        ) : (
                          <span className="text-[11px] text-emerald-700">Clean checks</span>
                        )}
                        {item.appealCount > 0 && (
                          <span className="block text-[10px] text-purple-700 font-semibold mt-1">
                            ⚖️ Appeal 1 / 1
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openReviewModal(item)}
                          className="px-3.5 py-1.5 bg-[#1F4E5A] hover:bg-[#1F4E5A]/90 text-white rounded-lg text-xs font-medium shadow-sm transition-all"
                        >
                          Review 360 →
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredQueue.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-[#6B7280]">
                        No applications in queue matching the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: BLACKLIST MANAGEMENT */}
        {activeTab === 'blacklist' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-[#E4DED3] shadow-sm">
              <h2 className="text-lg font-serif font-semibold text-[#1F4E5A] mb-1">
                Risk Engine Blacklist Registry (ADM-09, KYC-11)
              </h2>
              <p className="text-xs text-[#6B7280] mb-4">
                Entities registered here trigger hard rejection or automatic SENIOR_REVIEW escalation on submission.
              </p>

              <form onSubmit={handleAddBlacklist} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <select
                  value={newBlType}
                  onChange={(e) => setNewBlType(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                >
                  <option value="PHONE">Phone Number</option>
                  <option value="PAN">PAN Number</option>
                  <option value="GSTIN">GSTIN</option>
                  <option value="BANK_ACCOUNT">Bank Account</option>
                  <option value="DEVICE_ID">Device Fingerprint</option>
                </select>

                <input
                  type="text"
                  placeholder="Entity value (e.g. 9876543210 or ABCDE1234F)"
                  value={newBlValue}
                  onChange={(e) => setNewBlValue(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                  required
                />

                <input
                  type="text"
                  placeholder="Reason / Fraud dossier reference"
                  value={newBlReason}
                  onChange={(e) => setNewBlReason(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                  required
                />

                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                >
                  + Add to Risk Watchlist
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl border border-[#E4DED3] shadow-sm overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#6B7280] uppercase tracking-wider text-[10px] border-b border-[#E4DED3]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Identifier</th>
                    <th className="px-5 py-3 font-medium">Reason</th>
                    <th className="px-4 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DED3]">
                  {blacklist.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FAF7F2]/50">
                      <td className="px-5 py-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700">
                          {item.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-medium">{item.value}</td>
                      <td className="px-5 py-3 text-[#6B7280]">{item.reason}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setBlacklist(blacklist.filter((b) => b.id !== item.id))}
                          className="text-xs text-rose-600 hover:text-rose-800 font-medium"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: LAUNCH & VIP INVITES */}
        {activeTab === 'invites' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-xl border border-[#E4DED3] shadow-sm">
              <h2 className="text-lg font-serif font-semibold text-[#1F4E5A] mb-1">
                VIP Invite Codes & Fast-Track Campaigns (ADM-05, AUTH-05)
              </h2>
              <p className="text-xs text-[#6B7280] mb-4">
                Invite-only onboarding codes pre-select stakeholder roles and unlock priority queue routing.
              </p>

              <form onSubmit={handleCreateInvite} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Code (e.g. LUXE-2026)"
                  value={newInvCode}
                  onChange={(e) => setNewInvCode(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                  required
                />

                <select
                  value={newInvRole}
                  onChange={(e) => setNewInvRole(e.target.value)}
                  className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                >
                  <option value="STUDIO">Studio</option>
                  <option value="ARCHITECT">Architect</option>
                  <option value="FREELANCER">Freelance Designer</option>
                  <option value="CONTRACTOR">Contractor</option>
                  <option value="SUPPLIER">Supplier</option>
                </select>

                <input
                  type="number"
                  placeholder="Max Uses (e.g. 50)"
                  value={newInvMaxUses}
                  onChange={(e) => setNewInvMaxUses(Number(e.target.value))}
                  className="px-3 py-2 text-xs bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                  min="1"
                  max="1000"
                />

                <button
                  type="submit"
                  className="px-4 py-2 bg-[#B8924A] hover:bg-[#A37F3E] text-white rounded-lg text-xs font-semibold shadow-sm"
                >
                  + Generate VIP Invite Code
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl border border-[#E4DED3] shadow-sm overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-[#6B7280] uppercase tracking-wider text-[10px] border-b border-[#E4DED3]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Invite Code</th>
                    <th className="px-4 py-3 font-medium">Designated Role</th>
                    <th className="px-4 py-3 font-medium">Usage Counter</th>
                    <th className="px-4 py-3 font-medium">Fast-Track Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DED3]">
                  {invites.map((inv) => (
                    <tr key={inv.code} className="hover:bg-[#FAF7F2]/50">
                      <td className="px-5 py-3 font-mono font-bold text-[#1F4E5A]">{inv.code}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-[#1F4E5A]/10 text-[#1F4E5A] font-medium">
                          {inv.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold">{inv.usesCount}</span> / {inv.maxUses} used
                      </td>
                      <td className="px-4 py-3">
                        {inv.fastTrack ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                            ⚡ Fast-Track Enabled
                          </span>
                        ) : (
                          <span className="text-[#6B7280]">Standard Queue</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: FUNNEL ANALYTICS */}
        {activeTab === 'metrics' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-5 rounded-xl border border-[#E4DED3] shadow-sm space-y-3">
                <h3 className="font-serif font-semibold text-[#1F4E5A]">Onboarding Funnel Conversion (ADM-01)</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span className="text-[#6B7280]">Step 1: Mobile OTP Signup</span>
                    <span className="font-semibold">100% (1,240)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span className="text-[#6B7280]">Step 2: Role Selected</span>
                    <span className="font-semibold">94.2% (1,168)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span className="text-[#6B7280]">Step 3: Studio Details</span>
                    <span className="font-semibold">86.1% (1,068)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span className="text-[#6B7280]">Step 4: Portfolio Uploaded (3+ Projects)</span>
                    <span className="font-semibold">73.8% (915)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span className="text-[#6B7280]">Step 5: KYC Verification (PAN & GST)</span>
                    <span className="font-semibold">68.4% (848)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span className="text-[#6B7280]">Step 7: Payout & Bank Details</span>
                    <span className="font-semibold">64.0% (794)</span>
                  </div>
                  <div className="flex justify-between py-1 text-emerald-700 font-bold">
                    <span>Approved & Transacting</span>
                    <span>58.2% (722)</span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-[#E4DED3] shadow-sm space-y-3">
                <h3 className="font-serif font-semibold text-[#1F4E5A]">Turnaround Time by Reviewer</h3>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Aditi Deshmukh (Ops Reviewer)</span>
                      <span className="font-semibold">3.8h avg</span>
                    </div>
                    <div className="w-full bg-[#FAF7F2] h-2 rounded-full overflow-hidden border border-[#E4DED3]">
                      <div className="bg-[#1F4E5A] h-full w-[85%]"></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span>Vikram Sengupta (Senior Reviewer)</span>
                      <span className="font-semibold">5.2h avg</span>
                    </div>
                    <div className="w-full bg-[#FAF7F2] h-2 rounded-full overflow-hidden border border-[#E4DED3]">
                      <div className="bg-[#B8924A] h-full w-[70%]"></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5 rounded-xl border border-[#E4DED3] shadow-sm space-y-3">
                <h3 className="font-serif font-semibold text-[#1F4E5A]">Top Rejection Reason Codes</h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span>Name Mismatch on Bank / PAN</span>
                    <span className="font-semibold text-rose-600">42%</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span>Portfolio Under Resolution (&lt;1200px)</span>
                    <span className="font-semibold text-amber-600">28%</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-[#E4DED3]">
                    <span>Unclear GST / Registration Proof</span>
                    <span className="font-semibold text-amber-600">18%</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Duplicate Entity Detection</span>
                    <span className="font-semibold text-rose-600">12%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* REVIEWER SPLIT MODAL (VER-04) */}
      {selectedAppId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E4DED3] w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#1F4E5A] text-white flex items-center justify-between border-b border-[#B8924A]/30">
              <div>
                <h2 className="text-xl font-serif font-light text-white">
                  Reviewer Split-View • {appDetail?.application.stepData?.step3_details?.displayName || 'Loading...'}
                </h2>
                <span className="text-xs text-white/70">
                  Application ID: {selectedAppId} • SLA Due: Within 24h
                </span>
              </div>
              <button
                onClick={() => setSelectedAppId(null)}
                className="text-white/70 hover:text-white text-2xl font-light leading-none"
              >
                ✕
              </button>
            </div>

            {loadingDetail || !appDetail ? (
              <div className="p-16 text-center text-[#6B7280]">
                <div className="animate-spin w-8 h-8 border-2 border-[#1F4E5A] border-t-transparent rounded-full mx-auto mb-3"></div>
                Loading comprehensive 360 profile, KYC checks and portfolio assets...
              </div>
            ) : (
              <>
                {/* Decision Notification Banner */}
                {decisionMessage && (
                  <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 px-6 py-3 text-xs font-semibold flex items-center gap-2">
                    <span>✓</span> {decisionMessage}
                  </div>
                )}

                {/* Split Screen Body */}
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#E4DED3] overflow-y-auto flex-1 p-6 gap-6">
                  {/* LEFT PANE: Applicant Data & Auto-Checks */}
                  <div className="space-y-6 overflow-y-auto pr-2">
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1F4E5A] mb-3">
                        1. Business & Contact Information
                      </h3>
                      <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#E4DED3] space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#6B7280]">Legal / Studio Name:</span>
                          <span className="font-semibold text-right">
                            {appDetail.application.stepData?.step3_details?.displayName}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6B7280]">Owner Mobile:</span>
                          <span className="font-mono font-medium">+91 {appDetail.user?.mobile}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6B7280]">City & Coverage:</span>
                          <span className="font-medium">{appDetail.application.stepData?.step3_details?.city}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6B7280]">Experience & Team:</span>
                          <span className="font-medium">
                            {appDetail.application.stepData?.step3_details?.yearsOfExperience} Years •{' '}
                            {appDetail.application.stepData?.step3_details?.teamSize} People
                          </span>
                        </div>
                        <div className="pt-2 border-t border-[#E4DED3]">
                          <span className="text-[#6B7280] block mb-1">Tagline:</span>
                          <p className="italic text-xs text-[#1B1B1F]">
                            &ldquo;{appDetail.application.stepData?.step3_details?.tagline}&rdquo;
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Auto-Check Results */}
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1F4E5A] mb-3">
                        2. Government & Identity Checks (KYC-01..06)
                      </h3>
                      <div className="space-y-2">
                        {appDetail.checks.map((check) => (
                          <div
                            key={check.id}
                            className="p-3 rounded-lg border border-[#E4DED3] bg-white flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-semibold text-[#1F4E5A]">{check.checkType}</p>
                              <span className="text-[10px] text-[#6B7280]">Provider: {check.provider}</span>
                              {check.details?.nameMatchScore !== undefined && (
                                <p className="text-[11px] text-[#6B7280] mt-0.5">
                                  Match Score:{' '}
                                  <strong className="text-emerald-700">
                                    {Math.round(check.details.nameMatchScore * 100)}%
                                  </strong>
                                </p>
                              )}
                            </div>
                            <span
                              className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                                check.result === 'PASS'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {check.result}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT PANE: Documents, Portfolio & Images */}
                  <div className="space-y-6 overflow-y-auto pl-2">
                    {/* Portfolio Projects */}
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1F4E5A] mb-3">
                        3. Studio Portfolio ({appDetail.projects.length} Projects Submitted)
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {appDetail.projects.map((proj) => (
                          <div
                            key={proj.id}
                            className="rounded-xl border border-[#E4DED3] overflow-hidden bg-white shadow-sm"
                          >
                            <div className="h-32 bg-gray-200 relative">
                              {proj.images[0]?.url ? (
                                <img
                                  src={proj.images[0].url}
                                  alt={proj.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="flex items-center justify-center h-full text-xs text-[#6B7280]">
                                  No Preview
                                </div>
                              )}
                              <span className="absolute top-2 right-2 text-[10px] bg-black/60 text-white px-1.5 py-0.5 rounded">
                                {proj.images.length} photos
                              </span>
                            </div>
                            <div className="p-2.5 text-xs">
                              <p className="font-semibold text-[#1F4E5A] truncate">{proj.title}</p>
                              <span className="text-[10px] text-[#6B7280]">{proj.type}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Uploaded Documents */}
                    <div>
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1F4E5A] mb-3">
                        4. Secure Documents (5-Min Signed View)
                      </h3>
                      <div className="space-y-2 text-xs">
                        {appDetail.documents.map((doc) => (
                          <div
                            key={doc.id}
                            className="p-3 rounded-lg border border-[#E4DED3] bg-[#FAF7F2] flex items-center justify-between"
                          >
                            <div>
                              <p className="font-medium text-[#1F4E5A]">{doc.type}</p>
                              <span className="text-[10px] font-mono text-[#6B7280]">{doc.fileKey}</span>
                            </div>
                            <a
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                alert('Signed 5-minute link generated and logged to audit trail (SEC-07).');
                              }}
                              className="px-3 py-1 bg-white border border-[#1F4E5A] text-[#1F4E5A] rounded hover:bg-[#1F4E5A] hover:text-white transition-colors text-xs font-medium"
                            >
                              Inspect Document ↗
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* BOTTOM DECISION BAR (VER-04, VER-06, T7, T9) */}
                <div className="bg-[#FAF7F2] border-t border-[#E4DED3] p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#1F4E5A]">
                      Review Decision:
                    </span>
                    <div className="flex rounded-lg p-1 bg-white border border-[#E4DED3]">
                      <button
                        type="button"
                        onClick={() => setDecisionAction('APPROVE')}
                        className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                          decisionAction === 'APPROVE'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'text-[#6B7280] hover:text-[#1B1B1F]'
                        }`}
                      >
                        Approve (Trust L2)
                      </button>
                      <button
                        type="button"
                        onClick={() => setDecisionAction('NEEDS_INFO')}
                        className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                          decisionAction === 'NEEDS_INFO'
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'text-[#6B7280] hover:text-[#1B1B1F]'
                        }`}
                      >
                        Needs Info / Fixes
                      </button>
                      <button
                        type="button"
                        onClick={() => setDecisionAction('REJECT')}
                        className={`px-3 py-1.5 rounded text-xs font-semibold transition-all ${
                          decisionAction === 'REJECT'
                            ? 'bg-rose-600 text-white shadow-sm'
                            : 'text-[#6B7280] hover:text-[#1B1B1F]'
                        }`}
                      >
                        Reject
                      </button>
                    </div>
                  </div>

                  {decisionAction === 'REJECT' && (
                    <select
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-white border border-[#E4DED3] rounded-lg focus:outline-none"
                    >
                      <option value="NAME_MISMATCH">Reason: Name Mismatch (PAN / Bank)</option>
                      <option value="UNCLEAR_DOCUMENTS">Reason: Unclear or Blurry Documents</option>
                      <option value="GST_INACTIVE">Reason: Inactive / Cancelled GSTIN</option>
                      <option value="PORTFOLIO_NOT_AUTHENTIC">Reason: Portfolio Not Authentic (Copyright)</option>
                      <option value="DUPLICATE_ENTITY">Reason: Duplicate Entity Detection</option>
                    </select>
                  )}

                  <input
                    type="text"
                    placeholder="Internal reviewer notes..."
                    value={reviewerNotes}
                    onChange={(e) => setReviewerNotes(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-white border border-[#E4DED3] rounded-lg w-full md:w-64 focus:outline-none"
                  />

                  <button
                    onClick={handleDecisionSubmit}
                    className={`px-6 py-2 rounded-lg text-xs font-bold text-white shadow-sm transition-all ${
                      decisionAction === 'APPROVE'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : decisionAction === 'NEEDS_INFO'
                        ? 'bg-amber-600 hover:bg-amber-700'
                        : 'bg-rose-600 hover:bg-rose-700'
                    }`}
                  >
                    Submit Decision →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
