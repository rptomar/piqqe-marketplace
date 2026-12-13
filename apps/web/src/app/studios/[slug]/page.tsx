'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function StudioPublicProfilePage() {
  const params = useParams();
  const slug = (params?.slug as string) || 'elysian-studio';
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [showEnquiryModal, setShowEnquiryModal] = useState<boolean>(false);
  const [enquirySent, setEnquirySent] = useState<boolean>(false);

  // Luxury studio profile mockup with real Indian architectural aesthetic
  const studio = {
    displayName: 'Elysian Interior Architecture',
    legalName: 'Elysian Studio LLP',
    tagline: 'Crafting bespoke contemporary residences and luxury penthouses across Noida, Greater Noida & Delhi NCR.',
    city: 'Noida',
    state: 'Uttar Pradesh',
    trustLevel: 'L2 Business Verified',
    foundedYear: 2017,
    yearsOfExperience: 9,
    teamSize: 16,
    specialties: ['Luxury Residential', 'Bespoke Penthouses', 'Turnkey Execution', 'Modular Kitchens'],
    designStyles: ['Contemporary Luxury', 'Modern Minimalist', 'Japandi & Warm Wood'],
    stats: {
      completedHomes: 48,
      avgSqft: '3,800 sq.ft.',
      rating: 4.9,
      reviewsCount: 34,
    },
    badges: [
      { id: 'b1', label: 'L2 Business Verified', icon: '🛡️', detail: 'DigiLocker & Ministry of Corporate Affairs Verified' },
      { id: 'b2', label: 'GST Active (Uttar Pradesh)', icon: '🏛️', detail: '09AAACD1234F1Z5 • Active on GSTN Portal' },
      { id: 'b3', label: 'NPCI Bank Verified', icon: '🏦', detail: 'Penny-Drop Match Score: 94%' },
      { id: 'b4', label: 'Original Portfolio Authenticated', icon: '✨', detail: 'All 4 Projects Screened via Perceptual Hash' },
    ],
    // PUB-03: Strict PII Masking on Public Source
    maskedContact: {
      phone: '+91 98*****210',
      email: 'pr***@elysiandesign.in',
      address: 'Tower B, Express Trade Towers 2, Sector 132, Noida Expressway 201301 (Verified Business Premises)',
    },
    projects: [
      {
        id: 'p1',
        title: 'The Golf Vista Penthouse',
        location: 'Jaypee Greens, Sector 128, Noida',
        area: '4,500 sq.ft.',
        year: 2024,
        scope: 'Complete Turnkey Architectural Overhaul',
        description: 'An expansive modern luxury duplex featuring Italian Statuario marble, fluted walnut paneling, automated smart lighting, and custom brass brassware overlooking the golf course.',
        cover: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
        photos: [
          'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        id: 'p2',
        title: 'Expansive Bungalow Suite',
        location: 'Sector 44, Noida',
        area: '6,200 sq.ft.',
        year: 2023,
        scope: 'Interior Design & Terrace Landscaping',
        description: 'A serene contemporary retreat combining fluted limestone, custom cane joinery, natural teak flooring, and an infinity water deck.',
        cover: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        photos: [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
        ],
      },
      {
        id: 'p3',
        title: 'Bespoke Park-Facing Residence',
        location: 'ATS Le Grandiose, Sector 150, Noida',
        area: '3,200 sq.ft.',
        year: 2023,
        scope: 'Interior Architecture & Bespoke Millwork',
        description: 'Designed for a contemporary tech founder, with seamless microtopping walls, concealed magnetic tracks, and a bespoke island kitchen.',
        cover: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
        photos: [
          'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1B1B1F] font-sans">
      {/* Header */}
      <header className="border-b border-[#E4DED3] bg-white/80 backdrop-blur sticky top-0 z-40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-2xl font-serif font-light tracking-wider text-[#1F4E5A]">
            PIQQE
          </Link>
          <span className="text-xs uppercase tracking-widest text-[#B8924A] font-medium border-l border-[#E4DED3] pl-3">
            Verified Studio Directory
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium">
          <Link href="/onboarding" className="text-[#1F4E5A] hover:underline">
            Register Studio
          </Link>
          <button
            onClick={() => setShowEnquiryModal(true)}
            className="px-4 py-2 bg-[#1F4E5A] hover:bg-[#1F4E5A]/90 text-white rounded-lg shadow-sm transition-all"
          >
            Enquire with Studio
          </button>
        </div>
      </header>

      {/* Hero Section (PUB-02) */}
      <section className="relative bg-gradient-to-b from-[#1F4E5A] to-[#163841] text-white py-16 px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#B8924A] text-white text-xs font-semibold tracking-wide flex items-center gap-1 shadow-sm">
              🛡️ {studio.trustLevel}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs backdrop-blur border border-white/20">
              📍 {studio.city}, {studio.state}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs backdrop-blur border border-white/20">
              ⭐ {studio.stats.rating} ({studio.stats.reviewsCount} verified homeowner reviews)
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-serif font-light text-white leading-tight">
            {studio.displayName}
          </h1>

          <p className="text-white/80 text-base md:text-lg max-w-3xl font-light italic">
            &ldquo;{studio.tagline}&rdquo;
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/20 text-xs">
            <div>
              <span className="text-white/60 block text-[10px] uppercase tracking-wider">Experience</span>
              <p className="font-serif text-xl font-medium mt-0.5">{studio.yearsOfExperience} Years</p>
            </div>
            <div>
              <span className="text-white/60 block text-[10px] uppercase tracking-wider">Completed Homes</span>
              <p className="font-serif text-xl font-medium mt-0.5">{studio.stats.completedHomes}+ Residences</p>
            </div>
            <div>
              <span className="text-white/60 block text-[10px] uppercase tracking-wider">Core Team Size</span>
              <p className="font-serif text-xl font-medium mt-0.5">{studio.teamSize} In-House Designers</p>
            </div>
            <div>
              <span className="text-white/60 block text-[10px] uppercase tracking-wider">Average Scope</span>
              <p className="font-serif text-xl font-medium mt-0.5">{studio.stats.avgSqft}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Badges Bar (VER-08, PUB-02) */}
      <section className="bg-white border-b border-[#E4DED3] py-4 px-6 shadow-sm">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs">
          <span className="font-semibold text-[#1F4E5A] uppercase tracking-wider text-[11px]">
            Trust & Compliance Ledger:
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {studio.badges.map((b) => (
              <div
                key={b.id}
                title={b.detail}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF7F2] border border-[#E4DED3] hover:border-[#B8924A] transition-colors cursor-help"
              >
                <span>{b.icon}</span>
                <span className="font-medium text-[#1B1B1F]">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Profile Body */}
      <main className="max-w-5xl mx-auto py-12 px-6 space-y-16">
        {/* Portfolio Projects Section (PRO-02, PUB-02) */}
        <section className="space-y-6">
          <div className="flex items-end justify-between border-b border-[#E4DED3] pb-3">
            <div>
              <span className="text-xs uppercase tracking-widest text-[#B8924A] font-semibold">
                Curated Work
              </span>
              <h2 className="text-2xl font-serif font-light text-[#1F4E5A] mt-1">
                Selected Architectural Projects
              </h2>
            </div>
            <span className="text-xs text-[#6B7280]">
              {studio.projects.length} Verified Case Studies
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {studio.projects.map((proj) => (
              <div
                key={proj.id}
                className="bg-white rounded-2xl border border-[#E4DED3] overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col"
              >
                <div
                  className="h-64 bg-gray-200 relative overflow-hidden cursor-pointer"
                  onClick={() => setSelectedPhoto(proj.cover)}
                >
                  <img
                    src={proj.cover}
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-3 right-3 text-xs bg-black/60 backdrop-blur text-white px-2.5 py-1 rounded-md">
                    📷 {proj.photos.length} High-Res Photos
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#6B7280] mb-1">
                      <span>{proj.location}</span>
                      <span>{proj.area}</span>
                    </div>
                    <h3 className="text-xl font-serif text-[#1F4E5A] font-medium">{proj.title}</h3>
                    <p className="text-xs text-[#6B7280] mt-2 line-clamp-3 leading-relaxed">
                      {proj.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E4DED3] flex items-center justify-between text-xs">
                    <span className="text-[11px] font-medium text-[#B8924A] bg-[#B8924A]/10 px-2 py-0.5 rounded">
                      {proj.scope}
                    </span>
                    <button
                      onClick={() => setSelectedPhoto(proj.cover)}
                      className="text-[#1F4E5A] font-semibold hover:underline"
                    >
                      View Gallery →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Services & Design Philosophy */}
        <section className="bg-white p-8 rounded-2xl border border-[#E4DED3] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-serif text-xl text-[#1F4E5A] mb-3">Specializations & Capabilities</h3>
            <div className="flex flex-wrap gap-2">
              {studio.specialties.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1 rounded-lg text-xs bg-[#FAF7F2] border border-[#E4DED3] text-[#1F4E5A] font-medium"
                >
                  {s}
                </span>
              ))}
            </div>

            <h4 className="font-serif text-lg text-[#1F4E5A] mt-6 mb-2">Design Language</h4>
            <div className="flex flex-wrap gap-2">
              {studio.designStyles.map((style) => (
                <span
                  key={style}
                  className="px-3 py-1 rounded-lg text-xs bg-[#1F4E5A]/10 text-[#1F4E5A] font-medium"
                >
                  {style}
                </span>
              ))}
            </div>
          </div>

          <div className="border-t md:border-t-0 md:border-l border-[#E4DED3] md:pl-8 space-y-4">
            <h3 className="font-serif text-xl text-[#1F4E5A]">Privacy Protected Direct Contact (PUB-03)</h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              In accordance with marketplace privacy standards, member phone and direct WhatsApp details are
              safeguarded against scrapers and shared only after homeowners connect through our verified consultation flow.
            </p>

            <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#E4DED3] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Registered Mobile:</span>
                <span className="font-mono font-medium">{studio.maskedContact.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Registered Email:</span>
                <span className="font-mono font-medium">{studio.maskedContact.email}</span>
              </div>
              <div className="pt-2 border-t border-[#E4DED3]">
                <span className="text-[#6B7280] block text-[11px] mb-0.5">Physical Studio:</span>
                <span className="text-[#1B1B1F] font-medium">{studio.maskedContact.address}</span>
              </div>
            </div>

            <button
              onClick={() => setShowEnquiryModal(true)}
              className="w-full py-3 bg-[#B8924A] hover:bg-[#A37F3E] text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              Request Design Consultation & Estimate
            </button>
          </div>
        </section>
      </main>

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <img src={selectedPhoto} alt="Project view" className="max-w-full max-h-[85vh] rounded-lg shadow-2xl object-contain" />
            <span className="absolute top-3 right-3 text-white bg-black/60 px-3 py-1 rounded text-xs">
              Click anywhere to close ✕
            </span>
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      {showEnquiryModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E4DED3] animate-in fade-in">
            <div className="flex items-center justify-between border-b border-[#E4DED3] pb-3">
              <h3 className="font-serif text-lg text-[#1F4E5A]">Connect with {studio.displayName}</h3>
              <button
                onClick={() => setShowEnquiryModal(false)}
                className="text-gray-400 hover:text-black text-xl leading-none"
              >
                ✕
              </button>
            </div>

            {enquirySent ? (
              <div className="p-6 text-center space-y-3">
                <span className="text-4xl">🎉</span>
                <h4 className="font-serif text-xl text-[#1F4E5A]">Enquiry Delivered!</h4>
                <p className="text-xs text-[#6B7280]">
                  Your project scope has been dispatched to {studio.displayName}. Their principal designer will contact you within 24 hours.
                </p>
                <button
                  onClick={() => {
                    setEnquirySent(false);
                    setShowEnquiryModal(false);
                  }}
                  className="px-6 py-2 bg-[#1F4E5A] text-white rounded-lg text-xs font-semibold"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEnquirySent(true);
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="block text-[#6B7280] mb-1 font-medium">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikram Malhotra"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#6B7280] mb-1 font-medium">10-Digit Mobile Number</label>
                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    placeholder="9876543210"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[#6B7280] mb-1 font-medium">Estimated Carpet Area</label>
                  <select className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none">
                    <option>Compact 2 BHK (700 - 1,100 sq.ft.)</option>
                    <option>Spacious 3-4 BHK (1,200 - 2,500 sq.ft.)</option>
                    <option>Penthouse / Duplex (2,500+ sq.ft.)</option>
                    <option>Bungalow / Independent Villa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#6B7280] mb-1 font-medium">Brief Requirements</label>
                  <textarea
                    rows={3}
                    placeholder="Tell the studio about your timeline, possession date, or preferred styles..."
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#E4DED3] rounded-lg focus:outline-none"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[#1F4E5A] hover:bg-[#1F4E5A]/90 text-white rounded-xl font-bold shadow-md transition-all text-xs"
                >
                  Send Verified Enquiry →
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
