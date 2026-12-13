'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  Plus, 
  Clock, 
  MapPin, 
  DollarSign, 
  CheckCircle2, 
  Users, 
  ShieldCheck, 
  Layers, 
  Hammer, 
  Palette, 
  Factory, 
  ClipboardCheck, 
  Compass, 
  Sparkles,
  ArrowRight,
  ExternalLink,
  AlertCircle
} from 'lucide-react';
import { StakeholderRole } from '@piqqe/validation';
import { INITIAL_POSTED_JOBS, JobPost, JobProposal } from '../jobs-mock-data';

export default function CreateJobsPage() {
  const [jobs, setJobs] = useState<JobPost[]>(INITIAL_POSTED_JOBS);
  const [activeTab, setActiveTab] = useState<'OPEN' | 'IN_PROGRESS' | 'COMPLETED'>('OPEN');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedJobForProposals, setSelectedJobForProposals] = useState<JobPost | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Job Form State
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobRole, setNewJobRole] = useState<StakeholderRole>('VISUALISER_3D');
  const [newJobCategory, setNewJobCategory] = useState<'RESIDENTIAL' | 'COMMERCIAL' | 'VILLA' | 'PENTHOUSE'>('RESIDENTIAL');
  const [newJobLocation, setNewJobLocation] = useState('Sector 128, Noida Expressway');
  const [newJobBudget, setNewJobBudget] = useState('45000');
  const [newJobTimeline, setNewJobTimeline] = useState('7 Days Delivery');
  const [newJobScope, setNewJobScope] = useState('');
  const [newJobSkills, setNewJobSkills] = useState('3ds Max, Corona Renderer, 4K Stills');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const filteredJobs = jobs.filter((j) => {
    if (activeTab === 'OPEN') return j.status === 'OPEN';
    if (activeTab === 'IN_PROGRESS') return j.status === 'IN_PROGRESS';
    return j.status === 'COMPLETED';
  });

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTitle.trim()) return;

    const roleLabels: Record<StakeholderRole, string> = {
      STUDIO: 'Interior Design Studio',
      FREELANCER: 'Freelance Spatial Designer',
      CONTRACTOR: 'Execution Contractor',
      MANUFACTURER: 'Custom Furniture & Modular Factory',
      SUPPLIER: 'Material Supplier / Dealer',
      ARCHITECT: 'Chartered Architect',
      VISUALISER_3D: '3D Visualiser & CGI Artist',
      SITE_SUPERVISOR: 'Site Supervisor / Project Lead',
    };

    const newJob: JobPost = {
      id: `job_${Date.now()}`,
      title: newJobTitle,
      roleNeeded: newJobRole,
      roleLabel: roleLabels[newJobRole] || newJobRole,
      projectCategory: newJobCategory,
      location: newJobLocation,
      budgetType: 'FIXED',
      budgetINR: Number(newJobBudget) || 45000,
      budgetLabel: `₹${Number(newJobBudget).toLocaleString()} Fixed Escrow`,
      timeline: newJobTimeline,
      postedBy: {
        name: 'Atelier Luxe Studio',
        studioName: 'Atelier Luxe Architecture LLP',
        verified: true,
        rating: 4.9,
      },
      postedAt: 'Just now',
      status: 'OPEN',
      scopeDescription: newJobScope || 'Comprehensive milestone project requirements for luxury interior execution.',
      deliverables: ['Milestone 1 Draft Submission', 'Revision Alignment', 'Final Verified Handover'],
      requiredSkills: newJobSkills.split(',').map((s) => s.trim()).filter(Boolean),
      proposalsCount: 0,
      proposals: [],
    };

    setJobs([newJob, ...jobs]);
    setIsCreateModalOpen(false);
    setNewJobTitle('');
    setNewJobScope('');
    showToast('Job posted successfully! Broadcasted to verified Noida & NCR talent.');
  };

  const handleAcceptProposal = (jobId: string, proposal: JobProposal) => {
    setJobs((prev) =>
      prev.map((j) => {
        if (j.id === jobId) {
          return {
            ...j,
            status: 'IN_PROGRESS',
            escrowStatus: 'ESCROW_FUNDED',
            acceptedProposalId: proposal.id,
            proposals: j.proposals.map((p) =>
              p.id === proposal.id ? { ...p, status: 'ACCEPTED' } : { ...p, status: 'REJECTED' }
            ),
          };
        }
        return j;
      })
    );
    setSelectedJobForProposals(null);
    showToast(`Accepted bid from ${proposal.proposerName}! ₹${proposal.bidAmountINR.toLocaleString()} held in Milestone Escrow.`);
  };

  const getRoleIcon = (role: StakeholderRole) => {
    switch (role) {
      case 'VISUALISER_3D': return Layers;
      case 'CONTRACTOR': return Hammer;
      case 'FREELANCER': return Palette;
      case 'MANUFACTURER': return Factory;
      case 'SITE_SUPERVISOR': return ClipboardCheck;
      case 'ARCHITECT': return Compass;
      default: return Briefcase;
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

      {/* Top Banner & Stats Header */}
      <div className="bg-gradient-to-r from-[#1F4E5A] via-[#163841] to-[#1F4E5A] text-white p-6 rounded-2xl border border-[#B8924A]/40 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#B8924A] text-white tracking-widest uppercase">
              STUDIO SUBCONTRACTING &amp; DISPATCH
            </span>
            <span className="text-xs text-white/80">• Milestone Escrow Protected</span>
          </div>
          <h2 className="text-2xl font-serif font-light text-white">
            Create &amp; Manage Project Jobs
          </h2>
          <p className="text-xs text-white/80 leading-relaxed">
            Need hyper-real 3D renders, a turnkey civil crew, freelance CAD details, or factory modular carcasses? Post a job to hire verified professionals across Noida &amp; Delhi NCR.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-5 py-3 bg-[#B8924A] hover:bg-[#a37e3b] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Post a New Job</span>
        </button>
      </div>

      {/* Commercial Performance Matrix */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#6B7280]">Total Jobs Posted</span>
          <p className="text-2xl font-serif font-bold text-[#1F4E5A]">{jobs.length}</p>
          <span className="text-[11px] text-[#6B7280]">Across 5 Noida Sectors</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#6B7280]">Active Proposals Received</span>
          <p className="text-2xl font-serif font-bold text-[#1F4E5A]">
            {jobs.reduce((acc, j) => acc + (j.proposals?.length || 0), 0)}
          </p>
          <span className="text-[11px] text-emerald-700 font-semibold">Verified Talent Bids</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#6B7280]">In Execution (Escrow Locked)</span>
          <p className="text-2xl font-serif font-bold text-[#B8924A]">₹4,08,000</p>
          <span className="text-[11px] text-emerald-700 font-semibold">100% Milestone Protected</span>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-xs space-y-1">
          <span className="text-[10px] uppercase font-bold text-[#6B7280]">Completed Handovers</span>
          <p className="text-2xl font-serif font-bold text-[#1F4E5A]">8 Projects</p>
          <span className="text-[11px] text-[#6B7280]">Average 4.9★ Rating</span>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E4DED3] pb-3 text-xs">
        <button
          onClick={() => setActiveTab('OPEN')}
          className={`px-4 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'OPEN'
              ? 'bg-[#1F4E5A] text-white shadow-xs'
              : 'text-[#6B7280] hover:text-[#1F4E5A] hover:bg-white'
          }`}
        >
          Open for Bids ({jobs.filter((j) => j.status === 'OPEN').length})
        </button>
        <button
          onClick={() => setActiveTab('IN_PROGRESS')}
          className={`px-4 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'IN_PROGRESS'
              ? 'bg-[#1F4E5A] text-white shadow-xs'
              : 'text-[#6B7280] hover:text-[#1F4E5A] hover:bg-white'
          }`}
        >
          In Execution / Escrow ({jobs.filter((j) => j.status === 'IN_PROGRESS').length})
        </button>
        <button
          onClick={() => setActiveTab('COMPLETED')}
          className={`px-4 py-2 rounded-lg font-bold transition-all ${
            activeTab === 'COMPLETED'
              ? 'bg-[#1F4E5A] text-white shadow-xs'
              : 'text-[#6B7280] hover:text-[#1F4E5A] hover:bg-white'
          }`}
        >
          Completed &amp; Paid ({jobs.filter((j) => j.status === 'COMPLETED').length})
        </button>
      </div>

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredJobs.map((job) => {
          const IconComponent = getRoleIcon(job.roleNeeded);
          return (
            <div
              key={job.id}
              className="bg-white rounded-2xl border border-[#E4DED3] hover:border-[#B8924A]/60 shadow-xs p-6 flex flex-col justify-between space-y-4 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-[#1F4E5A]/10 text-[#1F4E5A]">
                      <IconComponent className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-bold text-[#1F4E5A] bg-[#FAF7F2] px-2.5 py-0.5 rounded-full border border-[#E4DED3]">
                      {job.roleLabel}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-[#6B7280]">{job.postedAt}</span>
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
                </div>

                <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-3 mb-4">
                  {job.scopeDescription}
                </p>

                {/* Skills Tags */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.requiredSkills.map((sk) => (
                    <span key={sk} className="text-[10px] bg-[#FAF7F2] text-[#1F4E5A] px-2 py-0.5 rounded border border-[#E4DED3] font-medium">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Commercial & Proposals Bar */}
              <div className="pt-3 border-t border-[#E4DED3] flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#6B7280] block">Escrow Budget</span>
                  <span className="text-base font-serif font-bold text-[#1F4E5A]">
                    {job.budgetLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {job.status === 'OPEN' ? (
                    <button
                      onClick={() => setSelectedJobForProposals(job)}
                      className="px-4 py-2 bg-[#1F4E5A] hover:bg-[#163841] text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Review Proposals ({job.proposals?.length || 0})</span>
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>Escrow Active</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* MODAL 1: POST A NEW JOB                                  */}
      {/* ========================================================= */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-[#B8924A]/40 space-y-5 animate-in zoom-in-95 my-8">
            <div className="flex items-start justify-between border-b border-[#E4DED3] pb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                  Studio Project Subcontracting
                </span>
                <h3 className="text-xl font-serif font-bold text-[#1F4E5A]">
                  Post a New Project Job / Gig
                </h3>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#1B1B1F] mb-1">Job / Gig Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 4.5 BHK Luxury Penthouse 3D Walkthrough &amp; Terrace Bar CGI"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DED3] focus:border-[#1F4E5A] text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Target Stakeholder Role *</label>
                  <select
                    value={newJobRole}
                    onChange={(e) => setNewJobRole(e.target.value as StakeholderRole)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-xs font-semibold"
                  >
                    <option value="VISUALISER_3D">3D Visualiser &amp; CGI Artist</option>
                    <option value="CONTRACTOR">Execution Contractor (Civil/Carpentry)</option>
                    <option value="FREELANCER">Freelance Interior Designer</option>
                    <option value="MANUFACTURER">Custom Furniture &amp; Modular Factory</option>
                    <option value="SITE_SUPERVISOR">Site Supervisor / Project Lead</option>
                    <option value="ARCHITECT">Chartered Architect (COA)</option>
                    <option value="SUPPLIER">Material Supplier / Dealer</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Project Category *</label>
                  <select
                    value={newJobCategory}
                    onChange={(e) => setNewJobCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] text-xs font-semibold"
                  >
                    <option value="PENTHOUSE">Penthouse Duplex</option>
                    <option value="RESIDENTIAL">High-Rise Apartment</option>
                    <option value="VILLA">Independent Luxury Villa</option>
                    <option value="COMMERCIAL">Commercial Studio / Office</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Location / Site *</label>
                  <input
                    type="text"
                    value={newJobLocation}
                    onChange={(e) => setNewJobLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] text-xs"
                    placeholder="e.g. Sector 128 Jaypee Greens, Noida"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#1B1B1F] mb-1">Milestone Budget (INR) *</label>
                  <input
                    type="number"
                    value={newJobBudget}
                    onChange={(e) => setNewJobBudget(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] text-xs font-mono font-bold"
                    placeholder="45000"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#1B1B1F] mb-1">Scope &amp; Deliverables *</label>
                <textarea
                  rows={3}
                  value={newJobScope}
                  onChange={(e) => setNewJobScope(e.target.value)}
                  placeholder="Describe exact deliverables, drawing formats, technical specs, and milestone release conditions..."
                  className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1B1B1F] mb-1">Required Skills / Software (Comma separated)</label>
                <input
                  type="text"
                  value={newJobSkills}
                  onChange={(e) => setNewJobSkills(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E4DED3] text-xs font-mono"
                  placeholder="3ds Max, Corona 11, Gyproc POP, Homag CNC, AutoCAD"
                />
              </div>

              <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#B8924A]/30 text-[11px] text-[#6B7280] space-y-1">
                <span className="font-bold text-[#1F4E5A] block">Escrow Guarantee:</span>
                <p>
                  Funds are held in neutral escrow upon accepting a bid and released only when you inspect and approve submitted milestone deliverables.
                </p>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-[#E4DED3]">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 border border-[#E4DED3] rounded-xl font-bold text-xs text-[#6B7280] hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1F4E5A] hover:bg-[#163841] text-white rounded-xl font-bold text-xs shadow-md"
                >
                  Publish Job to Marketplace →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* DRAWER 2: REVIEW RECEIVED PROPOSALS                      */}
      {/* ========================================================= */}
      {selectedJobForProposals && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-end">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto space-y-5 animate-in slide-in-from-right duration-300">
            <div>
              <div className="flex items-start justify-between border-b border-[#E4DED3] pb-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#B8924A] tracking-wider block">
                    Applicant Proposals Review
                  </span>
                  <h3 className="text-lg font-serif font-bold text-[#1F4E5A]">
                    {selectedJobForProposals.title}
                  </h3>
                  <span className="text-xs text-[#6B7280] block mt-0.5">
                    Budget: <strong>{selectedJobForProposals.budgetLabel}</strong> &bull; {selectedJobForProposals.location}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedJobForProposals(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                >
                  ✕
                </button>
              </div>

              {/* Proposals List */}
              <div className="mt-5 space-y-4">
                {selectedJobForProposals.proposals.length === 0 ? (
                  <div className="text-center py-12 text-[#6B7280] space-y-2">
                    <Users className="w-10 h-10 mx-auto text-gray-300" />
                    <p className="font-semibold text-sm">No proposals received yet.</p>
                    <p className="text-xs">Your job is live. Verified professionals in Noida will bid shortly.</p>
                  </div>
                ) : (
                  selectedJobForProposals.proposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="p-4 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] space-y-3 shadow-xs"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={prop.proposerAvatar}
                            alt={prop.proposerName}
                            className="w-10 h-10 rounded-full object-cover border border-[#B8924A]/40"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-sm text-[#1F4E5A]">{prop.proposerName}</span>
                              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 rounded font-bold">
                                {prop.rating}★
                              </span>
                            </div>
                            <span className="text-[11px] text-[#6B7280] block">{prop.proposerTitle}</span>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-serif font-bold text-[#1F4E5A] block">
                            ₹{prop.bidAmountINR.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-[#6B7280]">{prop.deliveryDays} Days Turnaround</span>
                        </div>
                      </div>

                      <p className="text-xs text-[#374151] italic leading-relaxed bg-white p-3 rounded-lg border border-[#E4DED3]">
                        &ldquo;{prop.coverNote}&rdquo;
                      </p>

                      <div className="flex flex-wrap gap-1">
                        {prop.verifiedBadges.map((badge) => (
                          <span key={badge} className="text-[9px] bg-white border border-[#E4DED3] text-[#1F4E5A] px-2 py-0.5 rounded font-semibold">
                            ✓ {badge}
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-[10px] text-[#6B7280]">Submitted {prop.submittedAt}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => alert(`Opening encrypted workspace chat with ${prop.proposerName}...`)}
                            className="px-3 py-1.5 bg-white border border-[#E4DED3] hover:bg-gray-50 rounded-lg text-xs font-semibold text-[#1F4E5A]"
                          >
                            Chat
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAcceptProposal(selectedJobForProposals.id, prop)}
                            className="px-4 py-1.5 bg-[#B8924A] hover:bg-[#a37e3b] text-white rounded-lg text-xs font-bold shadow-xs"
                          >
                            Accept &amp; Fund Escrow
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E4DED3]">
              <button
                onClick={() => setSelectedJobForProposals(null)}
                className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
