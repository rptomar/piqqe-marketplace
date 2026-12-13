'use client';

import React, { useState } from 'react';
import { INITIAL_PURCHASED_PIPELINE, PurchasedLeadPipeline } from '../marketplace-mock-data';

export default function MyLeadsPipelinePage() {
  const [pipeline, setPipeline] = useState<PurchasedLeadPipeline[]>(INITIAL_PURCHASED_PIPELINE);
  
  // Modals state
  const [meetingModalLead, setMeetingModalLead] = useState<PurchasedLeadPipeline | null>(null);
  const [meetingDate, setMeetingDate] = useState<string>('Tomorrow, Oct 18');
  const [meetingTime, setMeetingTime] = useState<string>('03:30 PM');
  const [meetingLocation, setMeetingLocation] = useState<string>('Site Visit (Homeowner Property)');

  const [outcomeModalLead, setOutcomeModalLead] = useState<PurchasedLeadPipeline | null>(null);
  const [outcomeType, setOutcomeType] = useState<string>('WON');
  const [contractValue, setContractValue] = useState<string>('₹48,00,000');
  const [outcomeNotes, setOutcomeNotes] = useState<string>('');

  const [claimModalLead, setClaimModalLead] = useState<PurchasedLeadPipeline | null>(null);
  const [claimReason, setClaimReason] = useState<string>('WRONG_PHONE');
  const [claimNotes, setClaimNotes] = useState<string>('');
  const [claimSuccessMsg, setClaimSuccessMsg] = useState<string | null>(null);

  // Columns definition
  const columns = [
    { key: 'CALL_DUE', label: '1. Call Due (SLA Clock)', color: 'border-rose-400 bg-rose-50/40 text-rose-800' },
    { key: 'CONTACTED', label: '2. Contacted / Pitching', color: 'border-amber-400 bg-amber-50/40 text-amber-800' },
    { key: 'MEETING_BOOKED', label: '3. Meeting Scheduled', color: 'border-blue-400 bg-blue-50/40 text-blue-800' },
    { key: 'MEETING_HELD', label: '4. Meeting Held', color: 'border-purple-400 bg-purple-50/40 text-purple-800' },
    { key: 'WON', label: '5. Closed (Won / Lost)', color: 'border-emerald-400 bg-emerald-50/40 text-emerald-800' },
  ];

  // Handle meeting booking
  const handleSaveMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingModalLead) return;

    setPipeline((prev) =>
      prev.map((item) =>
        item.id === meetingModalLead.id
          ? {
              ...item,
              status: 'MEETING_BOOKED',
              meetingDetails: {
                date: meetingDate,
                time: meetingTime,
                location: meetingLocation,
                confirmedByHomeowner: true,
                homeownerNotes: 'Dispatched meeting confirmation request via LMS WhatsApp.',
              },
            }
          : item
      )
    );
    setMeetingModalLead(null);
  };

  // Handle outcome recording
  const handleSaveOutcome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!outcomeModalLead) return;

    setPipeline((prev) =>
      prev.map((item) =>
        item.id === outcomeModalLead.id
          ? {
              ...item,
              status: outcomeType === 'WON' ? 'WON' : 'LOST',
              outcomeDetails: {
                outcome: outcomeType === 'WON' ? `Won • Contract Value ${contractValue}` : 'Lost • Client postponed scope',
                contractValue: outcomeType === 'WON' ? contractValue : undefined,
                notes: outcomeNotes,
              },
            }
          : item
      )
    );
    setOutcomeModalLead(null);
  };

  // Handle refund claim submission
  const handleSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimModalLead) return;

    setClaimSuccessMsg(
      'Claim filed successfully under 72h guarantee. LMS QA team is auditing call logs. Wallet will be credited upon confirmation.'
    );

    setTimeout(() => {
      setPipeline((prev) =>
        prev.map((item) =>
          item.id === claimModalLead.id
            ? {
                ...item,
                claimDetails: {
                  claimedAt: 'Just now',
                  reason: claimReason,
                  status: 'UNDER_REVIEW',
                  creditAmount: 4500,
                },
              }
            : item
        )
      );
      setClaimSuccessMsg(null);
      setClaimModalLead(null);
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-white p-5 rounded-2xl border border-[#E4DED3] flex flex-wrap items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-xl font-serif font-light text-[#1F4E5A]">Studio Lead Pipeline & SLA Monitor</h2>
          <p className="text-xs text-[#6B7280]">
            Track purchased leads, protect your 30-min call SLA, schedule verified meetings, and log final outcomes.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="bg-[#FAF7F2] px-3 py-1.5 rounded-lg border border-[#E4DED3]">
            <span className="text-[#6B7280]">Active Pipeline:</span>{' '}
            <strong className="text-[#1F4E5A]">{pipeline.length} Leads</strong>
          </div>
          <div className="bg-[#FAF7F2] px-3 py-1.5 rounded-lg border border-[#E4DED3]">
            <span className="text-[#6B7280]">Est. Won Pipeline:</span>{' '}
            <strong className="text-emerald-700">₹1,00,50,000</strong>
          </div>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
        {columns.map((col) => {
          const colLeads = pipeline.filter((item) => {
            if (col.key === 'WON') return item.status === 'WON' || item.status === 'LOST';
            return item.status === col.key;
          });

          return (
            <div key={col.key} className="bg-[#FAF7F2] rounded-2xl border border-[#E4DED3] p-3.5 flex flex-col min-w-[260px] h-[750px]">
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#E4DED3] mb-3">
                <span className="text-xs font-bold text-[#1F4E5A]">{col.label}</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-[#E4DED3]">
                  {colLeads.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                {colLeads.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-[#E4DED3] hover:border-[#B8924A]/60 p-4 shadow-xs hover:shadow-md transition-all space-y-3"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-[#6B7280]">{item.leadRef}</span>
                        <h4 className="text-sm font-serif font-bold text-[#1F4E5A] mt-0.5">
                          {item.homeownerName}
                        </h4>
                        <p className="text-[11px] text-[#6B7280]">
                          {item.bhk} • {item.locality}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-[#1F4E5A]/10 text-[#1F4E5A]">
                        {item.tierCode}
                      </span>
                    </div>

                    {/* Commercial Info */}
                    <div className="bg-[#FAF7F2] p-2 rounded-lg text-[11px] flex justify-between">
                      <span className="text-[#6B7280]">Budget:</span>
                      <strong className="text-[#1F4E5A]">{item.budgetBand}</strong>
                    </div>

                    {/* 30-min SLA Call Due Pill */}
                    {item.status === 'CALL_DUE' && item.callSlaRemainingSeconds > 0 && (
                      <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-[11px] font-bold flex items-center justify-between animate-pulse">
                        <span>⏱ 30m SLA Clock:</span>
                        <span>11m 52s Left</span>
                      </div>
                    )}

                    {/* Meeting Details if scheduled */}
                    {item.meetingDetails && (
                      <div className="p-2.5 rounded-lg bg-blue-50/80 border border-blue-200 text-blue-900 text-[11px] space-y-1">
                        <span className="font-bold block">📅 {item.meetingDetails.date} • {item.meetingDetails.time}</span>
                        <span className="text-[10px] text-blue-700 block truncate">📍 {item.meetingDetails.location}</span>
                        {item.meetingDetails.confirmedByHomeowner && (
                          <span className="text-[10px] text-emerald-700 font-semibold block">
                            ✓ WhatsApp Confirmed by Client
                          </span>
                        )}
                      </div>
                    )}

                    {/* Outcome Details if closed */}
                    {item.outcomeDetails && (
                      <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px]">
                        <span className="font-bold block">🎉 {item.outcomeDetails.outcome}</span>
                      </div>
                    )}

                    {/* Claim Details if filed */}
                    {item.claimDetails && (
                      <div className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-medium">
                        🛡️ Refund Claim: {item.claimDetails.status}
                      </div>
                    )}

                    {/* Card Actions */}
                    <div className="pt-2 border-t border-[#E4DED3] flex flex-wrap gap-1.5 text-[11px]">
                      <a
                        href={`tel:${item.phone}`}
                        className="px-2.5 py-1 bg-emerald-700 text-white rounded-md font-medium hover:bg-emerald-800"
                      >
                        Call
                      </a>
                      <button
                        onClick={() => setMeetingModalLead(item)}
                        className="px-2.5 py-1 bg-white border border-[#1F4E5A] text-[#1F4E5A] rounded-md font-medium hover:bg-[#1F4E5A] hover:text-white"
                      >
                        Schedule
                      </button>
                      <button
                        onClick={() => setOutcomeModalLead(item)}
                        className="px-2.5 py-1 bg-white border border-gray-300 text-gray-700 rounded-md font-medium hover:bg-gray-100"
                      >
                        Outcome
                      </button>
                      {!item.claimDetails && (
                        <button
                          onClick={() => setClaimModalLead(item)}
                          className="px-2 py-1 text-gray-400 hover:text-rose-600 text-[10px]"
                          title="File 72h Refund Claim"
                        >
                          Claim
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {colLeads.length === 0 && (
                  <div className="p-8 text-center text-xs text-[#6B7280] italic">
                    No leads in this stage
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 1. SCHEDULE MEETING MODAL */}
      {meetingModalLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E4DED3] space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#E4DED3] pb-3">
              <h3 className="font-serif text-lg text-[#1F4E5A]">
                Schedule Consultation • {meetingModalLead.homeownerName}
              </h3>
              <button onClick={() => setMeetingModalLead(null)} className="text-xl text-gray-400 hover:text-black">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveMeeting} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#6B7280] mb-1 font-medium">Meeting Date</label>
                <input
                  type="text"
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                  required
                />
                <span className="text-[10px] text-[#6B7280]">Must be at least 2 hours in advance (within 14 days)</span>
              </div>

              <div>
                <label className="block text-[#6B7280] mb-1 font-medium">Time Slot</label>
                <input
                  type="text"
                  value={meetingTime}
                  onChange={(e) => setMeetingTime(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="block text-[#6B7280] mb-1 font-medium">Meeting Location</label>
                <select
                  value={meetingLocation}
                  onChange={(e) => setMeetingLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                >
                  <option>Site Visit (Homeowner Bare Shell / Flat)</option>
                  <option>Studio Office (Atelier Luxe Experience Center)</option>
                  <option>Virtual Consultation (Google Meet / Zoom)</option>
                </select>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl text-blue-900 text-[11px] space-y-1">
                <span className="font-bold">LMS Automated Confirmation:</span>
                <p>
                  Upon saving, our LMS automatically sends an interactive WhatsApp message to the homeowner to confirm this slot.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#1F4E5A] hover:bg-[#163c46] text-white font-bold rounded-xl shadow-md text-xs"
              >
                Confirm & Dispatch Meeting Invite →
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. LOG OUTCOME MODAL */}
      {outcomeModalLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E4DED3] space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#E4DED3] pb-3">
              <h3 className="font-serif text-lg text-[#1F4E5A]">
                Log Project Outcome • {outcomeModalLead.homeownerName}
              </h3>
              <button onClick={() => setOutcomeModalLead(null)} className="text-xl text-gray-400 hover:text-black">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveOutcome} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#6B7280] mb-1 font-medium">Outcome Status</label>
                <select
                  value={outcomeType}
                  onChange={(e) => setOutcomeType(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg font-bold"
                >
                  <option value="WON">🎉 Project Won (Contract Signed)</option>
                  <option value="LOST_BUDGET">Lost: Client Budget Constrained</option>
                  <option value="LOST_COMPETITOR">Lost: Hired Another Architect</option>
                  <option value="LOST_POSTPONED">Lost: Possession Delayed / Postponed</option>
                  <option value="CLIENT_NO_SHOW">Client No-Show at Scheduled Meeting</option>
                </select>
              </div>

              {outcomeType === 'WON' && (
                <div>
                  <label className="block text-[#6B7280] mb-1 font-medium">Estimated Contract Value (₹)</label>
                  <input
                    type="text"
                    value={contractValue}
                    onChange={(e) => setContractValue(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg font-mono font-bold text-sm"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-[#6B7280] mb-1 font-medium">Studio Notes</label>
                <textarea
                  rows={3}
                  value={outcomeNotes}
                  onChange={(e) => setOutcomeNotes(e.target.value)}
                  placeholder="Notes on client requirements, initial advance, or scope details..."
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md text-xs"
              >
                Submit Project Outcome →
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. FILE 72H REFUND CLAIM MODAL */}
      {claimModalLead && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E4DED3] space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#E4DED3] pb-3">
              <h3 className="font-serif text-lg text-[#1F4E5A]">
                File 72h Quality Claim • {claimModalLead.homeownerName}
              </h3>
              <button onClick={() => setClaimModalLead(null)} className="text-xl text-gray-400 hover:text-black">
                ✕
              </button>
            </div>

            {claimSuccessMsg ? (
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs text-center space-y-2">
                <span className="text-2xl block">✓</span>
                <p className="font-bold">{claimSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitClaim} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[#6B7280] mb-1 font-medium">Valid Policy Reason Code</label>
                  <select
                    value={claimReason}
                    onChange={(e) => setClaimReason(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg font-medium"
                  >
                    <option value="WRONG_PHONE">Wrong / Switched-Off Phone (After 3 attempts)</option>
                    <option value="NEVER_ENQUIRED">Client Denied Enquiring (Never Registered)</option>
                    <option value="ALREADY_HIRED">Already Hired Another Designer Prior to Call</option>
                    <option value="HOMEOWNER_NO_SHOW">Homeowner No-Show at Confirmed Meeting (50% Credit)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#6B7280] mb-1 font-medium">Evidence & Call Attempts Details</label>
                  <textarea
                    rows={3}
                    value={claimNotes}
                    onChange={(e) => setClaimNotes(e.target.value)}
                    required
                    placeholder="Describe exact call timestamps or WhatsApp screenshots proving the discrepancy..."
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg"
                  ></textarea>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl text-amber-900 text-[11px]">
                  <strong>100% Marketplace Credit Guarantee:</strong> LMS will cross-verify telecom logs. Approved claims credit lead credits directly back to your wallet.
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md text-xs"
                >
                  Submit Dispute to LMS Quality Desk →
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
