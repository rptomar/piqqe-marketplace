'use client';

import React from 'react';
import Link from 'next/link';

export default function ClaimsRefundsPage() {
  const claims = [
    {
      id: 'CLM-2026-041',
      leadRef: 'PQ-NOI-8319',
      homeowner: 'Rajesh & Pooja Khanna',
      property: '3 BHK • Sector 75, Central Noida',
      tier: 'PREMIUM',
      filedAt: 'Yesterday, 16:30',
      reasonCode: 'WRONG_PHONE',
      reasonLabel: 'Switched off phone / Invalid number (after 3 recorded attempts)',
      status: 'UNDER_LMS_AUDIT',
      statusLabel: 'LMS Telecom Evidence Check in Progress',
      eligibleCredit: '₹4,500 (100% Full Credit)',
    },
    {
      id: 'CLM-2026-038',
      leadRef: 'PQ-NOI-7112',
      homeowner: 'Vikram Joshi',
      property: 'Golf Villa • Jaypee Greens, Sector 128, Noida',
      tier: 'PREMIUM',
      filedAt: 'Oct 14, 2026',
      reasonCode: 'NEVER_ENQUIRED',
      reasonLabel: 'Homeowner stated they never requested design services',
      status: 'APPROVED',
      statusLabel: 'Approved • Full Wallet Credit Issued',
      eligibleCredit: '₹4,500 (Credited to Wallet)',
    },
    {
      id: 'CLM-2026-029',
      leadRef: 'PQ-NOI-8104',
      homeowner: 'Aakash Deshmukh',
      property: '2 BHK • Sector 137, Noida Expressway',
      tier: 'STANDARD',
      filedAt: 'Oct 08, 2026',
      reasonCode: 'HOMEOWNER_NO_SHOW',
      reasonLabel: 'Client no-show at confirmed site meeting',
      status: 'APPROVED_PARTIAL',
      statusLabel: 'Approved • 50% Courtesy Credit Issued',
      eligibleCredit: '₹1,250 (Credited to Wallet)',
    },
  ];

  const policies = [
    {
      title: 'Wrong / Unreachable Phone Number',
      detail: 'If homeowner phone is invalid or switched off across 3 attempts at distinct times within 48h, 100% wallet credit is granted after LMS telecom log audit.',
      coverage: '100% Full Credit',
    },
    {
      title: 'Homeowner Never Enquired',
      detail: 'If client denies submitting the enquiry or Meta/Google form, LMS QA team initiates a recorded audit call. If confirmed, full credit is immediately issued.',
      coverage: '100% Full Credit',
    },
    {
      title: 'Already Hired Before Purchase',
      detail: 'If homeowner finalized another architect/contractor prior to your lead purchase timestamp, full credit is reimbursed upon proof.',
      coverage: '100% Full Credit',
    },
    {
      title: 'Client No-Show at Confirmed Meeting',
      detail: 'If homeowner fails to attend a confirmed appointment and studio provides arrival proof ("Arrived" button click), 50% credit is awarded once.',
      coverage: '50% Credit',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Policy Guarantee Banner */}
      <div className="bg-[#1F4E5A] text-white p-6 rounded-2xl border border-[#B8924A]/40 shadow-xs space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🛡️</span>
          <h2 className="text-xl font-serif font-light text-white">
            PIQQE 72-Hour Marketplace Quality Guarantee
          </h2>
        </div>
        <p className="text-xs text-white/80 max-w-3xl leading-relaxed">
          We guarantee meeting-ready, qualified homeowner opportunities. If you encounter incorrect phone numbers or unverified homeowners, file a claim within 72 hours of purchase for automatic investigation and wallet credit.
        </p>
      </div>

      {/* Active Claims List */}
      <div className="bg-white rounded-2xl border border-[#E4DED3] p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-serif font-bold text-[#1F4E5A]">Your Filed Claims & Disputed Leads</h3>
          <Link
            href="/app/my-leads"
            className="text-xs font-semibold text-[#1F4E5A] hover:underline"
          >
            File new claim from My Pipeline →
          </Link>
        </div>

        <div className="space-y-3">
          {claims.map((claim) => (
            <div
              key={claim.id}
              className="p-4 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#1F4E5A]">{claim.id}</span>
                  <span className="text-[#6B7280]">({claim.leadRef})</span>
                  <span className="text-[10px] bg-white border border-[#E4DED3] px-1.5 py-0.5 rounded font-medium">
                    {claim.tier}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-[#1B1B1F]">{claim.homeowner}</h4>
                <p className="text-[#6B7280]">{claim.property}</p>
                <p className="text-amber-800 font-medium pt-1">
                  Reason: {claim.reasonLabel}
                </p>
              </div>

              <div className="text-right space-y-1 w-full md:w-auto">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold ${
                    claim.status === 'UNDER_LMS_AUDIT'
                      ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}
                >
                  {claim.statusLabel}
                </span>
                <span className="block text-xs font-bold font-serif text-[#1F4E5A]">
                  Refund Value: {claim.eligibleCredit}
                </span>
                <span className="text-[10px] text-[#6B7280] block">Filed: {claim.filedAt}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transparent Credit Policies Table */}
      <div className="bg-white rounded-2xl border border-[#E4DED3] p-6 shadow-xs space-y-4">
        <h3 className="text-base font-serif font-bold text-[#1F4E5A]">Marketplace Dispute Policies & Coverage</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {policies.map((p) => (
            <div key={p.title} className="p-4 rounded-xl border border-[#E4DED3] bg-[#FAF7F2] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sm text-[#1F4E5A]">{p.title}</h4>
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">
                  {p.coverage}
                </span>
              </div>
              <p className="text-[#6B7280] leading-relaxed">{p.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
