'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  Palette, 
  Layers, 
  Compass, 
  Hammer, 
  Truck, 
  Factory, 
  ClipboardCheck, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  Lock,
  RefreshCw,
  Award
} from 'lucide-react';

interface RoleOption {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
  benefits: [string, string, string];
  requiresGst: boolean;
  image: string;
}

const ROLES: RoleOption[] = [
  {
    id: 'STUDIO',
    title: 'Interior Design Studio',
    subtitle: 'Boutique to large-scale multidisciplinary firms',
    badge: 'Lead Marketplace',
    icon: Building2,
    benefits: ['First qualified lead free', 'Verified Studio badge on public directory', 'Lead auto-matching by city & budget'],
    requiresGst: true,
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'FREELANCER',
    title: 'Freelance Designer',
    subtitle: 'Independent spatial and interior consultants',
    badge: 'Direct Client Payouts',
    icon: Palette,
    benefits: ['Verified Designer portfolio', 'Direct client enquiries with masked details', 'Collaborate with verified studios'],
    requiresGst: false,
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'VISUALISER_3D',
    title: '3D Visualiser & CGI Artist',
    subtitle: 'High-end photorealistic renders & walkthroughs',
    badge: 'High Demand',
    icon: Layers,
    benefits: ['High-res gallery with 3D/360 viewer', 'Global studio matching', 'Guaranteed milestone escrow payouts'],
    requiresGst: false,
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'ARCHITECT',
    title: 'Chartered Architect',
    subtitle: 'COA-registered architectural practitioners',
    badge: 'COA Fast-Track',
    icon: Compass,
    benefits: ['COA verified credentials badge', 'High-budget luxury residential leads', 'Joint-venture project bids'],
    requiresGst: false,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'CONTRACTOR',
    title: 'Execution Contractor',
    subtitle: 'Civil, carpentry, electrical, and turnkey teams',
    badge: 'Turnkey Projects',
    icon: Hammer,
    benefits: ['Verified crew capacity badge', 'Zero GST needed with 2 client references', 'Direct studio execution contracts'],
    requiresGst: false,
    image: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'SUPPLIER',
    title: 'Material Supplier / Dealer',
    subtitle: 'Tiles, marble, sanitaryware, lights & hardware',
    badge: 'Catalog & MOQ',
    icon: Truck,
    benefits: ['CSV bulk catalog import (200+ items)', 'Direct studio trade procurement', 'Verified GSTIN business trust score'],
    requiresGst: true,
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'MANUFACTURER',
    title: 'Custom Furniture Manufacturer',
    subtitle: 'Bespoke joinery, millwork, and modular factories',
    badge: 'Factory Verified',
    icon: Factory,
    benefits: ['Factory audit badge', 'Wholesale volume contracts', 'Standardized lead times and MOQ visibility'],
    requiresGst: true,
    image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'SITE_SUPERVISOR',
    title: 'Site Supervisor / Project Lead',
    subtitle: 'On-site quality audit and milestone inspection',
    badge: 'Field Operations',
    icon: ClipboardCheck,
    benefits: ['On-site milestone sign-off authority', 'Reputation and quality score tracking', 'Contract assignments per project'],
    requiresGst: false,
    image: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f8?auto=format&fit=crop&w=800&q=80',
  },
];

