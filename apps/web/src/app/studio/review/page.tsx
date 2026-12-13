'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  MessageSquare,
  Clock,
  Send,
  Eye,
  FileSpreadsheet,
  Palette,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  Heart,
  Check,
  X,
  Star,
  DollarSign,
  UserCheck,
} from 'lucide-react';
import {
  ClientFeedbackEntry,
  BOQLineItemApproval,
  MoodboardItem,
} from '../boq-types';
import {
  INITIAL_BOQ_VERSIONS,
  INITIAL_MOODBOARD_ITEMS,
  INITIAL_MOODBOARD_VERSIONS,
} from '../gallery-data';
import { StudioOnboardingState, INITIAL_STUDIO_STATE, DesignRoom } from '../types';

export default function ClientReviewPortalPage() {
  const router = useRouter();

  // Active View: MOODBOARD vs BOQ (Cleanly Separated)
  const [activeTab, setActiveTab] = useState<'MOODBOARD' | 'BOQ'>('MOODBOARD');

  // Loaded Studio Project State
  const [studioState, setStudioState] = useState<StudioOnboardingState>(INITIAL_STUDIO_STATE);

  // Active Room Selection for Moodboard
  const [activeRoomId, setActiveRoomId] = useState<string>('room_living');

  // Line Item Approvals for BOQ
  const [lineItemDecisions, setLineItemDecisions] = useState<Record<string, BOQLineItemApproval>>(
    INITIAL_BOQ_VERSIONS[0].lineItemApprovals
  );

  // Room Level Feedback Status (RoomId -> 'APPROVED' | 'REVISION_REQUESTED' | 'PENDING')
  const [roomApprovalStatus, setRoomApprovalStatus] = useState<Record<string, 'APPROVED' | 'REVISION_REQUESTED' | 'PENDING'>>({
    room_living: 'APPROVED',
    room_dining: 'APPROVED',
    room_master_bed: 'PENDING',
    room_kitchen: 'PENDING',
    room_guest_bed: 'PENDING',
    room_balcony: 'PENDING',
  });

  // Client Taste Alignment Rating per room (RoomId -> 1..5)
  const [roomTasteRating, setRoomTasteRating] = useState<Record<string, number>>({
    room_living: 5,
    room_dining: 5,
    room_master_bed: 4,
    room_kitchen: 4,
    room_guest_bed: 4,
    room_balcony: 4,
  });

  // Client Comments
  const [clientFeedbackList, setClientFeedbackList] = useState<ClientFeedbackEntry[]>(
    INITIAL_MOODBOARD_VERSIONS[0].feedbacks
  );
  const [newCommentText, setNewCommentText] = useState('');
  const [clientAuthorName, setClientAuthorName] = useState('Vikram Malhotra');

  // Master Approval Modal
  const [isSignOffModalOpen, setIsSignOffModalOpen] = useState(false);
  const [isProposalSigned, setIsProposalSigned] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  // Load state and detect URL query parameter (?view=boq or ?view=moodboard)
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const viewParam = params.get('view');
        if (viewParam === 'boq') {
          setActiveTab('BOQ');
        } else if (viewParam === 'moodboard') {
          setActiveTab('MOODBOARD');
        }
      }

      const saved = localStorage.getItem('piqqe_design_studio_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        setStudioState(parsed);
        if (parsed.rooms && parsed.rooms.length > 0) {
          setActiveRoomId(parsed.rooms[0].id);
        }
      }

      const savedFeedbacks = localStorage.getItem('piqqe_client_feedbacks');
      if (savedFeedbacks) {
        setClientFeedbackList(JSON.parse(savedFeedbacks));
      }
    } catch {
      // fallback
    }
  }, []);

  // Active Room
  const activeRoom =
    studioState.rooms.find((r) => r.id === activeRoomId) || studioState.rooms[0];

  // Curated Moodboard Items for Active Room
  const activeRoomItems: MoodboardItem[] = INITIAL_MOODBOARD_ITEMS.filter(
    (item) => item.roomId === activeRoomId
  );

  // BOQ Totals
  const materialSupplySubtotal = 1207835;
  const labourInstallationSubtotal = 206025;
  const studioSupervision = 141386;
  const gstAmount = 279944;
  const grandTurnkeyTotal = materialSupplySubtotal + labourInstallationSubtotal + studioSupervision + gstAmount;

  // Handle Room Approval / Disapproval
  const handleToggleRoomApproval = (roomId: string, status: 'APPROVED' | 'REVISION_REQUESTED') => {
    setRoomApprovalStatus((prev) => ({
      ...prev,
      [roomId]: status,
    }));

    const roomName = studioState.rooms.find((r) => r.id === roomId)?.name || 'Room';
    if (status === 'APPROVED') {
      showToast(`✓ You approved the design & palette for ${roomName}!`);
    } else {
      showToast(`↺ Revision request recorded for ${roomName}.`);
    }
  };

  // Handle Taste Rating
  const handleRateTaste = (roomId: string, rating: number) => {
    setRoomTasteRating((prev) => ({
      ...prev,
      [roomId]: rating,
    }));
    showToast(`Thank you! Saved ${rating}/5 taste alignment score.`);
  };

  // Handle Item Decision in BOQ
  const handleItemDecision = (itemId: string, status: 'APPROVED' | 'REVISION_REQUESTED' | 'DISAPPROVED') => {
    setLineItemDecisions((prev) => ({
      ...prev,
      [itemId]: {
        itemId,
        clientStatus: status,
        clientRemark: prev[itemId]?.clientRemark || '',
      },
    }));

    if (status === 'APPROVED') {
      showToast('✓ Item approved for procurement!');
    } else if (status === 'REVISION_REQUESTED') {
      showToast('↺ Requested budget / finish alternative.');
    } else {
      showToast('✕ Item flagged for exclusion.');
    }
  };

  // Submit Comment
  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newFeedback: ClientFeedbackEntry = {
      id: 'fb_' + Date.now(),
      authorName: clientAuthorName,
      authorRole: 'CLIENT',
      message: newCommentText.trim(),
      timestamp: 'Just now',
      status: 'APPROVED',
      targetRoomName: activeRoom.name,
    };

    const updated = [newFeedback, ...clientFeedbackList];
    setClientFeedbackList(updated);
    setNewCommentText('');
    try {
      localStorage.setItem('piqqe_client_feedbacks', JSON.stringify(updated));
    } catch {
      // ignore
    }
    showToast('✓ Your feedback was sent to Studio Varma!');
  };

  // Digital Sign-Off
  const handleConfirmSignOff = () => {
    setIsProposalSigned(true);
    setIsSignOffModalOpen(false);
    showToast('🎉 Congratulations! You have formally approved the Turnkey Design Proposal.');
  };

  return (
    <div className="min-h-screen bg-[#071316] text-[#FAF7F2] font-sans flex flex-col">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-[#B8924A] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-2xl border border-white/20 animate-in fade-in slide-in-from-top-3 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-white" />
          <span>{notification}</span>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. TOP CLIENT HEADER & PROPOSAL METADATA                              */}
      {/* ===================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0E2024]/95 backdrop-blur-md border-b border-[#1F4E5A] px-4 sm:px-8 py-3 flex items-center justify-between">
        {/* Left: Project & Homeowner Identity */}
        <div className="flex items-center gap-3">
          <Link
            href="/studio/projects"
            className="w-8 h-8 rounded-lg bg-[#1F4E5A] text-[#B8924A] flex items-center justify-center font-serif font-black text-lg shadow-xs hover:bg-[#15363E] transition-all"
            title="Projects Hub"
          >
            P
          </Link>

          <div className="h-6 w-px bg-white/10 hidden sm:block" />

          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-sm font-bold text-white tracking-tight">
                {studioState.project.name}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-900/40 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                Client Review Portal
              </span>
            </div>
            <div className="text-[11px] text-white/60 flex items-center gap-2">
              <span>Homeowner: {studioState.project.clientName || 'Vikram & Ananya Malhotra'}</span>
              <span>•</span>
              <span className="text-[#B8924A]">Studio Varma Spatial Architecture</span>
            </div>
          </div>
        </div>

        {/* Center: Separated View Mode Switcher (Moodboard vs BOQ) */}
        <div className="flex items-center bg-[#071316] p-1 rounded-xl border border-white/10 text-xs">
          <button
            onClick={() => setActiveTab('MOODBOARD')}
            className={`px-4 py-1.5 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${activeTab === 'MOODBOARD'
              ? 'bg-[#1F4E5A] text-white shadow-xs'
              : 'text-white/60 hover:text-white'
              }`}
          >
            <Palette className="w-3.5 h-3.5 text-[#B8924A]" />
            <span>Moodboard Presentation</span>
          </button>

          <button
            onClick={() => setActiveTab('BOQ')}
            className={`px-4 py-1.5 rounded-lg font-bold flex items-center gap-2 transition-all cursor-pointer ${activeTab === 'BOQ'
              ? 'bg-emerald-800 text-white shadow-xs'
              : 'text-white/60 hover:text-white'
              }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" />
            <span>Turnkey BOQ</span>
          </button>
        </div>

        {/* Right: Return to Studio & Master Sign-Off Trigger */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/studio/dashboard"
            className="px-3 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-white/80 hover:text-white flex items-center gap-1.5 transition-all"
            title="Open 2D CAD & Design Editor"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#B8924A]" />
            <span className="hidden sm:inline">Designer Studio</span>
          </Link>

          {isProposalSigned ? (
            <div className="px-3.5 py-1.5 rounded-xl bg-emerald-900/60 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Signed &amp; Approved ✓</span>
            </div>
          ) : (
            <button
              onClick={() => setIsSignOffModalOpen(true)}
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sign Off Proposal</span>
            </button>
          )}
        </div>
      </header>

      {/* ===================================================================== */}
      {/* 2. PROPOSAL SUMMARY HERO BANNER                                       */}
      {/* ===================================================================== */}
      <section className="bg-gradient-to-b from-[#0E2024] to-[#071316] border-b border-[#1F4E5A] px-4 sm:px-8 py-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Proposal Headline */}
          <div>
            <div className="flex items-center gap-2 text-xs text-[#B8924A] font-semibold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Turnkey Interior Design &amp; Architectural Specifications</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
              Client Spatial Presentation &amp; Material Sign-Off
            </h1>
            <p className="text-xs sm:text-sm text-white/60 max-w-2xl mt-1">
              Review room moodboards, inspect physical material swatches, compare finish grades, and lock your
              budget estimates with full version-controlled transparency.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex flex-wrap items-center gap-4 bg-[#0A181B] p-3 rounded-2xl border border-white/10 shrink-0">
            <div>
              <span className="text-[10px] text-white/50 block">Scope</span>
              <span className="font-serif text-sm font-bold text-white">
                {studioState.rooms.length} Spatial Rooms
              </span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <span className="text-[10px] text-white/50 block">Carpet Area</span>
              <span className="font-mono text-sm font-bold text-[#B8924A]">
                {studioState.project.carpetAreaSqFt} sq.ft
              </span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <span className="text-[10px] text-white/50 block">Turnkey Budget</span>
              <span className="font-mono text-sm font-black text-emerald-400">
                ₹{(grandTurnkeyTotal / 100000).toFixed(2)} Lakhs
              </span>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div>
              <span className="text-[10px] text-white/50 block">Review Status</span>
              <span className="text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-2 py-0.5 rounded flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>Client Review Active</span>
              </span>
            </div>
          </div>
        </div>

        {/* Separated Client Review Tabs (Moodboard vs BOQ) */}
        <div className="max-w-7xl mx-auto mt-6 flex items-center gap-3 border-b border-white/10">
          <button
            onClick={() => setActiveTab('MOODBOARD')}
            className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${activeTab === 'MOODBOARD'
              ? 'border-[#B8924A] text-white'
              : 'border-transparent text-white/60 hover:text-white'
              }`}
          >
            <Palette className="w-4 h-4 text-[#B8924A]" />
            <span>1. Curated Moodboard &amp; Material Palettes</span>
            <span className="bg-[#B8924A]/20 text-[#B8924A] text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              {studioState.rooms.length} Rooms
            </span>
          </button>

          <button
            onClick={() => setActiveTab('BOQ')}
            className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${activeTab === 'BOQ'
              ? 'border-emerald-400 text-white'
              : 'border-transparent text-white/60 hover:text-white'
              }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>2. Itemized Turnkey BOQ &amp; Line Approvals</span>
            <span className="bg-emerald-900/40 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
              ₹18.35L
            </span>
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. MAIN PORTAL CONTENT AREA                                           */}
      {/* ===================================================================== */}
      <main className="flex-1 px-4 sm:px-8 py-8 max-w-7xl mx-auto w-full">
        {/* =================================================================== */}
        {/* TAB 1: VISUAL MOODBOARD & ROOM PALETTES                             */}
        {/* =================================================================== */}
        {activeTab === 'MOODBOARD' && (
          <div className="space-y-6">
            {/* Room Selector Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {studioState.rooms.map((room) => {
                const isSelected = room.id === activeRoomId;
                const status = roomApprovalStatus[room.id] || 'PENDING';
                const isApproved = status === 'APPROVED';

                return (
                  <button
                    key={room.id}
                    onClick={() => setActiveRoomId(room.id)}
                    className={`px-4 py-2.5 rounded-xl border text-xs font-bold shrink-0 transition-all flex items-center gap-2.5 ${isSelected
                      ? 'bg-[#1F4E5A] border-[#B8924A] text-white shadow-md'
                      : 'bg-[#0E2024] border-white/10 text-white/70 hover:text-white hover:bg-white/5'
                      }`}
                  >
                    <span>{room.name}</span>
                    <span className="text-[10px] text-white/50 font-mono">({room.areaSqFt} sq.ft)</span>
                    {isApproved ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-400" title="Approved" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-amber-400/70" title="Pending Review" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Room Concept Header & Feedback Panel */}
            <div className="bg-[#0E2024] rounded-2xl border border-[#1F4E5A]/60 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#B8924A] font-semibold uppercase">
                  <span>Spatial Moodboard • {activeRoom.dimensions}</span>
                  <span>•</span>
                  <span>{activeRoom.areaSqFt} sq.ft</span>
                </div>
                <h2 className="font-serif text-2xl font-bold text-white mt-1">
                  {activeRoom.name}
                </h2>
                <p className="text-xs sm:text-sm text-white/70 mt-1 max-w-2xl leading-relaxed">
                  {activeRoom.styleSuggestion}
                </p>
              </div>

              {/* Room Approval & Taste Rating Action Cluster */}
              <div className="bg-[#071316] p-4 rounded-xl border border-white/10 flex flex-col gap-3 shrink-0">
                {/* Taste Alignment Indicator */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-white/60 mb-1">
                    <span>Taste Alignment:</span>
                    <span className="text-[#B8924A] font-bold">
                      {roomTasteRating[activeRoom.id] === 5
                        ? '100% Love it! Perfect Fit'
                        : roomTasteRating[activeRoom.id] === 4
                          ? '90% Strong Match'
                          : 'Minor tweaks requested'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRateTaste(activeRoom.id, star)}
                        className={`p-1 rounded hover:scale-110 transition-transform ${star <= (roomTasteRating[activeRoom.id] || 4)
                          ? 'text-[#B8924A]'
                          : 'text-white/20'
                          }`}
                        title={`Rate ${star}/5 stars`}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Approve / Disapprove Buttons */}
                <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => handleToggleRoomApproval(activeRoom.id, 'APPROVED')}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${roomApprovalStatus[activeRoom.id] === 'APPROVED'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white/5 hover:bg-white/10 text-white/70'
                      }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve Room ✓</span>
                  </button>

                  <button
                    onClick={() => handleToggleRoomApproval(activeRoom.id, 'REVISION_REQUESTED')}
                    className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${roomApprovalStatus[activeRoom.id] === 'REVISION_REQUESTED'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white/5 hover:bg-white/10 text-white/70'
                      }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Request Changes</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Moodboard Visual Collage Cards */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Curated Finishes &amp; Loose Furniture Selection
                </span>
                <span className="text-xs text-white/50">
                  {activeRoomItems.length} Key Elements Specified
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {activeRoomItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#0E2024] rounded-2xl border border-white/10 hover:border-[#B8924A]/40 overflow-hidden shadow-lg flex flex-col group transition-all"
                  >
                    {/* Item Image */}
                    <div className="relative h-56 w-full bg-[#071316] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2.5 left-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-black/70 backdrop-blur-sm text-[#B8924A] px-2 py-0.5 rounded-md border border-[#B8924A]/30">
                          {item.productCategory}
                        </span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif text-base font-bold text-white">
                          {item.name}
                        </h3>
                        <p className="text-xs text-white/60 mt-1 line-clamp-2">
                          {item.productComponent}
                        </p>
                        {item.designerNote && (
                          <div className="mt-2 text-[11px] text-[#B8924A] bg-[#B8924A]/10 p-2 rounded-lg border border-[#B8924A]/20">
                            <span className="font-bold">Designer Concept: </span>
                            {item.designerNote}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                        <div>
                          <span className="text-[10px] text-white/40 block">Specification Rate</span>
                          <span className="font-mono font-bold text-emerald-400">
                            ₹{item.materialRate}/{item.unit}
                          </span>
                        </div>
                        <button
                          onClick={() => showToast(`❤️ Marked "${item.name}" as loved!`)}
                          className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white flex items-center gap-1.5 transition-all text-xs"
                        >
                          <Heart className="w-3.5 h-3.5 text-rose-400" />
                          <span>Love Piece</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Architectural Swatch Card */}
                <div className="bg-[#0E2024] rounded-2xl border border-white/10 p-5 flex flex-col justify-between shadow-lg">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block mb-2">
                      Material &amp; Color Harmonization
                    </span>
                    <h3 className="font-serif text-base font-bold text-white mb-3">
                      Selected Surface Accents
                    </h3>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3 bg-[#071316] p-2.5 rounded-xl border border-white/5">
                        <div className="w-8 h-8 rounded-lg bg-[#B8924A] border border-white/20 shrink-0" />
                        <div>
                          <span className="text-xs font-bold text-white block">Imperial Warm Brass</span>
                          <span className="text-[10px] font-mono text-white/50">#B8924A • PVD Coating</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 bg-[#071316] p-2.5 rounded-xl border border-white/5">
                        <div className="w-8 h-8 rounded-lg bg-[#FAF7F2] border border-white/20 shrink-0" />
                        <div>
                          <span className="text-xs font-bold text-white block">Italian Statuario Honed</span>
                          <span className="text-[10px] font-mono text-white/50">#FAF7F2 • Bookmatched</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 bg-[#071316] p-2.5 rounded-xl border border-white/5">
                        <div className="w-8 h-8 rounded-lg bg-[#2A3538] border border-white/20 shrink-0" />
                        <div>
                          <span className="text-xs font-bold text-white block">Smoked Charcoal Oak</span>
                          <span className="text-[10px] font-mono text-white/50">#2A3538 • PU Matte Fluted</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/10 text-[11px] text-white/50">
                    All physical samples available for tactile inspection at Studio Varma Noida showroom.
                  </div>
                </div>
              </div>
            </div>

            {/* Client Comments & Feedback Thread */}
            <div className="bg-[#0E2024] rounded-2xl border border-[#1F4E5A]/50 p-6 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#B8924A]" />
                  <h3 className="font-serif text-base font-bold text-white">
                    Client &amp; Designer Collaboration Thread
                  </h3>
                </div>
                <span className="text-xs text-white/50">
                  {clientFeedbackList.length} Comments Recorded
                </span>
              </div>

              {/* Comments List */}
              <div className="space-y-3 mb-4 max-h-60 overflow-y-auto pr-1">
                {clientFeedbackList.map((fb) => {
                  const isClient = fb.authorRole === 'CLIENT';
                  return (
                    <div
                      key={fb.id}
                      className={`p-3 rounded-xl border text-xs ${isClient
                        ? 'bg-[#1F4E5A]/30 border-[#B8924A]/30'
                        : 'bg-[#071316] border-white/10'
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{fb.authorName}</span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${isClient
                              ? 'bg-[#B8924A]/20 text-[#B8924A]'
                              : 'bg-emerald-900/30 text-emerald-300'
                              }`}
                          >
                            {isClient ? 'Homeowner' : 'Studio Designer'}
                          </span>
                        </div>
                        <span className="text-[10px] text-white/40">{fb.timestamp}</span>
                      </div>
                      <p className="text-white/80 leading-relaxed">{fb.message}</p>
                    </div>
                  );
                })}
              </div>

              {/* Add Comment Input */}
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder={`Leave feedback or question on ${activeRoom.name}...`}
                  className="flex-1 bg-[#071316] border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-hidden focus:border-[#B8924A]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#B8924A] hover:bg-[#8E6E32] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: ITEMIZED TURNKEY BOQ & CLIENT DECISIONS                      */}
        {/* =================================================================== */}
        {activeTab === 'BOQ' && (
          <div className="space-y-6">
            {/* Financial Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#0E2024] p-4 rounded-2xl border border-white/10">
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider block">
                  Material Supply Cost
                </span>
                <span className="font-mono text-xl font-black text-white mt-1 block">
                  ₹{materialSupplySubtotal.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-white/40 mt-0.5 block">Action TESA, Blum, Statuario</span>
              </div>

              <div className="bg-[#0E2024] p-4 rounded-2xl border border-white/10">
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider block">
                  Artisanal Labour &amp; Fitting
                </span>
                <span className="font-mono text-xl font-black text-teal-300 mt-1 block">
                  ₹{labourInstallationSubtotal.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-white/40 mt-0.5 block">Diamond polish, Joinery assembly</span>
              </div>

              <div className="bg-[#0E2024] p-4 rounded-2xl border border-white/10">
                <span className="text-[10px] font-bold text-white/50 uppercase tracking-wider block">
                  Supervision &amp; Taxes (18%)
                </span>
                <span className="font-mono text-xl font-black text-amber-300 mt-1 block">
                  ₹{(studioSupervision + gstAmount).toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-white/40 mt-0.5 block">10% Studio PM + 18% GST</span>
              </div>

              <div className="bg-gradient-to-br from-[#1F4E5A] to-[#0E2024] p-4 rounded-2xl border border-[#B8924A]/40 shadow-lg">
                <span className="text-[10px] font-bold text-[#B8924A] uppercase tracking-wider block">
                  Total Turnkey Investment
                </span>
                <span className="font-mono text-xl font-black text-white mt-1 block">
                  ₹{grandTurnkeyTotal.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-emerald-300 mt-0.5 block">✓ Qualified within budget range</span>
              </div>
            </div>

            {/* Line Items Table with Client Decisions */}
            <div className="bg-[#0E2024] rounded-2xl border border-[#1F4E5A]/50 overflow-hidden shadow-xl">
              <div className="p-4 bg-[#071316] border-b border-white/10 flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-base font-bold text-white">
                    Itemized Specifications &amp; Client Approval Matrix
                  </h3>
                  <p className="text-xs text-white/50">
                    Approve each line item or request cost-effective alternatives directly.
                  </p>
                </div>
                <button
                  onClick={() => setIsSignOffModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approve Entire BOQ</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-white/40 uppercase text-[10px] tracking-wider bg-[#0A181B]">
                      <th className="py-3 px-4">Item &amp; Category</th>
                      <th className="py-3 px-4">Material Specification</th>
                      <th className="py-3 px-4">Quantity</th>
                      <th className="py-3 px-4 text-right">Supply Cost</th>
                      <th className="py-3 px-4 text-right">Labour Cost</th>
                      <th className="py-3 px-4 text-center">Client Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {INITIAL_MOODBOARD_ITEMS.map((item, idx) => {
                      const decision = lineItemDecisions[item.id] || {
                        itemId: item.id,
                        clientStatus: 'APPROVED',
                      };
                      const isApproved = decision.clientStatus === 'APPROVED';
                      const isAlternative = decision.clientStatus === 'REVISION_REQUESTED';

                      return (
                        <tr key={item.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-black/40 shrink-0 border border-white/10">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <span className="font-mono text-[10px] text-[#B8924A] block">
                                  ITM-0{idx + 1}
                                </span>
                                <span className="font-bold text-white block">{item.name}</span>
                                <span className="text-[10px] text-white/40">{item.mainCategory}</span>
                              </div>
                            </div>
                          </td>

                          <td className="py-3 px-4 max-w-xs">
                            <span className="text-white/80 block line-clamp-2">{item.productComponent}</span>
                            <span className="text-[10px] text-white/40 block mt-0.5">{item.serviceComponent}</span>
                          </td>

                          <td className="py-3 px-4 font-mono">
                            <span className="font-bold text-white">{item.quantity}</span> {item.unit}
                          </td>

                          <td className="py-3 px-4 text-right font-mono text-white/90">
                            ₹{(item.materialRate * item.quantity).toLocaleString('en-IN')}
                          </td>

                          <td className="py-3 px-4 text-right font-mono text-white/70">
                            ₹{(item.labourRate * item.quantity).toLocaleString('en-IN')}
                          </td>

                          <td className="py-3 px-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleItemDecision(item.id, 'APPROVED')}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${isApproved
                                  ? 'bg-emerald-800 text-white'
                                  : 'bg-white/5 hover:bg-white/10 text-white/60'
                                  }`}
                                title="Approve Line Item"
                              >
                                <Check className="w-3 h-3" />
                                <span>Approved</span>
                              </button>

                              <button
                                onClick={() => handleItemDecision(item.id, 'REVISION_REQUESTED')}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${isAlternative
                                  ? 'bg-amber-800 text-white'
                                  : 'bg-white/5 hover:bg-white/10 text-white/60'
                                  }`}
                                title="Request Cheaper / Alternate Specification"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Alternate</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Turnkey Milestone Schedule Box */}
            <div className="bg-[#0E2024] p-5 rounded-2xl border border-white/10">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block mb-2">
                Escrow &amp; Milestone Payment Structure
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#071316] p-3 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>1. Mobilization Advance</span>
                    <span className="text-[#B8924A]">30%</span>
                  </div>
                  <div className="font-mono text-base font-black text-white mt-1">₹5,50,557</div>
                  <p className="text-[10px] text-white/40 mt-1">
                    Triggers factory raw material procurement (Action TESA board, Blum hardware).
                  </p>
                </div>

                <div className="bg-[#071316] p-3 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>2. Mid-Execution Milestone</span>
                    <span className="text-teal-400">40%</span>
                  </div>
                  <div className="font-mono text-base font-black text-white mt-1">₹7,34,076</div>
                  <p className="text-[10px] text-white/40 mt-1">
                    Released upon false ceiling completion, marble laying &amp; joinery carcass dispatch.
                  </p>
                </div>

                <div className="bg-[#071316] p-3 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span>3. Final Snagging Handover</span>
                    <span className="text-emerald-400">30%</span>
                  </div>
                  <div className="font-mono text-base font-black text-white mt-1">₹5,50,557</div>
                  <p className="text-[10px] text-white/40 mt-1">
                    Final release after joint defect snagging inspection and deep site cleaning.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ===================================================================== */}
      {/* 4. DIGITAL SIGN-OFF MODAL                                             */}
      {/* ===================================================================== */}
      {isSignOffModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E2024] border border-[#B8924A] rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <h3 className="font-serif text-lg font-bold text-white">
                  Formal Proposal Sign-Off
                </h3>
              </div>
              <button
                onClick={() => setIsSignOffModalOpen(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-white/70 leading-relaxed mb-4">
              By confirming sign-off, you approve the curated moodboard palettes and the itemized BOQ total of{' '}
              <strong className="text-emerald-400 font-mono">₹{grandTurnkeyTotal.toLocaleString('en-IN')}</strong> for{' '}
              <strong className="text-white">{studioState.project.name}</strong>.
            </p>

            <div className="bg-[#071316] p-3 rounded-xl border border-white/10 text-xs space-y-2 mb-4">
              <div className="flex items-center justify-between text-white/60">
                <span>Signatory:</span>
                <span className="text-white font-bold">{clientAuthorName}</span>
              </div>
              <div className="flex items-center justify-between text-white/60">
                <span>Practicing Studio:</span>
                <span className="text-white font-bold">Studio Varma Spatial Architecture</span>
              </div>
              <div className="flex items-center justify-between text-white/60">
                <span>Scope:</span>
                <span className="text-[#B8924A] font-medium">Turnkey Interior Architecture &amp; Precision Joinery</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setIsSignOffModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white/60 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSignOff}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Digital Sign-Off</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* FOOTER                                                                */}
      {/* ===================================================================== */}
      <footer className="border-t border-[#1F4E5A] bg-[#0A181B] px-4 sm:px-8 py-4 text-center text-xs text-white/40 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-[#1F4E5A] text-[#B8924A] flex items-center justify-center font-serif font-bold text-xs">
            P
          </div>
          <span>PIQQE Client Portal • Powered by Studio Varma Spatial Architecture</span>
        </div>
        <div className="text-[11px] text-white/50">
          All CAD drawings, material swatches &amp; BOQ calculations are legally binding upon digital sign-off.
        </div>
      </footer>
    </div>
  );
}
