'use client';

import React, { useState } from 'react';
import { INITIAL_WALLET_STATE } from '../marketplace-mock-data';

export default function WalletBillingPage() {
  const [wallet, setWallet] = useState(INITIAL_WALLET_STATE);
  const [topupSuccess, setTopupSuccess] = useState<string | null>(null);

  const packs = [
    {
      id: 'pack_starter',
      name: 'Starter Opportunity Pack',
      leadsCount: 3,
      bonusLeads: 0,
      priceINR: 12000,
      popular: false,
    },
    {
      id: 'pack_growth',
      name: 'Studio Growth Pack',
      leadsCount: 10,
      bonusLeads: 1, // 10% bonus
      priceINR: 38000,
      popular: true,
      tag: 'Most Popular • 10% Bonus Leads',
    },
    {
      id: 'pack_scale',
      name: 'Enterprise Scale Pack',
      leadsCount: 25,
      bonusLeads: 4, // 15% bonus
      priceINR: 89000,
      popular: false,
      tag: 'Best Value • 15% Bonus Leads',
    },
  ];

  const handleBuyPack = (pack: typeof packs[0]) => {
    const totalLeads = pack.leadsCount + pack.bonusLeads;
    const newBalance = wallet.balanceCurrencyPaise + pack.priceINR * 100;

    const newLedgerEntry = {
      id: `led_${Date.now()}`,
      date: 'Just now',
      type: 'TOP_UP',
      category: 'PACK_PURCHASE',
      description: `${pack.name} (+${totalLeads} Lead Credits, incl. ${pack.bonusLeads} Bonus Lead)`,
      creditsChange: `+${totalLeads} Credits`,
      amountChange: `+₹${pack.priceINR.toLocaleString()}`,
      balanceCredits: wallet.freeLeadsRemaining + totalLeads,
      balanceINR: `₹${(newBalance / 100).toLocaleString()}`,
    };

    setWallet({
      ...wallet,
      balanceCurrencyPaise: newBalance,
      ledgerEntries: [newLedgerEntry, ...wallet.ledgerEntries],
    });

    setTopupSuccess(`Successfully credited ${pack.name}! ${totalLeads} credits added to your active wallet.`);
    setTimeout(() => setTopupSuccess(null), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Topup Notification */}
      {topupSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs animate-in fade-in">
          <span className="text-xl">✓</span>
          <span>{topupSuccess}</span>
        </div>
      )}

      {/* Balance Cards Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-gradient-to-br from-[#B8924A]/25 via-white to-white p-5 rounded-2xl border border-[#B8924A]/50 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-[#B8924A]">Free Lead Grants</span>
            <span className="text-xl">🎁</span>
          </div>
          <p className="text-3xl font-serif font-bold text-[#1F4E5A]">
            {wallet.freeLeadsRemaining} <span className="text-sm font-sans font-normal text-[#6B7280]">Lead Available</span>
          </p>
          <span className="text-[11px] text-emerald-700 font-semibold block">
            100% Free on any Premium / Standard opportunity
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E4DED3] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-[#6B7280]">Wallet Currency Balance</span>
            <span className="text-xl">💳</span>
          </div>
          <p className="text-3xl font-serif font-bold text-[#1F4E5A]">
            ₹{(wallet.balanceCurrencyPaise / 100).toLocaleString()}
          </p>
          <span className="text-[11px] text-[#6B7280] block">
            Available for immediate instant lead purchases
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E4DED3] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-[#6B7280]">Escrow Hold / In-Saga</span>
            <span className="text-xl">🔒</span>
          </div>
          <p className="text-3xl font-serif font-bold text-[#6B7280]">
            ₹{(wallet.holdBalancePaise / 100).toLocaleString()}
          </p>
          <span className="text-[11px] text-[#6B7280] block">
            Zero active locks • Auto-released on timeout
          </span>
        </div>
      </div>

      {/* Top-Up Packs with Bonus Credits */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-serif font-light text-[#1F4E5A]">Top-Up Lead Packs & Volume Bonuses</h3>
          <p className="text-xs text-[#6B7280]">
            Credits never expire. Sequential GST tax invoices are automatically generated per top-up.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packs.map((pack) => (
            <div
              key={pack.id}
              className={`rounded-2xl border p-6 flex flex-col justify-between space-y-4 transition-all ${
                pack.popular
                  ? 'bg-gradient-to-b from-white to-[#FAF7F2] border-[#B8924A] shadow-md ring-1 ring-[#B8924A]'
                  : 'bg-white border-[#E4DED3] shadow-xs hover:border-[#1F4E5A]/40'
              }`}
            >
              <div className="space-y-2">
                {pack.tag && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#B8924A] text-white">
                    {pack.tag}
                  </span>
                )}
                <h4 className="text-lg font-serif font-bold text-[#1F4E5A]">{pack.name}</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-serif font-bold text-[#1F4E5A]">
                    ₹{pack.priceINR.toLocaleString()}
                  </span>
                  <span className="text-xs text-[#6B7280]">+ 18% GST</span>
                </div>
                <p className="text-xs text-[#6B7280]">
                  Gives you <strong>{pack.leadsCount} qualified lead opportunities</strong>
                  {pack.bonusLeads > 0 && <span className="text-emerald-700 font-bold"> + {pack.bonusLeads} bonus lead free!</span>}
                </p>
              </div>

              <button
                onClick={() => handleBuyPack(pack)}
                className={`w-full py-3 rounded-xl font-bold text-xs shadow-sm transition-all ${
                  pack.popular
                    ? 'bg-[#B8924A] hover:bg-[#A37F3E] text-white'
                    : 'bg-[#1F4E5A] hover:bg-[#163c46] text-white'
                }`}
              >
                Top-Up Wallet Pack →
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Double-Entry Transaction Ledger Table (PAY-05) */}
      <div className="bg-white rounded-2xl border border-[#E4DED3] shadow-xs overflow-hidden space-y-3 p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-serif font-bold text-[#1F4E5A]">Double-Entry Ledger & Billing History</h3>
            <span className="text-xs text-[#6B7280]">Immutable audit trail of credit grants, top-ups, and refunds.</span>
          </div>
          <button
            onClick={() => alert('Downloading GST Tax Invoice (PDF) with sequential invoice numbering...')}
            className="px-3.5 py-1.5 border border-[#1F4E5A] text-[#1F4E5A] hover:bg-[#1F4E5A] hover:text-white rounded-lg text-xs font-semibold transition-colors"
          >
            Download GST Invoices (ZIP) ↓
          </button>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF7F2] text-[#6B7280] uppercase tracking-wider text-[10px] border-b border-[#E4DED3]">
            <tr>
              <th className="px-4 py-3 font-medium">Timestamp</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Description</th>
              <th className="px-4 py-3 font-medium text-right">Credits Delta</th>
              <th className="px-4 py-3 font-medium text-right">INR Delta</th>
              <th className="px-4 py-3 font-medium text-right">Balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E4DED3]">
            {wallet.ledgerEntries.map((entry) => (
              <tr key={entry.id} className="hover:bg-[#FAF7F2]/60">
                <td className="px-4 py-3 font-mono text-[#6B7280]">{entry.date}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      entry.type === 'FREE_GRANT'
                        ? 'bg-amber-100 text-amber-800'
                        : entry.type === 'TOP_UP'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {entry.type}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#1B1B1F] font-medium">{entry.description}</td>
                <td className="px-4 py-3 text-right font-bold text-emerald-700">{entry.creditsChange}</td>
                <td className="px-4 py-3 text-right font-mono font-bold text-[#1F4E5A]">{entry.amountChange}</td>
                <td className="px-4 py-3 text-right font-serif font-bold text-[#1B1B1F]">{entry.balanceINR}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
