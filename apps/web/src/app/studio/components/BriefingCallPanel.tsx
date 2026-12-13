'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  BriefingCallData,
  BriefingPanelTab,
  CHECKLIST_GROUPS,
  COLOR_PALETTE_PRESETS,
  DESIGN_STYLE_OPTIONS,
  GeneratedMomEntry,
  HandoverChecklistState,
  LIVE_CALL_QUICK_TAGS,
  STUDIO_DESIGNER_ROSTER,
} from '../briefing-types';
import { DesignRoom } from '../types';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Copy,
  FileText,
  FolderOpen,
  Layers,
  Mail,
  Palette,
  Pause,
  Phone,
  PhoneCall,
  Play,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';

interface BriefingCallPanelProps {
  data: BriefingCallData;
  rooms: DesignRoom[];
  isCollapsed: boolean;
  onToggleCollapse: (collapsed: boolean) => void;
  panelWidth: number;
  onStartResize: (e: React.MouseEvent) => void;
  onUpdateData: (updater: (prev: BriefingCallData) => BriefingCallData) => void;
  onSyncToStudio: (data: BriefingCallData) => void;
  onSmartSyncScopes: (data: BriefingCallData) => void;
  onGenerateAndSendMom: (mom: GeneratedMomEntry, channel: 'CLIENT' | 'INTERNAL') => void;
  onCompleteHandoverToMoodboard: () => void;
  onNotify: (msg: string) => void;
}