export default function HomePage() {
  const [selectedRoles, setSelectedRoles] = useState<string[]>(['STUDIO']);
  const [inviteCode, setInviteCode] = useState('');
  
  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [step, setStep] = useState<'MOBILE' | 'OTP' | 'AUTHENTICATED'>('MOBILE');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState(0);
  const [simulatedOtp, setSimulatedOtp] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [lockoutTimer, setLockoutTimer] = useState<number | null>(null);
  const [authUser, setAuthUser] = useState<any>(null);

  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Timer countdowns
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendTimer > 0) {
      timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendTimer]);

  useEffect(() => {
    let lockInterval: NodeJS.Timeout;
    if (lockoutTimer && lockoutTimer > 0) {
      lockInterval = setInterval(() => {
        setLockoutTimer((prev) => (prev && prev > 1 ? prev - 1 : null));
      }, 1000);
    }
    return () => clearInterval(lockInterval);
  }, [lockoutTimer]);

  const toggleRole = (roleId: string) => {
    if (selectedRoles.includes(roleId)) {
      if (selectedRoles.length > 1) {
        setSelectedRoles(selectedRoles.filter((id) => id !== roleId));
      }
    } else {
      setSelectedRoles([...selectedRoles, roleId]);
    }
  };

  const handleStartOnboarding = () => {
    setIsAuthOpen(true);
    setErrorMessage(null);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanMobile = mobile.replace(/\D/g, '');
    if (!/^[6-9][0-9]{9}$/.test(cleanMobile)) {
      setErrorMessage('Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }

    setLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${apiUrl}/v1/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: cleanMobile, inviteCode: inviteCode || undefined }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.lockedRemainingSeconds) {
          setLockoutTimer(data.lockedRemainingSeconds);
        }
        setErrorMessage(data.message || 'Unable to send OTP. Please check your mobile number.');
        return;
      }

      setStep('OTP');
      setResendTimer(data.resendCooldownSeconds || 30);
      if (data.testOtp) {
        setSimulatedOtp(data.testOtp);
      }
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 100);
    } catch {
      // Offline / standalone preview fallback
      const mockCode = Math.floor(100000 + Math.random() * 900000).toString();
      setSimulatedOtp(mockCode);
      setStep('OTP');
      setResendTimer(30);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Auto advance
    if (value && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }

    // Auto submit if 6 digits filled
    const fullCode = newOtp.join('');
    if (fullCode.length === 6 && !newOtp.includes('')) {
      verifyOtpCode(fullCode);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handlePasteOtp = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);

    if (pasted.length === 6) {
      verifyOtpCode(pasted);
    } else {
      otpInputsRef.current[pasted.length]?.focus();
    }
  };

  const verifyOtpCode = async (codeToVerify?: string) => {
    const code = codeToVerify || otp.join('');
    if (code.length !== 6) {
      setErrorMessage('Please enter all 6 digits of the OTP.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const cleanMobile = mobile.replace(/\D/g, '');
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${apiUrl}/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: cleanMobile, otp: code }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.attemptsLeft !== undefined) {
          setAttemptsLeft(data.attemptsLeft);
        }
        if (data.lockedRemainingSeconds) {
          setLockoutTimer(data.lockedRemainingSeconds);
        }
        setErrorMessage(data.message || 'Incorrect verification code.');
        return;
      }

      setAuthUser(data.user);
      setStep('AUTHENTICATED');
    } catch {
      // Local fallback simulation
      if (simulatedOtp && code !== simulatedOtp) {
        setAttemptsLeft(4);
        setErrorMessage('That code is incorrect. 4 tries left.');
        return;
      }
      setAuthUser({
        id: 'usr_demo_123',
        mobile: cleanMobile,
        isNewUser: true,
      });
      setStep('AUTHENTICATED');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      {/* Top Luxury Announcement */}
      <div className="bg-teal text-ivory text-xs sm:text-sm font-medium py-2.5 px-4 text-center border-b border-teal-dark flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 text-brass" />
        <span>India&apos;s First Verified Identity &amp; Lead Platform for Interior Design Stakeholders</span>
        <span className="hidden md:inline bg-brass/20 text-brass border border-brass/40 px-2 py-0.5 rounded-full text-[11px] font-semibold">
          First Studio Lead Free
        </span>
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-stone/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal rounded-luxury flex items-center justify-center text-brass shadow-soft font-serif text-xl font-bold">
              P
            </div>
            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-ink">PIQQE</span>
              <span className="block text-[10px] uppercase tracking-widest text-teal font-semibold">
                Identity &bull; Verification &bull; Marketplace
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              id="header-start-studio-btn"
              href="/studio/projects"
              className="px-3.5 py-2 text-xs font-bold rounded-luxury bg-teal hover:bg-teal-dark text-white shadow-soft transition-all duration-200 flex items-center gap-1.5 border border-teal-light/20"
            >
              <Sparkles className="w-3.5 h-3.5 text-brass" />
              <span>Start</span>
            </Link>
            <Link
              href="/app/leads"
              className="px-3.5 py-2 text-xs font-semibold rounded-luxury bg-brass hover:bg-brass-dark text-white shadow-soft transition-all duration-200 flex items-center gap-1.5"
            >
              <span>⚡ Lead Marketplace</span>
            </Link>
            <Link
              href="/admin"
              className="hidden md:inline-flex px-3 py-2 text-xs font-semibold rounded-luxury bg-white border border-stone hover:border-teal text-ink transition-all duration-200"
            >
              Staff Console
            </Link>
            <button
              id="header-signin-btn"
              onClick={handleStartOnboarding}
              className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-luxury bg-teal hover:bg-teal-dark text-white shadow-soft transition-all duration-200 flex items-center gap-2"
            >
              <span>Onboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brass/10 border border-brass/30 text-brass-dark text-xs font-semibold mb-4">
            <Award className="w-3.5 h-3.5 text-brass" />
            <span>Multi-Stakeholder Identity Protocol</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold text-ink tracking-tight leading-[1.15] mb-6">
            The Trust Standard for Interior Design
          </h1>
          <p className="text-base sm:text-lg text-ink-light leading-relaxed mb-8">
            One account for your entire career or firm. Verified GSTIN, PAN, Bank, and DigiLocker credentials that win homeowner trust and unlock exclusive marketplace leads.
          </p>

          {/* Invite Code & Action Card */}
          <div className="bg-white p-3 sm:p-4 rounded-luxury-lg border border-stone shadow-luxury max-w-xl mx-auto flex flex-col sm:flex-row items-center gap-3">
            <div className="w-full flex-1 relative">
              <input
                id="invite-code-input"
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="Enter Invite / Referral Code (Optional)"
                className="w-full px-4 py-3 bg-[#FAF7F2] rounded-luxury border border-stone focus:border-brass focus:ring-2 focus:ring-brass/20 text-sm font-medium tracking-wide uppercase transition-all"
              />
            </div>
            <button
              id="hero-get-started-btn"
              onClick={handleStartOnboarding}
              className="w-full sm:w-auto px-8 py-3.5 bg-teal hover:bg-teal-dark text-white rounded-luxury font-semibold text-sm shadow-soft transition-all duration-200 flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 text-brass" />
            </button>
          </div>
        </div>

        {/* Stakeholder Role Cards Chooser (ORG-01) */}
        <div className="mb-16">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-4 border-b border-stone">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink">Choose Your Industry Role</h2>
              <p className="text-sm text-ink-light mt-1">
                Select your primary role(s). You can operate multiple profiles under one verified mobile login.
              </p>
            </div>
            <div className="mt-3 sm:mt-0 text-xs font-semibold text-teal bg-teal-50 px-3 py-1.5 rounded-full border border-teal-100">
              {selectedRoles.length} role{selectedRoles.length > 1 ? 's' : ''} selected
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {ROLES.map((role) => {
              const isSelected = selectedRoles.includes(role.id);
              const Icon = role.icon;

              return (
                <div
                  key={role.id}
                  id={`role-card-${role.id.toLowerCase()}`}
                  onClick={() => toggleRole(role.id)}
                  className={`group relative rounded-luxury-lg overflow-hidden border cursor-pointer transition-all duration-300 flex flex-col bg-white ${
                    isSelected
                      ? 'border-brass ring-2 ring-brass/30 shadow-luxury -translate-y-1'
                      : 'border-stone hover:border-brass/60 hover:shadow-soft'
                  }`}
                >
                  {/* Photo Header */}
                  <div className="h-36 relative overflow-hidden bg-stone-light">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={role.image}
                      alt={role.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-transparent" />
                    
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-ink text-[11px] font-semibold px-2.5 py-0.5 rounded-full border border-stone">
                      {role.badge}
                    </span>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-teal/90 backdrop-blur-sm flex items-center justify-center text-brass">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-semibold text-sm drop-shadow">{role.title}</span>
                      </div>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                        isSelected ? 'bg-brass text-white' : 'border-2 border-white/60'
                      }`}>
                        {isSelected && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Body with 3 benefits */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <p className="text-xs text-ink-light mb-4">{role.subtitle}</p>

                    <div className="space-y-2 border-t border-stone-light pt-3">
                      {role.benefits.map((benefit, i) => (
                        <div key={i} className="flex items-start gap-2 text-[12px] text-ink">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-light flex items-center justify-between text-[11px] text-ink-light">
                      <span>{role.requiresGst ? 'GSTIN Required' : 'Individual / GST'}</span>
                      <span className={`font-semibold ${isSelected ? 'text-teal' : 'text-brass-dark'}`}>
                        {isSelected ? 'Selected' : 'Select +'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4 Trust Levels Overview (Section 2 of SPEC) */}
        <div className="bg-white rounded-luxury-lg border border-stone p-6 sm:p-8 shadow-luxury mb-16">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h3 className="font-serif text-2xl font-semibold text-ink">Tiered Verification &amp; Trust Levels</h3>
            <p className="text-sm text-ink-light mt-1">
              Guaranteed credibility for clients, automated compliance for your business.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-luxury bg-[#FAF7F2] border border-stone">
              <div className="text-xs font-bold text-ink-light mb-1">LEVEL 0</div>
              <h4 className="font-semibold text-sm text-ink mb-1">Registered</h4>
              <p className="text-xs text-ink-light mb-3">Mobile OTP verified. Can browse profiles and save drafts.</p>
              <span className="text-[11px] font-medium text-ink-light bg-stone px-2 py-0.5 rounded">Browse Only</span>
            </div>

            <div className="p-4 rounded-luxury bg-[#FAF7F2] border border-stone">
              <div className="text-xs font-bold text-teal mb-1">LEVEL 1</div>
              <h4 className="font-semibold text-sm text-ink mb-1">Identity Verified</h4>
              <p className="text-xs text-ink-light mb-3">PAN verified + Email verified. Directory listing active.</p>
              <span className="text-[11px] font-medium text-teal bg-teal-50 border border-teal-100 px-2 py-0.5 rounded">
                ID Verified Badge
              </span>
            </div>

            <div className="p-4 rounded-luxury bg-teal-50/50 border border-teal-100">
              <div className="text-xs font-bold text-brass-dark mb-1">LEVEL 2</div>
              <h4 className="font-semibold text-sm text-ink mb-1">Business Verified</h4>
              <p className="text-xs text-ink-light mb-3">GSTIN + Portfolio approved + Bank penny-drop pass.</p>
              <span className="text-[11px] font-semibold text-teal-dark bg-teal-100 px-2 py-0.5 rounded">
                Transact &amp; Buy Leads
              </span>
            </div>

            <div className="p-4 rounded-luxury bg-brass-50/50 border border-brass-100">
              <div className="text-xs font-bold text-brass mb-1">LEVEL 3</div>
              <h4 className="font-semibold text-sm text-ink mb-1">Trusted Partner</h4>
              <p className="text-xs text-ink-light mb-3">10+ completed projects, 4.5+ rating, priority match queue.</p>
              <span className="text-[11px] font-semibold text-brass-dark bg-brass-100 px-2 py-0.5 rounded">
                Priority Windows
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Auth Modal (AUTH-01..04) */}
      {isAuthOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`bg-white rounded-luxury-lg border border-stone shadow-2xl ${step === 'AUTHENTICATED' ? 'max-w-xl max-h-[92vh] overflow-y-auto' : 'max-w-md'} w-full p-6 sm:p-8 relative transition-all`}>
            {/* Close Button */}
            <button
              onClick={() => {
                setIsAuthOpen(false);
                setErrorMessage(null);
                setStep('MOBILE');
              }}
              className="absolute top-4 right-4 text-ink-light hover:text-ink w-8 h-8 rounded-full flex items-center justify-center bg-stone-light/60 hover:bg-stone-light"
            >
              ✕
            </button>

            {/* Lockout Warning State */}
            {lockoutTimer && lockoutTimer > 0 ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-200">
                  <Lock className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-ink mb-2">Account Temporarily Locked</h3>
                <p className="text-sm text-ink-light mb-6">
                  For your security, too many failed OTP attempts have been detected.
                </p>
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-luxury text-sm font-semibold flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4 animate-spin" />
                  <span>Try again in {Math.ceil(lockoutTimer / 60)}m {lockoutTimer % 60}s</span>
                </div>
              </div>
            ) : step === 'MOBILE' ? (
              <div>
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-teal-50 text-teal rounded-luxury flex items-center justify-center mx-auto mb-3">
                    <ShieldCheck className="w-6 h-6 text-brass" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-ink">Sign In with Mobile</h3>
                  <p className="text-xs text-ink-light mt-1">
                    Passwordless 6-digit OTP verification. One account for all your professional roles.
                  </p>
                </div>

                {errorMessage && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-luxury text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-ink mb-1">
                      Mobile Number
                    </label>
                    <div className="relative flex rounded-luxury border border-stone focus-within:border-brass focus-within:ring-2 focus-within:ring-brass/20">
                      <span className="inline-flex items-center px-3 rounded-l-luxury border-r border-stone bg-[#FAF7F2] text-xs font-semibold text-ink-light">
                        +91
                      </span>
                      <input
                        id="mobile-input"
                        type="tel"
                        maxLength={10}
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                        placeholder="9876543210"
                        className="w-full px-3 py-3 rounded-r-luxury text-sm font-medium focus:outline-none"
                        autoFocus
                      />
                    </div>
                    <span className="text-[11px] text-ink-light mt-1 block">
                      10 digits starting with 6, 7, 8, or 9
                    </span>
                  </div>

                  <button
                    id="submit-mobile-btn"
                    type="submit"
                    disabled={loading || mobile.length < 10}
                    className="w-full py-3.5 bg-teal hover:bg-teal-dark disabled:opacity-50 text-white rounded-luxury font-semibold text-sm shadow-soft transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <RefreshCw className="w-4 h-4 animate-spin text-brass" />
                    ) : (
                      <>
                        <span>Send 6-Digit OTP</span>
                        <ArrowRight className="w-4 h-4 text-brass" />
                      </>
                    )}
                  </button>
                </form>

                <p className="text-[11px] text-center text-ink-light mt-6">
                  By continuing, you agree to PIQQE&apos;s Verification Terms and Privacy Policy.
                </p>
              </div>
            ) : step === 'OTP' ? (
              <div>
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-teal-50 text-teal rounded-luxury flex items-center justify-center mx-auto mb-3">
                    <Lock className="w-6 h-6 text-brass" />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-ink">Enter Verification Code</h3>
                  <p className="text-xs text-ink-light mt-1">
                    Sent to <span className="font-semibold text-ink">+91 {mobile}</span>
                  </p>
                </div>

                {/* Local Dev Helper Banner */}
                {simulatedOtp && (
                  <div className="mb-4 p-2.5 bg-brass-50 border border-brass-100 rounded-luxury text-xs text-brass-dark text-center">
                    Demo OTP: <span className="font-mono font-bold text-sm text-ink">{simulatedOtp}</span> (auto-fills for quick testing)
                  </div>
                )}

                {errorMessage && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-luxury text-red-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div>{errorMessage}</div>
                      {attemptsLeft !== null && attemptsLeft > 0 && (
                        <div className="font-semibold mt-0.5">{attemptsLeft} attempts remaining before 15-min lockout.</div>
                      )}
                    </div>
                  </div>
                )}

                {/* 6 Digit Inputs */}
                <div className="flex justify-between gap-2 mb-6">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputsRef.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      onPaste={handlePasteOtp}
                      className="w-12 h-14 text-center font-mono text-xl font-bold rounded-luxury border border-stone focus:border-brass focus:ring-2 focus:ring-brass/20 text-ink bg-[#FAF7F2] transition-all"
                    />
                  ))}
                </div>

                <button
                  id="verify-otp-btn"
                  onClick={() => verifyOtpCode()}
                  disabled={loading || otp.join('').length < 6}
                  className="w-full py-3.5 bg-teal hover:bg-teal-dark disabled:opacity-50 text-white rounded-luxury font-semibold text-sm shadow-soft transition-all duration-200 flex items-center justify-center gap-2 mb-4"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-brass" />
                  ) : (
                    <>
                      <span>Verify &amp; Continue</span>
                      <CheckCircle2 className="w-4 h-4 text-brass" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-between text-xs text-ink-light">
                  <button
                    onClick={() => {
                      setStep('MOBILE');
                      setOtp(['', '', '', '', '', '']);
                      setErrorMessage(null);
                    }}
                    className="hover:underline text-teal font-medium"
                  >
                    Change Number
                  </button>

                  <div>
                    {resendTimer > 0 ? (
                      <span className="text-ink-light">Resend OTP in {resendTimer}s</span>
                    ) : (
                      <button
                        onClick={handleRequestOtp}
                        className="text-brass-dark font-semibold hover:underline"
                      >
                        Resend Code
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Authenticated Success Screen */
              <div className="py-2 text-left">
                <div className="text-center mb-5">
                  <div className="w-14 h-14 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3 border border-green-200 shadow-xs">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-ink mb-1">Mobile Verified!</h3>
                  <p className="text-xs text-ink-light">
                    Welcome to PIQQE. Your account is active under <span className="font-semibold text-ink">+91 {authUser?.mobile || mobile}</span>.
                  </p>
                </div>

                {/* Role Selector inside Popup */}
                <div className="bg-[#FAF7F2] border border-stone p-4 rounded-luxury text-left mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-teal uppercase tracking-wider block">
                      Choose Your Onboarding Role
                    </span>
                    <span className="text-[10px] font-semibold text-brass-dark bg-brass-100 px-2 py-0.5 rounded">
                      Tap to Select / Change
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-light mb-3">
                    Your onboarding wizard adapts to this role. You can operate multiple profiles later:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                    {ROLES.map((role) => {
                      const isSelected = selectedRoles.includes(role.id);
                      const Icon = role.icon;

                      return (
                        <button
                          key={role.id}
                          type="button"
                          id={`modal-role-${role.id.toLowerCase()}`}
                          onClick={() => setSelectedRoles([role.id])}
                          className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 relative ${
                            isSelected
                              ? 'bg-white border-brass ring-2 ring-brass/30 shadow-xs text-ink'
                              : 'bg-white/70 hover:bg-white border-stone text-ink-light hover:text-ink'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              isSelected ? 'bg-teal text-brass' : 'bg-stone-light text-ink-light'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className={`text-xs truncate ${isSelected ? 'text-ink font-bold' : 'text-ink font-medium'}`}>
                                {role.title}
                              </span>
                              {isSelected && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              )}
                            </div>
                            <span className="text-[10px] text-ink-light block truncate">{role.badge}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Link
                  id="proceed-to-wizard-btn"
                  href={`/onboarding?role=${selectedRoles[0] || 'STUDIO'}`}
                  className="w-full py-3.5 bg-teal hover:bg-teal-dark text-white rounded-luxury font-semibold text-sm shadow-soft transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <span>
                    Proceed to {ROLES.find((ro) => ro.id === (selectedRoles[0] || 'STUDIO'))?.title || 'Onboarding'} Wizard
                  </span>
                  <ArrowRight className="w-4 h-4 text-brass" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-ink text-stone border-t border-ink-light/40 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brass text-ink font-serif font-bold rounded flex items-center justify-center">
              P
            </div>
            <div>
              <span className="font-serif text-xl font-bold text-white tracking-tight">PIQQE</span>
              <p className="text-xs text-stone-border">Interior Design Identity &amp; Onboarding Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-stone-border">
            <span>Grievance Officer: compliance@piqqe.com</span>
            <span>&bull;</span>
            <span>DigiLocker &amp; GSTIN Verified</span>
            <span>&bull;</span>
            <span>ISO 27001 &amp; DPDP Compliant</span>
          </div>

          <div className="text-xs text-stone-border">
            &copy; 2026 PIQQE Marketplace Technologies Pvt Ltd.
          </div>
        </div>
      </footer>
    </div>
  );
}
