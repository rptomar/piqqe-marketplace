'use client';

import React from 'react';

export default function StudioInsightsPage() {
  const qualityScore = 88;

  const scoreComponents = [
    {
      name: 'Response Within 30 Minutes',
      weight: '25% Weight',
      score: 96,
      status: 'Excellent (Avg 9.2m response time)',
      color: 'bg-emerald-500',
    },
    {
      name: 'Meeting Booked Within 48 Hours',
      weight: '25% Weight',
      score: 88,
      status: 'High (71% of calls book meetings)',
      color: 'bg-[#B8924A]',
    },
    {
      name: 'Outcomes Logged Within 3 Days',
      weight: '15% Weight',
      score: 85,
      status: 'Good (Only 1 outcome pending)',
      color: 'bg-[#1F4E5A]',
    },
    {
      name: 'Homeowner WhatsApp Survey Rating',
      weight: '20% Weight',
      score: 92,
      status: '4.8 / 5.0 Star Feedback',
      color: 'bg-emerald-600',
    },
    {
      name: 'Refund Integrity Factor',
      weight: '15% Weight',
      score: 100,
      status: 'Zero policy abuse detected',
      color: 'bg-emerald-500',
    },
  ];

  const commercialStats = [
    { label: 'Total Leads Purchased', value: '14 Leads', detail: '10 Exclusive • 4 Shared' },
    { label: 'Avg Call Speed', value: '9.2 Mins', detail: 'Within 30m SLA' },
    { label: 'Meetings Held', value: '10 Consultations', detail: '71% conversion' },
    { label: 'Projects Won', value: '4 Turnkey Homes', detail: '₹1.24 Cr contract value' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner: Overall Score & Priority Benefits */}
      <div className="bg-gradient-to-r from-[#1F4E5A] via-[#163841] to-[#1F4E5A] text-white p-6 rounded-2xl border border-[#B8924A]/40 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#B8924A] text-white tracking-widest uppercase">
              TIER 1 STATUS
            </span>
            <span className="text-xs text-white/80">• Priority Access Active</span>
          </div>
          <h2 className="text-2xl font-serif font-light text-white">
            Studio Quality Score: {qualityScore} / 100
          </h2>
          <p className="text-xs text-white/80 leading-relaxed">
            Your studio qualifies for the <strong>15-minute Elite Lead Priority Window</strong>. High response speed and confirmed homeowner ratings elevate your directory ranking across Noida & Delhi NCR.
          </p>
        </div>

        {/* Score Circular Visual */}
        <div className="p-4 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-xs text-center min-w-[140px]">
          <span className="text-4xl font-serif font-bold text-[#B8924A] block">{qualityScore}</span>
          <span className="text-[11px] font-semibold text-white/90">Studio Rating</span>
          <span className="text-[9px] text-emerald-300 block mt-0.5">Top 5% of Noida / NCR Studios</span>
        </div>
      </div>

      {/* Commercial Performance Matrix */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {commercialStats.map((stat) => (
          <div key={stat.label} className="bg-white p-4 rounded-xl border border-[#E4DED3] shadow-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-[#6B7280]">{stat.label}</span>
            <p className="text-xl font-serif font-bold text-[#1F4E5A]">{stat.value}</p>
            <span className="text-[11px] text-emerald-700 font-medium block">{stat.detail}</span>
          </div>
        ))}
      </div>

      {/* Quality Score Breakdown Grid */}
      <div className="bg-white rounded-2xl border border-[#E4DED3] p-6 shadow-xs space-y-5">
        <div>
          <h3 className="text-base font-serif font-bold text-[#1F4E5A]">Quality Score Weighted Breakdown</h3>
          <p className="text-xs text-[#6B7280]">
            Marketplace rules evaluate these 5 operational pillars to determine priority lead visibility and daily caps.
          </p>
        </div>

        <div className="space-y-4 text-xs">
          {scoreComponents.map((item) => (
            <div key={item.name} className="space-y-1.5 p-3 rounded-xl bg-[#FAF7F2] border border-[#E4DED3]/80">
              <div className="flex items-center justify-between">
                <div>
                  <strong className="text-sm text-[#1F4E5A]">{item.name}</strong>
                  <span className="text-[#6B7280] text-[11px] ml-2 font-mono">({item.weight})</span>
                </div>
                <span className="font-bold font-serif text-sm text-[#1F4E5A]">{item.score} / 100</span>
              </div>

              <div className="w-full bg-white h-2.5 rounded-full overflow-hidden border border-[#E4DED3]">
                <div className={`${item.color} h-full`} style={{ width: `${item.score}%` }}></div>
              </div>

              <span className="text-[11px] text-emerald-700 font-semibold block pt-0.5">{item.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Unlocked Benefits & Next Milestone */}
      <div className="bg-white rounded-2xl border border-[#E4DED3] p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="space-y-3">
          <h4 className="font-serif font-bold text-[#1F4E5A] text-sm">Privileges Unlocked</h4>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <span className="text-emerald-700 font-bold">✓</span>
              <span><strong>15-Minute Priority Window:</strong> View and purchase high-budget Elite leads before general release.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-emerald-700 font-bold">✓</span>
              <span><strong>Exclusive Lead Eligibility:</strong> Authorized to purchase 100% exclusive listings with sole access.</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-emerald-700 font-bold">✓</span>
              <span><strong>Higher Daily Lead Cap:</strong> Allowed up to 5 new leads per day.</span>
            </div>
          </div>
        </div>

        <div className="space-y-3 border-t md:border-t-0 md:border-l border-[#E4DED3] md:pl-6">
          <h4 className="font-serif font-bold text-[#1F4E5A] text-sm">Next Score Target (95 / 100)</h4>
          <p className="text-[#6B7280]">
            Log outcomes for your remaining held meetings within 24 hours to reach 95+. Studios with 95+ score receive a 10% discount on all top-up packs.
          </p>
          <div className="p-3 bg-[#FAF7F2] rounded-xl border border-[#B8924A]/40 text-[#B8924A] font-bold text-[11px]">
            Target: Log outcomes for 2 meetings → Unlocks 95 Score
          </div>
        </div>
      </div>
    </div>
  );
}