export default function BriefingCallPanel({
  data,
  rooms,
  isCollapsed,
  onToggleCollapse,
  panelWidth,
  onStartResize,
  onUpdateData,
  onSyncToStudio,
  onSmartSyncScopes,
  onGenerateAndSendMom,
  onCompleteHandoverToMoodboard,
  onNotify,
}: BriefingCallPanelProps) {
  const [activeTab, setActiveTab] = useState<BriefingPanelTab>('PROJECT');
  const [isCallTimerRunning, setIsCallTimerRunning] = useState<boolean>(false);
  const docUploadRef = useRef<HTMLInputElement | null>(null);
  const [docUploadCategory, setDocUploadCategory] = useState<'FLOOR_PLAN' | 'SITE_PHOTO' | 'INSPIRATION'>('SITE_PHOTO');

  // Live Call Timer Ticker
  useEffect(() => {
    if (!isCallTimerRunning) return;
    const interval = setInterval(() => {
      onUpdateData((prev) => ({
        ...prev,
        callDurationSeconds: prev.callDurationSeconds + 1,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [isCallTimerRunning, onUpdateData]);

  // Format Call Timer mm:ss
  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // Checklist completion computation
  const checklistKeys = Object.keys(data.checklist) as (keyof HandoverChecklistState)[];
  const checkedCount = checklistKeys.filter((k) => data.checklist[k]).length;
  const checklistPercent = Math.round((checkedCount / checklistKeys.length) * 100);

  // Smart Budget Feasibility Meter (2026 Turnkey Market Benchmark)
  const totalBudgetInr = Math.max(0, data.estimatedBudgetLakhs) * 100000;
  const safeArea = Math.max(1, data.carpetAreaSqFt || 1);
  const ratePerSqFt = Math.round(totalBudgetInr / safeArea);
  const budgetTier =
    ratePerSqFt >= 2800
      ? {
          label: 'Bespoke Ultra-Luxury Tier',
          color: 'text-amber-300 border-[#B8924A]/40 bg-[#B8924A]/15',
          advice: 'Supports Imported Marble, Fluted Veneers, KNX Automation & Custom Seating.',
        }
      : ratePerSqFt >= 1750
        ? {
            label: 'Signature Turnkey Tier',
            color: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/50',
            advice: 'Optimal for HDHMR Acrylic Millwork, Quartz Counters & Hybrid Lighting.',
          }
        : {
            label: 'Value Essential Tier',
            color: 'text-sky-300 border-sky-500/40 bg-sky-950/50',
            advice: 'Best suited for Laminate Millwork & Vitrified Tiles. Flag if Marble requested.',
          };

  const hasMarbleMaterialConflict =
    ratePerSqFt < 1850 &&
    data.materialPreferences.toLowerCase().includes('marble');

  // Helper to update single field
  const setField = <K extends keyof BriefingCallData>(key: K, value: BriefingCallData[K]) => {
    onUpdateData((prev) => ({
      ...prev,
      [key]: value,
      lastSavedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
  };

  // Helper to toggle checklist item
  const toggleChecklist = (key: keyof HandoverChecklistState) => {
    onUpdateData((prev) => ({
      ...prev,
      checklist: {
        ...prev.checklist,
        [key]: !prev.checklist[key],
      },
      lastSavedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
  };

  // Smart Auto-Verify Checklist based on filled form fields
  const handleAutoVerifyChecklist = () => {
    onUpdateData((prev) => {
      const nextChecklist: HandoverChecklistState = {
        ...prev.checklist,
        clientInfoComplete: Boolean(prev.clientName.trim() && prev.clientPhone.trim()),
        budgetRangeConfirmed: prev.estimatedBudgetLakhs > 0,
        projectTimelineAgreed: prev.targetDays > 0,
        projectScopeDocumented: prev.priorityRoomIds.length > 0,
        designBriefFinalized: prev.briefStatus === 'FINALIZED' || prev.designStyles.length > 0,
        stylePreferencesSet: prev.designStyles.length > 0,
        materialPreferencesSet: prev.materialPreferences.trim().length > 5,
        functionalRequirementsSet: Boolean(prev.lightingAutomationTier && prev.vastuCompliance),
        familyDetailsComplete: Boolean(prev.familyMembersCount.trim() && prev.ageGroups.trim()),
        lifestylePatternsDocumented: Boolean(prev.entertainingFrequency && prev.cookingHabits),
        preferencesCaptured: Boolean(prev.maintenanceLevel && prev.budgetFlexibility),
        specialRequirementsNoted: prev.specialRequirements.trim().length > 3,
        momCreated: prev.generatedMoms.length > 0,
        moodboardsUploaded: prev.referenceLinks.trim().length > 3 || prev.attachedDocs.some((d) => d.category === 'INSPIRATION'),
        siteConstraintsNoted: Boolean(prev.possessionStatus && prev.cityLocality.trim()),
        designerAssigned: Boolean(prev.assignedDesigner),
        clientApprovalOnBrief: prev.briefStatus === 'FINALIZED',
        budgetApprovalReceived: prev.estimatedBudgetLakhs > 0 && prev.budgetFlexibility !== '',
        readyForBoqGeneration: prev.briefStatus === 'FINALIZED' && prev.priorityRoomIds.length > 0,
      };
      return {
        ...prev,
        checklist: nextChecklist,
        lastSavedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
    });
    onNotify('Checklist auto-verified from live briefing inputs!');
  };

  // Build formatted MOM entry from current form state
  const createMomObject = (): GeneratedMomEntry => {
    const version = `MOM v1.${data.generatedMoms.length}`;
    const priorityNames = rooms
      .filter((r) => data.priorityRoomIds.includes(r.id))
      .map((r) => r.name);

    const highlights = [
      `Config & Area: ${data.configuration} • ${data.carpetAreaSqFt} sq.ft (${data.possessionStatus})`,
      `Target Budget: ₹${data.estimatedBudgetLakhs}L (~₹${ratePerSqFt.toLocaleString('en-IN')}/sq.ft) • Timeline: ${data.targetDays} Days`,
      `Styles & Palette: ${data.designStyles.join(', ') || 'TBD'} (${data.colorPaletteTone})`,
      `Key Materials: ${data.materialPreferences.slice(0, 95)}${data.materialPreferences.length > 95 ? '...' : ''}`,
      `Lifestyle: ${data.familyMembersCount}, ${data.cookingHabits}${data.workFromHome ? `, ${data.wfhWorkstations} WFH Desks` : ''}`,
      `Priority Rooms: ${priorityNames.join(', ') || 'All Spaces'}`,
    ];

    const summaryText =
      `📋 *CLIENT BRIEFING CALL MOM (${version})*\n` +
      `Project: ${data.clientName} • ${data.cityLocality}\n` +
      `Lead Designer: ${data.assignedDesigner}\n` +
      `Call Duration: ${formatDuration(data.callDurationSeconds)}\n\n` +
      highlights.map((h) => `• ${h}`).join('\n') +
      (data.specialRequirements ? `\n\n✨ Special Notes: ${data.specialRequirements}` : '');

    return {
      id: 'mom_' + Math.random().toString(36).substring(2, 9),
      version,
      createdAt: new Date().toLocaleString([], {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      durationLabel: formatDuration(data.callDurationSeconds),
      attendees: `${data.clientName} & ${data.assignedDesigner}`,
      summaryText,
      highlights,
    };
  };

  const handleGenerateMom = (sendChannel?: 'CLIENT' | 'INTERNAL') => {
    const mom = createMomObject();
    onUpdateData((prev) => ({
      ...prev,
      presalesStage: Math.max(prev.presalesStage, 3),
      generatedMoms: [mom, ...prev.generatedMoms],
      checklist: {
        ...prev.checklist,
        momCreated: true,
      },
      lastSavedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));

    if (sendChannel) {
      onGenerateAndSendMom(mom, sendChannel);
    } else {
      onNotify(`Generated ${mom.version} from live briefing call!`);
    }
  };

  // Document Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const newDoc = {
      id: 'doc_' + Math.random().toString(36).substring(2, 9),
      name: file.name,
      category: docUploadCategory,
      sizeLabel: sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`,
      uploadedAt: 'Just now',
    };
    onUpdateData((prev) => ({
      ...prev,
      attachedDocs: [newDoc, ...prev.attachedDocs],
      lastSavedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }));
    onNotify(`Attached ${file.name} to Presales Docs!`);
    e.target.value = '';
  };

  // Collapsed Mini Dock (Mirrors Left Panel Collapsed State)
  if (isCollapsed) {
    return (
      <aside className="w-12 bg-[#0E2024] border-l border-[#1F4E5A] flex flex-col items-center py-3 shrink-0 select-none z-20">
        <button
          onClick={() => onToggleCollapse(false)}
          className="p-2 rounded-xl bg-[#1F4E5A]/70 hover:bg-[#1F4E5A] text-[#B8924A] hover:text-white transition-all shadow-xs cursor-pointer"
          title="Expand Client Briefing Call Panel"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="mt-5 flex flex-col items-center gap-3">
          <button
            onClick={() => {
              onToggleCollapse(false);
              setIsCallTimerRunning((r) => !r);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              isCallTimerRunning
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 animate-pulse'
                : 'bg-white/5 border-white/15 text-[#B8924A] hover:bg-white/10'
            }`}
            title="Live Briefing Call"
          >
            <PhoneCall className="w-3.5 h-3.5" />
          </button>

          <span
            className="text-[10px] font-mono font-bold text-emerald-400 bg-black/40 px-1.5 py-0.5 rounded border border-emerald-500/30"
            title="Handover Readiness"
          >
            {checklistPercent}%
          </span>

          <div className="[writing-mode:vertical-rl] text-[10px] font-mono uppercase tracking-widest text-white/40 py-2">
            Briefing Call
          </div>
        </div>
      </aside>
    );
  }

  return (
    <aside
      style={{ width: `${panelWidth}px` }}
      className="bg-[#0E2024] border-l border-[#1F4E5A] flex flex-col shrink-0 relative z-20 overflow-hidden"
    >
      {/* Draggable Resizer Handle on left border */}
      <div
        onMouseDown={onStartResize}
        className="absolute top-0 left-0 bottom-0 w-2 cursor-col-resize hover:bg-[#B8924A]/60 active:bg-[#B8924A] transition-colors z-30 group flex items-center justify-center"
        title="Drag to resize Briefing Call panel"
      >
        <div className="w-0.5 h-8 bg-white/20 group-hover:bg-[#B8924A] rounded-full" />
      </div>

      {/* =================================================================== */}
      {/* TOP HEADER: LIVE BRIEFING CALL STATUS, TIMER & PRESALES PROGRESS    */}
      {/* =================================================================== */}
      <div className="p-3.5 border-b border-[#1F4E5A] bg-[#091518] space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
                isCallTimerRunning
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[#1F4E5A]/60 border-[#B8924A]/40 text-[#B8924A]'
              }`}
            >
              <PhoneCall className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A]">
                  Briefing Call Form
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                  Stage {data.presalesStage}/6
                </span>
              </div>
              <p className="text-[11px] text-white/60 truncate">
                {data.clientName || 'Client Consultation'} • Saved {data.lastSavedAt}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Live Call Timer Pill */}
            <button
              onClick={() => {
                const next = !isCallTimerRunning;
                setIsCallTimerRunning(next);
                setField('callStatus', next ? 'IN_CALL' : 'COMPLETED');
                onNotify(next ? 'Live Call Timer started' : 'Call Timer paused');
              }}
              className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold flex items-center gap-1 border transition-all cursor-pointer ${
                isCallTimerRunning
                  ? 'bg-rose-950/70 border-rose-500/50 text-rose-200'
                  : 'bg-[#1F4E5A]/60 border-white/15 text-emerald-300 hover:bg-[#1F4E5A]'
              }`}
              title={isCallTimerRunning ? 'Pause call timer' : 'Start live call timer'}
            >
              {isCallTimerRunning ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
                  <Pause className="w-2.5 h-2.5" />
                </>
              ) : (
                <Play className="w-2.5 h-2.5" />
              )}
              <span>{formatDuration(data.callDurationSeconds)}</span>
            </button>

            <button
              onClick={() => onToggleCollapse(true)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-[#B8924A] transition-all cursor-pointer"
              title="Minimize Briefing Panel"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Presales Handover Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-white/60">
              Handover Readiness ({checkedCount}/{checklistKeys.length})
            </span>
            <span
              className={`font-mono font-bold ${
                checklistPercent >= 80 ? 'text-emerald-400' : 'text-[#B8924A]'
              }`}
            >
              {checklistPercent}% {checklistPercent >= 80 ? '• BOQ Ready ✓' : '• Min 80% gate'}
            </span>
          </div>
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                checklistPercent >= 80
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : 'bg-gradient-to-r from-[#B8924A] to-amber-300'
              }`}
              style={{ width: `${checklistPercent}%` }}
            />
          </div>
        </div>

        {/* 5-Tab Navigation Pill Strip (Mirrors Presales Management Tabs) */}
        <div className="grid grid-cols-5 gap-1 bg-black/40 p-1 rounded-xl border border-white/10">
          {(
            [
              { id: 'PROJECT', label: 'Project', icon: Building2 },
              { id: 'BRIEF', label: 'Brief', icon: Palette },
              { id: 'LIFESTYLE', label: 'Profile', icon: Users },
              { id: 'CHECKLIST', label: 'Gate', icon: ClipboardCheck },
              { id: 'DOCS', label: 'MOM', icon: FileText },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`py-1.5 px-1 rounded-lg text-[10px] font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1F4E5A] text-white border border-[#B8924A]/50 shadow-xs'
                    : 'text-white/55 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#B8924A]' : ''}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =================================================================== */}
      {/* SCROLLABLE FORM BODY                                                */}
      {/* =================================================================== */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* ----------------------------------------------------------------- */}
        {/* TAB 1: PRESALES WORKFLOW + PROJECT DETAILS + SMART BUDGET METER   */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'PROJECT' && (
          <div className="space-y-4">
            {/* Stage 1 & 2: Designer Allocation & Briefing Call Status */}
            <div className="p-3 rounded-xl bg-[#091518] border border-[#1F4E5A] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A]">
                  1. Workflow &amp; Designer Allocation
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#1F4E5A] text-teal-200 font-mono">
                  {data.callStatus.replace('_', ' ')}
                </span>
              </div>

              <div>
                <label className="text-[10px] text-white/60 block mb-1">Assigned Lead Designer</label>
                <select
                  value={data.assignedDesigner}
                  onChange={(e) => {
                    setField('assignedDesigner', e.target.value);
                    onUpdateData((prev) => ({
                      ...prev,
                      checklist: { ...prev.checklist, designerAssigned: true },
                    }));
                  }}
                  className="w-full bg-[#0E2024] text-white text-xs rounded-lg px-2.5 py-2 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                >
                  {STUDIO_DESIGNER_ROSTER.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Call Stage</label>
                  <select
                    value={data.callType}
                    onChange={(e) => setField('callType', e.target.value as BriefingCallData['callType'])}
                    className="w-full bg-[#0E2024] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="DISCOVERY_CALL_1">Discovery Call #1</option>
                    <option value="DESIGN_BRIEF_SYNC">Design Brief Sync</option>
                    <option value="SITE_WALKTHROUGH">Site Measurement Call</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Workflow Stage</label>
                  <select
                    value={data.presalesStage}
                    onChange={(e) => setField('presalesStage', Number(e.target.value))}
                    className="w-full bg-[#0E2024] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value={1}>1. Designer Allocation</option>
                    <option value={2}>2. Client Briefing Call</option>
                    <option value={3}>3. Meeting Minutes (MOM)</option>
                    <option value={4}>4. Moodboard Creation</option>
                    <option value={5}>5. BOQ &amp; Quotation</option>
                    <option value={6}>6. Booking Advance</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Client & Co-Owner Contact Details */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                2. Client &amp; Stakeholder Contact
              </span>

              <div>
                <label className="text-[10px] text-white/60 flex items-center gap-1 mb-1">
                  <User className="w-3 h-3 text-[#B8924A]" /> Primary Client Name
                </label>
                <input
                  type="text"
                  value={data.clientName}
                  onChange={(e) => setField('clientName', e.target.value)}
                  placeholder="e.g. Rajeev Bhalla"
                  className="w-full bg-[#091518] text-white text-xs rounded-lg px-2.5 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 flex items-center gap-1 mb-1">
                    <Phone className="w-3 h-3 text-emerald-400" /> Phone
                  </label>
                  <input
                    type="text"
                    value={data.clientPhone}
                    onChange={(e) => setField('clientPhone', e.target.value)}
                    placeholder="+91 98..."
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/60 flex items-center gap-1 mb-1">
                    <Mail className="w-3 h-3 text-sky-400" /> Email
                  </label>
                  <input
                    type="email"
                    value={data.clientEmail}
                    onChange={(e) => setField('clientEmail', e.target.value)}
                    placeholder="client@email.com"
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-white/60 block mb-1">
                  Co-Decision Maker (Spouse / Partner)
                </label>
                <input
                  type="text"
                  value={data.secondaryDecisionMaker}
                  onChange={(e) => setField('secondaryDecisionMaker', e.target.value)}
                  placeholder="e.g. Ananya Malhotra (Final Finishes)"
                  className="w-full bg-[#091518] text-white text-xs rounded-lg px-2.5 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                />
              </div>
            </div>

            {/* Property Configuration, Budget, Area & Possession */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                3. Property Specs, Budget &amp; Site Readiness
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Project Type</label>
                  <select
                    value={data.projectType}
                    onChange={(e) =>
                      setField('projectType', e.target.value as BriefingCallData['projectType'])
                    }
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Hospitality / Retail">Hospitality / Retail</option>
                    <option value="Renovation">Turnkey Renovation</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Configuration</label>
                  <input
                    type="text"
                    value={data.configuration}
                    onChange={(e) => setField('configuration', e.target.value)}
                    placeholder="e.g. 3 BHK / Villa"
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Budget (₹ Lakhs)</label>
                  <input
                    type="number"
                    min={1}
                    value={data.estimatedBudgetLakhs}
                    onChange={(e) => setField('estimatedBudgetLakhs', Number(e.target.value) || 0)}
                    className="w-full bg-[#091518] text-emerald-300 font-mono font-bold text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Area (sq.ft)</label>
                  <input
                    type="number"
                    min={100}
                    value={data.carpetAreaSqFt}
                    onChange={(e) => setField('carpetAreaSqFt', Number(e.target.value) || 100)}
                    className="w-full bg-[#091518] text-white font-mono text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Target Days</label>
                  <input
                    type="number"
                    min={15}
                    value={data.targetDays}
                    onChange={(e) => setField('targetDays', Number(e.target.value) || 45)}
                    className="w-full bg-[#091518] text-white font-mono text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Site Condition (2026)</label>
                  <select
                    value={data.possessionStatus}
                    onChange={(e) =>
                      setField(
                        'possessionStatus',
                        e.target.value as BriefingCallData['possessionStatus']
                      )
                    }
                    className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="Bare Shell">Bare Shell</option>
                    <option value="Builder Finish">Builder Finish</option>
                    <option value="Ready for Interior Fit-out">Ready for Fit-out</option>
                    <option value="Occupied Renovation">Occupied Renovation</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">City / Locality</label>
                  <input
                    type="text"
                    value={data.cityLocality}
                    onChange={(e) => setField('cityLocality', e.target.value)}
                    placeholder="Gurgaon / Noida"
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Smart 2026 Per-Sq.Ft Feasibility Indicator */}
              <div className={`p-2.5 rounded-xl border text-[11px] space-y-1 ${budgetTier.color}`}>
                <div className="flex items-center justify-between font-bold">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    {budgetTier.label}
                  </span>
                  <span className="font-mono">₹{ratePerSqFt.toLocaleString('en-IN')}/sq.ft</span>
                </div>
                <p className="text-[10px] opacity-85 leading-snug">{budgetTier.advice}</p>
                {hasMarbleMaterialConflict && (
                  <div className="flex items-start gap-1.5 text-[10px] text-amber-200 bg-black/30 p-1.5 rounded-lg mt-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                    <span>
                      Material note mentions Marble, while target is ₹{ratePerSqFt}/sq.ft. Discuss engineered quartz alternatives during call.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Sync Button */}
            <button
              onClick={() => onSyncToStudio(data)}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#B8924A] to-[#8E6E32] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Sync Project Details to Studio Header &amp; BOQ</span>
            </button>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* TAB 2: DESIGN BRIEF FINALIZATION (STYLE, COLORS, MATERIALS, SMART) */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'BRIEF' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-[#B8924A]" />
                  <span>Design Brief Finalization</span>
                </h3>
                <p className="text-[10px] text-white/55">
                  Capture aesthetic &amp; technical specs before BOQ
                </p>
              </div>
              <span
                className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                  data.briefStatus === 'FINALIZED'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-200 border-amber-500/40'
                }`}
              >
                {data.briefStatus}
              </span>
            </div>

            {/* Multi-select Design Styles */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                Style Preferences (Select Multiple)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DESIGN_STYLE_OPTIONS.map((style) => {
                  const isSel = data.designStyles.includes(style);
                  return (
                    <button
                      key={style}
                      onClick={() => {
                        const next = isSel
                          ? data.designStyles.filter((s) => s !== style)
                          : [...data.designStyles, style];
                        setField('designStyles', next);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                        isSel
                          ? 'bg-[#1F4E5A] border-[#B8924A] text-white shadow-xs'
                          : 'bg-white/5 border-white/10 text-white/65 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {isSel ? '✓ ' : '+ '}
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Palette Presets & Description */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                Color Palette Preferences
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {COLOR_PALETTE_PRESETS.map((preset) => {
                  const active = data.colorPaletteTone === preset.name;
                  return (
                    <button
                      key={preset.name}
                      onClick={() => setField('colorPaletteTone', preset.name)}
                      className={`p-2 rounded-lg border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#132F36] border-[#B8924A] text-white'
                          : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1 mb-1">
                        {preset.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-3.5 h-3.5 rounded-full border border-white/25"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-medium block truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
              <textarea
                rows={2}
                value={data.colorPaletteNotes}
                onChange={(e) => setField('colorPaletteNotes', e.target.value)}
                placeholder="Describe preferred colors, wall tones, and metal accents..."
                className="w-full bg-[#091518] text-white text-xs rounded-lg p-2 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
              />
            </div>

            {/* Material Preferences */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 block mb-1">
                Material Preferences (Wood, Stone, Metals, Fabrics)
              </label>
              <textarea
                rows={2}
                value={data.materialPreferences}
                onChange={(e) => setField('materialPreferences', e.target.value)}
                placeholder="Preferred wood veneers, marble/quartz, brass, bouclé..."
                className="w-full bg-[#091518] text-white text-xs rounded-lg p-2 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
              />
            </div>

            {/* 2026 Smart Home, Lighting, Vastu & Sustainability */}
            <div className="p-2.5 rounded-xl bg-black/30 border border-white/10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                2026 Smart Tech, Vastu &amp; Wellness
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Lighting &amp; Automation</label>
                  <select
                    value={data.lightingAutomationTier}
                    onChange={(e) =>
                      setField(
                        'lightingAutomationTier',
                        e.target.value as BriefingCallData['lightingAutomationTier']
                      )
                    }
                    className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="Standard Architectural Lighting">Standard Architectural</option>
                    <option value="Hybrid Smart Dimmers & Magnetic Tracks">Smart Magnetic + Dimmers</option>
                    <option value="Full KNX / Lutron Scene Automation">Full KNX / Lutron Scenes</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Vastu Compliance</label>
                  <select
                    value={data.vastuCompliance}
                    onChange={(e) =>
                      setField(
                        'vastuCompliance',
                        e.target.value as BriefingCallData['vastuCompliance']
                      )
                    }
                    className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="Not Required">Not Required</option>
                    <option value="Basic Directional Alignment">Basic Directional</option>
                    <option value="Strict Vastu Compliance">Strict Vastu</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-[11px] text-white/80 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={data.sustainabilityLowVoc}
                  onChange={(e) => setField('sustainabilityLowVoc', e.target.checked)}
                  className="accent-[#B8924A] rounded"
                />
                <span>Eco-conscious Low-VOC paints &amp; E0 formaldehyde boards</span>
              </label>
            </div>

            {/* Live Call Quick-Tap Tags + Special Requirements */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                  Special Design Requirements
                </label>
                <span className="text-[9px] text-[#B8924A]">1-Tap Call Notes</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {LIVE_CALL_QUICK_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => {
                      const sep = data.specialRequirements.trim() ? ', ' : '';
                      if (!data.specialRequirements.includes(tag)) {
                        setField('specialRequirements', `${data.specialRequirements.trim()}${sep}${tag}`);
                      }
                    }}
                    className="px-2 py-0.5 rounded-md bg-white/5 hover:bg-[#1F4E5A] border border-white/10 text-[10px] text-white/75 hover:text-white transition-all cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
              <textarea
                rows={2}
                value={data.specialRequirements}
                onChange={(e) => setField('specialRequirements', e.target.value)}
                placeholder="Any special design needs, accessibility, Pooja niche, bar unit..."
                className="w-full bg-[#091518] text-white text-xs rounded-lg p-2 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
              />
            </div>

            {/* Reference Links / Inspiration */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 block mb-1">
                Reference Images / Inspiration Links
              </label>
              <textarea
                rows={2}
                value={data.referenceLinks}
                onChange={(e) => setField('referenceLinks', e.target.value)}
                placeholder="Paste Pinterest / Instagram inspiration links or notes..."
                className="w-full bg-[#091518] text-white text-xs rounded-lg p-2 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
              />
            </div>

            {/* Brief Actions */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => {
                  setField('briefStatus', 'DRAFT');
                  onSyncToStudio(data);
                }}
                className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white/85 cursor-pointer"
              >
                Save Brief Draft
              </button>
              <button
                onClick={() => {
                  const updated = { ...data, briefStatus: 'FINALIZED' as const };
                  onUpdateData((prev) => ({
                    ...prev,
                    briefStatus: 'FINALIZED',
                    presalesStage: Math.max(prev.presalesStage, 3),
                    checklist: {
                      ...prev.checklist,
                      designBriefFinalized: true,
                      stylePreferencesSet: prev.designStyles.length > 0,
                      materialPreferencesSet: prev.materialPreferences.trim().length > 0,
                    },
                  }));
                  onSyncToStudio(updated);
                  onNotify('✓ Design Brief Finalized & Checklist Updated!');
                }}
                className="py-2 px-3 rounded-xl bg-gradient-to-r from-[#1F4E5A] to-emerald-700 hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                <span>Finalize Brief</span>
              </button>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* TAB 3: CLIENT PROFILE & LIFESTYLE DOCUMENTATION                   */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'LIFESTYLE' && (
          <div className="space-y-3.5">
            <div>
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#B8924A]" />
                <span>Client Profile &amp; Lifestyle</span>
              </h3>
              <p className="text-[10px] text-white/55">
                Family dynamics, daily routines &amp; priority spaces for accurate BOQ
              </p>
            </div>

            {/* Family Details */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                Family Details
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Family Members</label>
                  <input
                    type="text"
                    value={data.familyMembersCount}
                    onChange={(e) => setField('familyMembersCount', e.target.value)}
                    placeholder="e.g. 4 members"
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Age Groups</label>
                  <input
                    type="text"
                    value={data.ageGroups}
                    onChange={(e) => setField('ageGroups', e.target.value)}
                    placeholder="e.g. 2 Adults, 2 Kids"
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Occupations</label>
                  <input
                    type="text"
                    value={data.occupations}
                    onChange={(e) => setField('occupations', e.target.value)}
                    placeholder="e.g. IT Founder, Doctor"
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Pets</label>
                  <input
                    type="text"
                    value={data.pets}
                    onChange={(e) => setField('pets', e.target.value)}
                    placeholder="e.g. 1 dog, 2 cats"
                    className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Lifestyle Patterns */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                Lifestyle Patterns
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Entertaining</label>
                  <select
                    value={data.entertainingFrequency}
                    onChange={(e) => setField('entertainingFrequency', e.target.value)}
                    className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="Rarely / Intimate">Rarely / Intimate</option>
                    <option value="Monthly Gatherings">Monthly Gatherings</option>
                    <option value="Weekly Hosting & Parties">Weekly Hosting</option>
                    <option value="Formal Executive Hosting">Formal Executive</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Cooking Habits</label>
                  <select
                    value={data.cookingHabits}
                    onChange={(e) => setField('cookingHabits', e.target.value)}
                    className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="Light / Minimal Prep">Light / Minimal</option>
                    <option value="Daily Indian Home Cooking + Baking">Daily Indian + Baking</option>
                    <option value="Gourmet / Heavy Multi-Cuisine">Heavy Multi-Cuisine</option>
                    <option value="Separate Wet & Dry Kitchen">Wet &amp; Dry Kitchen</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between bg-[#091518] p-2 rounded-lg border border-white/10">
                <label className="flex items-center gap-2 text-xs text-white/85 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.workFromHome}
                    onChange={(e) => setField('workFromHome', e.target.checked)}
                    className="accent-[#B8924A]"
                  />
                  <span>Work From Home Requirements</span>
                </label>
                {data.workFromHome && (
                  <div className="flex items-center gap-1 text-[11px]">
                    <span className="text-white/50">Desks:</span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={data.wfhWorkstations}
                      onChange={(e) => setField('wfhWorkstations', Number(e.target.value) || 1)}
                      className="w-11 bg-[#0E2024] text-center font-mono text-[#B8924A] rounded px-1 py-0.5 border border-white/15"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] text-white/60 block mb-1">Hobby / Special Spaces</label>
                <input
                  type="text"
                  value={data.hobbySpaces}
                  onChange={(e) => setField('hobbySpaces', e.target.value)}
                  placeholder="e.g. Art studio, Gym area, Music room"
                  className="w-full bg-[#091518] text-white text-xs rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/60 block mb-1">Storage Needs</label>
                <textarea
                  rows={2}
                  value={data.storageNeeds}
                  onChange={(e) => setField('storageNeeds', e.target.value)}
                  placeholder="Specific storage requirements (wardrobes, shoes, crockery)..."
                  className="w-full bg-[#091518] text-white text-xs rounded-lg p-2 border border-white/15 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Preferences & Priority Rooms */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                Execution Preferences &amp; Priority Rooms
              </span>
              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="text-[10px] text-white/60 block mb-1">Maintenance Level</label>
                  <select
                    value={data.maintenanceLevel}
                    onChange={(e) => setField('maintenanceLevel', e.target.value)}
                    className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                  >
                    <option value="Ultra-Low Maintenance (Laminates/Quartz)">
                      Ultra-Low Maintenance (Laminates / Quartz)
                    </option>
                    <option value="Balanced Luxury (Veneer + Acrylic)">
                      Balanced Luxury (Veneer + Matte Acrylic)
                    </option>
                    <option value="High-Touch Artisanal (Natural Marble/Brass)">
                      High-Touch Artisanal (Natural Marble / Brass)
                    </option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-white/60 block mb-1">Timeline Flexibility</label>
                    <select
                      value={data.timelineFlexibility}
                      onChange={(e) => setField('timelineFlexibility', e.target.value)}
                      className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                    >
                      <option value="Strict Move-in Deadline">Strict Deadline</option>
                      <option value="Flexible (+/- 15 Days)">Flexible (±15 Days)</option>
                      <option value="Phase-wise Handover">Phase-wise</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-white/60 block mb-1">Budget Flexibility</label>
                    <select
                      value={data.budgetFlexibility}
                      onChange={(e) => setField('budgetFlexibility', e.target.value)}
                      className="w-full bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15 focus:outline-hidden"
                    >
                      <option value="Strict Hard Cap">Strict Hard Cap</option>
                      <option value="+10–15% Buffer for Hero Pieces">+10–15% Hero Buffer</option>
                      <option value="Flexible for Bespoke Craft">Open for Bespoke</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Priority Rooms Chips (Connected directly to Studio Rooms) */}
              <div className="pt-1">
                <label className="text-[10px] text-white/60 block mb-1">
                  Priority Rooms / Hero Focus Areas
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {rooms.map((rm) => {
                    const isPri = data.priorityRoomIds.includes(rm.id);
                    return (
                      <button
                        key={rm.id}
                        onClick={() => {
                          const next = isPri
                            ? data.priorityRoomIds.filter((id) => id !== rm.id)
                            : [...data.priorityRoomIds, rm.id];
                          setField('priorityRoomIds', next);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition-all cursor-pointer ${
                          isPri
                            ? 'bg-[#B8924A]/25 border-[#B8924A] text-amber-200'
                            : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
                        }`}
                      >
                        {isPri ? '★ ' : ''}
                        {rm.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Smart Scope Sync + Complete Profile Actions */}
            <div className="space-y-2">
              <button
                onClick={() => onSmartSyncScopes(data)}
                className="w-full py-2 px-3 rounded-xl bg-[#1F4E5A] hover:bg-[#15363E] text-white text-xs font-bold flex items-center justify-center gap-1.5 border border-[#B8924A]/40 transition-all cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5 text-[#B8924A]" />
                <span>Auto-Apply Lifestyle Scope to Left Room Checklist</span>
              </button>

              <button
                onClick={() => {
                  onUpdateData((prev) => ({
                    ...prev,
                    profileCompleted: true,
                    checklist: {
                      ...prev.checklist,
                      familyDetailsComplete: true,
                      lifestylePatternsDocumented: true,
                      preferencesCaptured: true,
                    },
                  }));
                  onNotify('✓ Client Profile & Lifestyle saved & verified!');
                }}
                className="w-full py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Complete Client Profile</span>
              </button>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* TAB 4: PRESALES HANDOVER CHECKLIST (80% GATE TO MOODBOARD & BOQ)  */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'CHECKLIST' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <ClipboardCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Presales Handover Checklist</span>
                </h3>
                <p className="text-[10px] text-white/55">
                  Verify briefing capture before BOQ transition
                </p>
              </div>
              <button
                onClick={handleAutoVerifyChecklist}
                className="px-2 py-1 rounded-lg bg-[#1F4E5A] hover:bg-[#15363E] text-[10px] font-bold text-[#B8924A] border border-[#B8924A]/30 cursor-pointer"
                title="Automatically check items based on filled form fields"
              >
                Auto-Verify
              </button>
            </div>

            {CHECKLIST_GROUPS.map((group) => (
              <div
                key={group.title}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5"
              >
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                  {group.title}
                </span>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const checked = data.checklist[item.key];
                    return (
                      <label
                        key={item.key}
                        onClick={() => toggleChecklist(item.key)}
                        className={`flex items-center justify-between p-1.5 rounded-lg text-[11px] cursor-pointer transition-all ${
                          checked
                            ? 'bg-emerald-950/40 text-white border border-emerald-500/25'
                            : 'hover:bg-white/5 text-white/65 border border-transparent'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                            checked
                              ? 'bg-emerald-500 border-emerald-400 text-white'
                              : 'border-white/30'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-white/60 block mb-1">
                Handover Notes for Design &amp; BOQ Team
              </label>
              <textarea
                rows={2}
                value={data.handoverNotes}
                onChange={(e) => setField('handoverNotes', e.target.value)}
                placeholder="Critical constraints, ceiling beam heights, client mood cues..."
                className="w-full bg-[#091518] text-white text-xs rounded-lg p-2 border border-white/15 focus:border-[#B8924A] focus:outline-hidden"
              />
            </div>

            {/* Handover Gate CTA */}
            <button
              onClick={() => {
                if (checklistPercent < 80) {
                  onNotify(
                    `Checklist at ${checklistPercent}%. Reach 80% or click Auto-Verify to complete handover.`
                  );
                  return;
                }
                onUpdateData((prev) => ({
                  ...prev,
                  handoverCompleted: true,
                  presalesStage: Math.max(prev.presalesStage, 4),
                }));
                onCompleteHandoverToMoodboard();
              }}
              className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                checklistPercent >= 80
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-700 hover:opacity-95 text-white shadow-lg'
                  : 'bg-white/10 text-white/50 border border-white/10 hover:bg-white/15'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>
                {checklistPercent >= 80
                  ? 'Complete Handover → Launch Moodboard'
                  : `Reach 80% Gate to Launch BOQ (${checklistPercent}%)`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* TAB 5: DOCUMENTS & AUTOMATED LIVE CALL MOM GENERATOR              */}
        {/* ----------------------------------------------------------------- */}
        {activeTab === 'DOCS' && (
          <div className="space-y-3.5">
            {/* MOM Generator Card */}
            <div className="p-3 rounded-xl bg-[#091518] border border-[#B8924A]/40 space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A] block">
                    Live Call Meeting Minutes (MOM)
                  </span>
                  <span className="text-[10px] text-white/60">
                    Auto-compiles all brief, budget &amp; lifestyle notes
                  </span>
                </div>
                <Sparkles className="w-4 h-4 text-[#B8924A]" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleGenerateMom()}
                  className="py-2 px-2.5 rounded-lg bg-[#1F4E5A] hover:bg-[#15363E] text-white text-[11px] font-bold flex items-center justify-center gap-1 border border-white/15 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#B8924A]" />
                  <span>Create MOM</span>
                </button>
                <button
                  onClick={() => handleGenerateMom('CLIENT')}
                  className="py-2 px-2.5 rounded-lg bg-[#00A884] hover:opacity-95 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  title="Generate MOM & Send Directly to Client WhatsApp Chat"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>MOM → WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Generated MOM History */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60 block">
                Versioned Meeting Minutes ({data.generatedMoms.length})
              </span>
              {data.generatedMoms.length === 0 ? (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center text-[11px] text-white/50">
                  No MOM generated yet. Fill the call brief and click &ldquo;Create MOM&rdquo;.
                </div>
              ) : (
                data.generatedMoms.map((mom) => (
                  <div
                    key={mom.id}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#B8924A]">{mom.version}</span>
                      <span className="text-[10px] text-white/50 font-mono">
                        {mom.createdAt} • {mom.durationLabel}
                      </span>
                    </div>
                    <ul className="space-y-1 text-[10px] text-white/80">
                      {mom.highlights.map((hl, i) => (
                        <li key={i} className="leading-snug">
                          • {hl}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(mom.summaryText);
                          onNotify('Copied MOM summary to clipboard!');
                        }}
                        className="flex-1 py-1 rounded bg-white/5 hover:bg-white/10 text-[10px] text-white/80 flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy Text
                      </button>
                      <button
                        onClick={() => onGenerateAndSendMom(mom, 'INTERNAL')}
                        className="flex-1 py-1 rounded bg-[#1F4E5A] hover:bg-[#15363E] text-[10px] text-white font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" /> Team Chat
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Presales Documents & Reference Uploader */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8924A]">
                  Foundation Plans &amp; Site Docs
                </span>
                <FolderOpen className="w-3.5 h-3.5 text-white/50" />
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  value={docUploadCategory}
                  onChange={(e) =>
                    setDocUploadCategory(
                      e.target.value as 'FLOOR_PLAN' | 'SITE_PHOTO' | 'INSPIRATION'
                    )
                  }
                  className="flex-1 bg-[#091518] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/15"
                >
                  <option value="SITE_PHOTO">Site Photo / Video</option>
                  <option value="FLOOR_PLAN">CAD Floor Plan</option>
                  <option value="INSPIRATION">Client Inspiration</option>
                </select>
                <button
                  onClick={() => docUploadRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-[#B8924A] hover:opacity-95 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload</span>
                </button>
                <input
                  ref={docUploadRef}
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              <div className="space-y-1.5">
                {data.attachedDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-2 rounded-lg bg-[#091518] border border-white/10 flex items-center justify-between text-[11px]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-white/90 font-medium truncate">{doc.name}</div>
                      <div className="text-[9px] text-white/45 font-mono">
                        {doc.category} • {doc.sizeLabel} • {doc.uploadedAt}
                      </div>
                    </div>
                    {doc.id !== 'doc_cad_1' && (
                      <button
                        onClick={() =>
                          onUpdateData((prev) => ({
                            ...prev,
                            attachedDocs: prev.attachedDocs.filter((d) => d.id !== doc.id),
                          }))
                        }
                        className="p-1 rounded hover:bg-red-500/20 text-red-300 shrink-0 cursor-pointer"
                        title="Remove document"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
