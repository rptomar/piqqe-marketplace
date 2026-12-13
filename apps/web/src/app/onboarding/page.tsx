'use client';

import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { 
  Building2, 
  Palette,
  Hammer,
  Factory,
  Truck,
  Compass,
  Layers,
  ClipboardCheck,
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  Sparkles, 
  Globe, 
  Save, 
  MapPin, 
  Award, 
  FileText, 
  Lock,
  ChevronRight,
  ExternalLink,
  Plus,
  Trash2,
  Upload,
  PhoneCall,
  UserCheck
} from 'lucide-react';
import { 
  SPECIALTIES, 
  DESIGN_STYLES, 
  INDIAN_MAJOR_CITIES, 
  BUDGET_BANDS,
  CONTRACTOR_TRADES,
  SUPPLIER_CATEGORIES,
  StakeholderRole
} from '@piqqe/validation';
import { STAKEHOLDER_PRESETS, StakeholderProfilePreset } from './stakeholder-data';
import { getApiBaseUrl } from '../../lib/api';

// UI Strings for English & Hindi (WIZ-09)
const I18N = {
  en: {
    backToHome: 'Back to Overview',
    autosaved: 'Autosaved just now',
    saving: 'Saving changes...',
    offlineQueue: 'Offline - Changes will sync automatically',
    submitReview: 'Submit Application for Review',
    nextStep: 'Continue to Next Step',
    previousStep: 'Previous Step',
    whyWeAskTitle: 'Why we ask this',
    timeLeftEstimate: 'Estimated time: ~2 mins',
    profileStrength: 'Profile Strength',
    livePreview: 'Live Public Profile Preview',
    badgesEarned: 'Verification Badges (Pending Approval)',
    submitDisabledNotice: 'Complete all required steps marked with * to submit for verification.',
    submittedSuccess: 'Application Submitted for Verification!',
    slaNotice: 'Our ops review team will audit your documents within the guaranteed SLA target.',
  },
  hi: {
    backToHome: 'मुख्य पृष्ठ पर लौटें',
    autosaved: 'स्वतः सहेजा गया',
    saving: 'परिवर्तन सहेजे जा रहे हैं...',
    offlineQueue: 'ऑफ़लाइन - कनेक्शन मिलने पर सिंक होगा',
    submitReview: 'सत्यापन के लिए आवेदन जमा करें',
    nextStep: 'अगले चरण पर जाएं',
    previousStep: 'पिछला चरण',
    whyWeAskTitle: 'हम यह क्यों पूछते हैं',
    timeLeftEstimate: 'अनुमानित समय: ~2 मिनट',
    profileStrength: 'प्रोफ़ाइल शक्ति',
    livePreview: 'लाइव प्रोफ़ाइल पूर्वावलोकन',
    badgesEarned: 'सत्यापन बैज (समीक्षा लंबित)',
    submitDisabledNotice: 'सत्यापन के लिए आवेदन करने हेतु सभी आवश्यक (*) चरणों को पूरा करें।',
    submittedSuccess: 'आवेदन सत्यापन के लिए सफलतापूर्वक जमा कर दिया गया!',
    slaNotice: 'हमारी सत्यापन टीम समय सीमा के भीतर आपके दस्तावेजों की समीक्षा करेगी।',
  },
};

const STAKEHOLDER_TABS: Array<{
  id: StakeholderRole;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}> = [
  { id: 'STUDIO', title: 'Design Studio', icon: Building2, tag: 'Turnkey & Leads' },
  { id: 'FREELANCER', title: 'Freelance Designer', icon: Palette, tag: 'Direct Retainer' },
  { id: 'CONTRACTOR', title: 'Contractor', icon: Hammer, tag: 'Zero GST / 2 Refs' },
  { id: 'MANUFACTURER', title: 'Factory / Millwork', icon: Factory, tag: 'OEM Modular' },
  { id: 'SUPPLIER', title: 'Material Supplier', icon: Truck, tag: 'Bulk Catalog' },
  { id: 'ARCHITECT', title: 'Chartered Architect', icon: Compass, tag: 'COA Registered' },
  { id: 'VISUALISER_3D', title: '3D Visualiser', icon: Layers, tag: 'CGI & 360' },
  { id: 'SITE_SUPERVISOR', title: 'Site Supervisor', icon: ClipboardCheck, tag: 'Field QA' },
];

function OnboardingContent() {
  const searchParams = useSearchParams();
  const rawRole = searchParams.get('role') as StakeholderRole;
  const initialRole: StakeholderRole = STAKEHOLDER_PRESETS[rawRole] ? rawRole : 'STUDIO';

  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const t = I18N[lang];

  // Selected stakeholder role
  const [role, setRole] = useState<StakeholderRole>(initialRole);
  const currentPreset = STAKEHOLDER_PRESETS[role];

  // Wizard Navigation State
  const [activeStep, setActiveStep] = useState<string>('step2_org');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline'>('saved');

  // Form State (Loaded from Stakeholder Presets)
  const [orgData, setOrgData] = useState({
    entityType: currentPreset.entityType,
    legalName: currentPreset.legalName,
    displayName: currentPreset.displayName,
    slug: currentPreset.slug,
    city: currentPreset.city,
    state: currentPreset.state,
    pincode: currentPreset.pincode,
    registeredAddress: currentPreset.registeredAddress,
  });

  const [detailsData, setDetailsData] = useState({
    tagline: currentPreset.tagline,
    about: currentPreset.about,
    foundedYear: currentPreset.foundedYear,
    yearsExperience: currentPreset.yearsExperience,
    teamSize: currentPreset.teamSize,
    specialties: currentPreset.specialties,
    styles: currentPreset.styles,
    languages: currentPreset.languages,
    websiteUrl: currentPreset.websiteUrl,
  });

  const [identityData, setIdentityData] = useState({
    panNumber: currentPreset.panNumber,
    panHolderName: currentPreset.panHolderName,
    gstinNumber: currentPreset.gstinNumber,
    businessProofType: currentPreset.businessProofType,
    coaNumber: currentPreset.coaNumber || '',
  });

  const [payoutData, setPayoutData] = useState({
    payoutType: currentPreset.payoutType,
    accountHolderName: currentPreset.accountHolderName,
    bankAccountNumber: currentPreset.bankAccountNumber,
    confirmBankAccountNumber: currentPreset.confirmBankAccountNumber,
    ifscCode: currentPreset.ifscCode,
    upiId: currentPreset.upiId || '',
  });

  const [prefData, setPrefData] = useState({
    serviceCities: currentPreset.serviceCities,
    budgetBands: currentPreset.budgetBands,
    dailyLeadCap: currentPreset.dailyLeadCap,
    maxActiveProjects: currentPreset.maxActiveProjects,
    availability: 'ACCEPTING',
  });

  const [customMetadata, setCustomMetadata] = useState(currentPreset.customMetadata);

  const [referencesData, setReferencesData] = useState(
    currentPreset.references || [
      {
        name: 'Ar. Rajesh Mathur',
        phone: '+91 98111 23450',
        role: 'Principal Architect (Studio Blueprint)',
        project: '4 BHK Sector 128 Kalpataru Vista Full Fitout',
        verified: true,
      },
      {
        name: 'Sunil Singhania',
        phone: '+91 98101 44552',
        role: 'Client / Homeowner',
        project: 'Turnkey Penthouse Sector 137 Paras Tierea',
        verified: true,
      },
    ]
  );

  const [projects, setProjects] = useState(currentPreset.projects);

  const [agreementsData, setAgreementsData] = useState({
    acceptTerms: true,
    acceptKycProcessing: true,
    acceptPrivacyPolicy: true,
  });

  // Validation Errors & Tooltips
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [slugStatus, setSlugStatus] = useState<{ available: boolean; suggestion?: string } | null>({
    available: true,
  });
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Supplier CSV import state (PRO-11)
  const [csvFileReport, setCsvFileReport] = useState<{
    totalRows: number;
    importedCount: number;
    errorCount: number;
  } | null>(null);

  // Autosave timer ref
  const autosaveTimerRef = useRef<NodeJS.Timeout | null>(null);

  // When user switches stakeholder tab: load preset cleanly
  const switchStakeholderRole = (newRole: StakeholderRole) => {
    setRole(newRole);
    const preset = STAKEHOLDER_PRESETS[newRole];
    setOrgData({
      entityType: preset.entityType,
      legalName: preset.legalName,
      displayName: preset.displayName,
      slug: preset.slug,
      city: preset.city,
      state: preset.state,
      pincode: preset.pincode,
      registeredAddress: preset.registeredAddress,
    });
    setDetailsData({
      tagline: preset.tagline,
      about: preset.about,
      foundedYear: preset.foundedYear,
      yearsExperience: preset.yearsExperience,
      teamSize: preset.teamSize,
      specialties: preset.specialties,
      styles: preset.styles,
      languages: preset.languages,
      websiteUrl: preset.websiteUrl,
    });
    setIdentityData({
      panNumber: preset.panNumber,
      panHolderName: preset.panHolderName,
      gstinNumber: preset.gstinNumber,
      businessProofType: preset.businessProofType,
      coaNumber: preset.coaNumber || '',
    });
    setPayoutData({
      payoutType: preset.payoutType,
      accountHolderName: preset.accountHolderName,
      bankAccountNumber: preset.bankAccountNumber,
      confirmBankAccountNumber: preset.confirmBankAccountNumber,
      ifscCode: preset.ifscCode,
      upiId: preset.upiId || '',
    });
    setPrefData({
      serviceCities: preset.serviceCities,
      budgetBands: preset.budgetBands,
      dailyLeadCap: preset.dailyLeadCap,
      maxActiveProjects: preset.maxActiveProjects,
      availability: 'ACCEPTING',
    });
    setCustomMetadata(preset.customMetadata);
    if (preset.references) setReferencesData(preset.references);
    setProjects(preset.projects);
    setActiveStep('step2_org');
    setIsSubmitted(false);
    setCsvFileReport(null);
  };

  // Steps List dynamically tailored to the Stakeholder Role
  const getStepsForRole = () => {
    const list = [
      { id: 'step2_org', title: role === 'FREELANCER' || role === 'ARCHITECT' || role === 'SITE_SUPERVISOR' ? 'Identity & Handle' : 'Organisation & Slug', weight: 15 },
      { id: 'step3_details', title: role === 'CONTRACTOR' ? 'Trades & Crew Specs' : role === 'MANUFACTURER' ? 'Factory & Machinery' : role === 'SUPPLIER' ? 'Catalog & Terms' : 'Bio, Style & Scope', weight: 20 },
      { 
        id: 'step4_portfolio', 
        title: role === 'SUPPLIER' ? 'Product Catalog *' : role === 'MANUFACTURER' ? 'Factory & Products' : 'Portfolio Showcase *', 
        weight: 20 
      },
      { id: 'step5_identity', title: role === 'ARCHITECT' ? 'COA & PAN Identity' : 'PAN & GSTIN Identity', weight: 20 },
    ];

    // Contractors and Site Supervisors have required Reference Verification
    if (role === 'CONTRACTOR' || role === 'SITE_SUPERVISOR') {
      list.push({ id: 'step6_references', title: '2 Client / Pro References *', weight: 10 });
    }

    list.push(
      { id: 'step7_payout', title: 'Bank / UPI Payout', weight: 15 },
      { id: 'step8_preferences', title: 'Coverage & Capacity', weight: 5 },
      { id: 'step10_agreements', title: 'Consents & Submit', weight: 5 }
    );

    return list;
  };

  const stepsList = getStepsForRole();

  // Profile strength calculation
  const calculateScore = useCallback(() => {
    let score = 0;
    if (orgData.displayName && orgData.slug && orgData.city) score += 20;
    if (detailsData.about.length >= 80 && detailsData.specialties.length > 0) score += 20;
    
    // Identity score
    if (role === 'ARCHITECT') {
      if (identityData.panNumber && identityData.coaNumber) score += 25;
    } else if (currentPreset.requiresGst) {
      if (identityData.panNumber && identityData.gstinNumber) score += 25;
    } else {
      if (identityData.panNumber) score += 25;
    }

    // Payout score
    if ((payoutData.payoutType === 'BANK' && payoutData.bankAccountNumber) || (payoutData.payoutType === 'UPI' && payoutData.upiId)) {
      score += 15;
    }

    if (prefData.serviceCities.length > 0) score += 10;
    if (agreementsData.acceptTerms && agreementsData.acceptKycProcessing) score += 10;
    return Math.min(100, score);
  }, [orgData, detailsData, identityData, payoutData, prefData, agreementsData, role, currentPreset.requiresGst]);

  const profileScore = calculateScore();

  const getNextAction = () => {
    if (profileScore < 20) return 'Complete organisation details (+20%)';
    if (profileScore < 40) return 'Add detailed bio & trade specialties (+20%)';
    if (profileScore < 65) return 'Verify PAN, business or COA credentials (+25%)';
    if (profileScore < 80) return 'Add bank/UPI payout verification (+15%)';
    if (profileScore < 100) return 'Review preferences & accept terms (+10%)';
    return 'All steps complete. Ready for submission!';
  };

  // Trigger autosave (WIZ-01)
  const triggerAutosave = useCallback(() => {
    setSaveStatus('saving');
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);

    autosaveTimerRef.current = setTimeout(() => {
      setSaveStatus('saved');
    }, 600);
  }, []);

  // Inline validation on blur (WIZ-03)
  const validateField = (field: string, value: any) => {
    const errors = { ...fieldErrors };

    if (field === 'panNumber') {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value.toUpperCase())) {
        errors.panNumber = 'Enter a valid 10-character PAN (e.g. ABCDE1234F)';
      } else {
        delete errors.panNumber;
      }
    } else if (field === 'gstinNumber') {
      if (value && value.length > 0) {
        if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(value.toUpperCase())) {
          errors.gstinNumber = 'Enter a valid 15-digit GSTIN (e.g. 09ABCDE1234F1Z5)';
        } else if (identityData.panNumber && value.slice(2, 12).toUpperCase() !== identityData.panNumber.toUpperCase()) {
          errors.gstinNumber = 'This GST number does not match your PAN';
        } else {
          delete errors.gstinNumber;
        }
      } else {
        delete errors.gstinNumber;
      }
    } else if (field === 'coaNumber') {
      if (value && !/^CA\/\d{4}\/\d{5}$/.test(value.trim())) {
        errors.coaNumber = 'Enter a valid COA number (e.g. CA/2018/74219)';
      } else {
        delete errors.coaNumber;
      }
    } else if (field === 'about') {
      if (value.length < 50) {
        errors.about = `Please enter at least 50 characters (currently ${value.length})`;
      } else {
        delete errors.about;
      }
    }

    setFieldErrors(errors);
    triggerAutosave();
  };

  // Check unique slug on blur (ORG-02)
  const handleSlugBlur = async (slugVal: string) => {
    if (!slugVal) return;
    try {
      const apiUrl = getApiBaseUrl();
      const res = await fetch(`${apiUrl}/v1/organisations/check-slug?slug=${encodeURIComponent(slugVal)}`);
      if (res.ok) {
        const data = await res.json();
        setSlugStatus(data);
      }
    } catch {
      // Offline fallback
      setSlugStatus({ available: true });
    }
  };

  // Submission handler (WIZ-04)
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (profileScore < 75) {
      alert(t.submitDisabledNotice);
      return;
    }
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col text-ink">
      {/* Top Bar with Autosave & Language Switcher */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-stone/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-teal text-brass font-serif font-bold rounded flex items-center justify-center text-sm shadow-soft">
                P
              </div>
              <span className="font-serif text-lg font-bold tracking-tight text-ink">PIQQE</span>
            </Link>
            <span className="text-stone-border">&bull;</span>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-teal bg-teal-50 px-2.5 py-1 rounded-full border border-teal-100">
              <ShieldCheck className="w-3.5 h-3.5 text-teal" />
              <span>{currentPreset.title} Onboarding</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Autosave Status Indicator */}
            <div className="flex items-center gap-1.5 text-xs text-ink-light">
              <Save className={`w-3.5 h-3.5 ${saveStatus === 'saving' ? 'text-brass animate-spin' : 'text-green-600'}`} />
              <span className="hidden sm:inline">
                {saveStatus === 'saving' ? t.saving : t.autosaved}
              </span>
            </div>

            {/* Language Selector (WIZ-09) */}
            <div className="flex items-center bg-white rounded-luxury border border-stone p-0.5 text-xs">
              <button
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  lang === 'en' ? 'bg-teal text-white shadow-soft' : 'text-ink-light hover:text-ink'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1 rounded font-medium transition-all ${
                  lang === 'hi' ? 'bg-teal text-white shadow-soft' : 'text-ink-light hover:text-ink'
                }`}
              >
                हिन्दी
              </button>
            </div>

            <Link
              href="/"
              className="text-xs font-semibold text-ink-light hover:text-ink flex items-center gap-1"
            >
              <span>{t.backToHome}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Stakeholder Role Switcher Bar */}
      <section className="bg-white border-b border-stone/80 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal">Switch Stakeholder Flow:</span>
            <span className="text-xs text-ink-light hidden lg:inline">&bull; 2026 Verified Architecture &amp; Execution Ecosystem</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {STAKEHOLDER_TABS.map((tab) => {
              const isSelected = role === tab.id;
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => switchStakeholderRole(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-all ${
                    isSelected
                      ? 'bg-teal text-white shadow-soft ring-1 ring-brass'
                      : 'bg-[#FAF7F2] text-ink-light hover:text-ink hover:bg-stone/50 border border-stone/60'
                  }`}
                >
                  <TabIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-brass' : 'text-ink-light'}`} />
                  <span>{tab.title}</span>
                  {isSelected && (
                    <span className="bg-brass text-white text-[9px] px-1.5 py-0.2 rounded-full font-bold ml-0.5">
                      ACTIVE
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main 3-Column Layout */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ========================================================= */}
          {/* LEFT COLUMN: Vertical Stepper & Strength Ring (WIZ-02)   */}
          {/* ========================================================= */}
          <div className="lg:col-span-3 space-y-6">
            {/* Stakeholder Role Banner Card */}
            <div className="bg-gradient-to-br from-[#1F4E5A] to-[#15363e] text-white p-4 rounded-luxury-lg shadow-soft border border-brass/30">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold tracking-widest uppercase bg-brass text-ink px-2 py-0.5 rounded">
                  {currentPreset.badge}
                </span>
                <span className="text-[10px] text-white/80">{currentPreset.slaTarget}</span>
              </div>
              <h3 className="font-serif text-base font-bold text-white mb-1">
                {currentPreset.title}
              </h3>
              <p className="text-[11px] text-white/80 leading-relaxed mb-2">
                {currentPreset.benefitText}
              </p>
              <div className="text-[10px] text-brass border-t border-white/10 pt-2 flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3 text-brass shrink-0" />
                <span>Noida Expressway &amp; NCR Focused Mock Presets</span>
              </div>
            </div>

            {/* Profile Strength Card */}
            <div className="bg-white rounded-luxury-lg border border-stone p-5 shadow-luxury">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-teal">
                  {t.profileStrength}
                </span>
                <span className="text-sm font-serif font-bold text-ink">{profileScore}%</span>
              </div>

              {/* Progress Ring Bar */}
              <div className="w-full bg-stone-light h-2.5 rounded-full overflow-hidden mb-3">
                <div
                  className="bg-brass h-full transition-all duration-500 rounded-full"
                  style={{ width: `${profileScore}%` }}
                />
              </div>

              {/* Next Best Action (WIZ-02) */}
              <div className="bg-[#FAF7F2] p-3 rounded-luxury border border-stone-light text-xs">
                <div className="flex items-start gap-1.5 text-ink">
                  <Sparkles className="w-3.5 h-3.5 text-brass shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block text-teal-dark mb-0.5">Next Best Action</span>
                    <span className="text-ink-light leading-snug">{getNextAction()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stepper Navigation */}
            <nav className="bg-white rounded-luxury-lg border border-stone p-3 shadow-soft space-y-1">
              {stepsList.map((st, idx) => {
                const isActive = activeStep === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => setActiveStep(st.id)}
                    className={`w-full text-left p-3 rounded-luxury text-xs font-medium transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-teal text-white shadow-soft'
                        : 'text-ink-light hover:bg-[#FAF7F2] hover:text-ink'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isActive ? 'bg-brass text-white' : 'bg-stone text-ink-light'
                      }`}>
                        {idx + 1}
                      </span>
                      <span>{st.title}</span>
                    </div>
                    {isActive && <ChevronRight className="w-4 h-4 text-brass" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* ========================================================= */}
          {/* CENTER COLUMN: Step Form Content                          */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 bg-white rounded-luxury-lg border border-stone p-6 sm:p-8 shadow-luxury">
            {isSubmitted ? (
              <div className="text-center py-10 animate-in zoom-in-95">
                <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-200">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="font-serif text-2xl font-bold text-ink mb-2">
                  {t.submittedSuccess}
                </h3>
                <p className="text-sm text-ink-light mb-6 leading-relaxed">
                  {t.slaNotice}
                </p>
                <div className="bg-[#FAF7F2] p-4 rounded-luxury border border-stone text-xs text-left mb-6 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-ink-light">Application ID:</span>
                    <span className="font-mono font-bold text-ink">APP-2026-{role}-8902</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-light">Target SLA:</span>
                    <span className="font-bold text-teal">{currentPreset.slaTarget}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-light">Assigned Review Tier:</span>
                    <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[11px]">
                      Level 2 Business Verified Audit
                    </span>
                  </div>
                </div>
                <Link
                  href="/"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-teal hover:bg-teal-dark text-white rounded-luxury font-semibold text-sm shadow-soft"
                >
                  <span>Return to Home Dashboard</span>
                  <ArrowRight className="w-4 h-4 text-brass" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* STEP 2: Organisation & Slug */}
                {activeStep === 'step2_org' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        {role === 'FREELANCER' || role === 'ARCHITECT' || role === 'SITE_SUPERVISOR' 
                          ? 'Professional Identity & Handle' 
                          : 'Organisation & Business Identity'}
                      </h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        Your registered brand identity and unique public directory handle.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        {role === 'FREELANCER' || role === 'ARCHITECT' || role === 'SITE_SUPERVISOR' 
                          ? 'Full Legal Practitioner Name *' 
                          : 'Legal Business Name *'}
                      </label>
                      <input
                        type="text"
                        value={orgData.legalName}
                        onChange={(e) => setOrgData({ ...orgData, legalName: e.target.value })}
                        onBlur={() => validateField('legalName', orgData.legalName)}
                        className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-medium focus:border-brass focus:ring-2 focus:ring-brass/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        Display Name (shown to clients &amp; studios) *
                      </label>
                      <input
                        type="text"
                        value={orgData.displayName}
                        onChange={(e) => setOrgData({ ...orgData, displayName: e.target.value })}
                        onBlur={() => validateField('displayName', orgData.displayName)}
                        className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-medium focus:border-brass focus:ring-2 focus:ring-brass/20"
                      />
                    </div>

                    {/* Slug Input with URL Preview (ORG-02) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-ink">
                          Custom Profile URL Handle *
                        </label>
                        {slugStatus?.available ? (
                          <span className="text-[11px] font-semibold text-green-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Handle Available
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-red-600">Handle Taken</span>
                        )}
                      </div>

                      <div className="flex rounded-luxury border border-stone focus-within:border-brass focus-within:ring-2 focus-within:ring-brass/20">
                        <span className="inline-flex items-center px-3 rounded-l-luxury border-r border-stone bg-[#FAF7F2] text-xs text-ink-light font-mono">
                          piqqe.com/{role.toLowerCase()}s/
                        </span>
                        <input
                          type="text"
                          value={orgData.slug}
                          onChange={(e) => setOrgData({ ...orgData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                          onBlur={(e) => handleSlugBlur(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-r-luxury text-sm font-medium focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* City & State */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-ink mb-1">Operating City *</label>
                        <select
                          value={orgData.city}
                          onChange={(e) => setOrgData({ ...orgData, city: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-medium focus:border-brass"
                        >
                          <option value="Noida">Noida (UP)</option>
                          <option value="Greater Noida">Greater Noida (UP)</option>
                          <option value="Delhi NCR">Delhi NCR</option>
                          <option value="Gurugram">Gurugram (HR)</option>
                          <option value="Mumbai">Mumbai (MH)</option>
                          <option value="Bengaluru">Bengaluru (KA)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-ink mb-1">Pincode *</label>
                        <input
                          type="text"
                          maxLength={6}
                          value={orgData.pincode}
                          onChange={(e) => setOrgData({ ...orgData, pincode: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-medium focus:border-brass"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        {role === 'MANUFACTURER' ? 'Factory / Workshop Address *' : 'Registered Office Address *'}
                      </label>
                      <textarea
                        rows={2}
                        value={orgData.registeredAddress}
                        onChange={(e) => setOrgData({ ...orgData, registeredAddress: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-luxury border border-stone text-sm focus:border-brass"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 3: Details, Bio & Trade / Factory Specs */}
                {activeStep === 'step3_details' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        {role === 'CONTRACTOR' ? 'Trades & Execution Capacity' : role === 'MANUFACTURER' ? 'Factory Specs & Machinery' : role === 'SUPPLIER' ? 'Supply Terms & Sourcing' : 'Bio, Style & Experience'}
                      </h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        Tailored technical credentials verified for project routing and studio collaboration.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">Professional Tagline *</label>
                      <input
                        type="text"
                        value={detailsData.tagline}
                        onChange={(e) => setDetailsData({ ...detailsData, tagline: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">About &amp; Overview *</label>
                      <textarea
                        rows={4}
                        value={detailsData.about}
                        onChange={(e) => setDetailsData({ ...detailsData, about: e.target.value })}
                        onBlur={() => validateField('about', detailsData.about)}
                        className={`w-full px-3.5 py-2 rounded-luxury border text-sm ${
                          fieldErrors.about ? 'border-red-500' : 'border-stone focus:border-brass'
                        }`}
                      />
                      {fieldErrors.about && (
                        <span className="text-[11px] text-red-600 font-semibold">{fieldErrors.about}</span>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-ink mb-1">Founded</label>
                        <input
                          type="number"
                          value={detailsData.foundedYear}
                          onChange={(e) => setDetailsData({ ...detailsData, foundedYear: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-luxury border border-stone text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-ink mb-1">Experience (Yrs)</label>
                        <input
                          type="number"
                          value={detailsData.yearsExperience}
                          onChange={(e) => setDetailsData({ ...detailsData, yearsExperience: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-luxury border border-stone text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-ink mb-1">Team / Crew</label>
                        <input
                          type="number"
                          value={detailsData.teamSize}
                          onChange={(e) => setDetailsData({ ...detailsData, teamSize: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-luxury border border-stone text-xs"
                        />
                      </div>
                    </div>

                    {/* Contractor-Specific Execution Details */}
                    {role === 'CONTRACTOR' && (
                      <div className="bg-[#FAF7F2] p-4 rounded-luxury border border-stone space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase">
                          <Hammer className="w-4 h-4 text-brass" />
                          <span>Contractor Crew &amp; Trade Capacity (2026 Standards)</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-ink-light block">Active Sites Capacity:</span>
                            <span className="font-bold text-ink">Up to 5 Concurrent Luxury Sites</span>
                          </div>
                          <div>
                            <span className="text-ink-light block">Master Carpenters &amp; Karigars:</span>
                            <span className="font-bold text-ink">32 In-House Skilled Tradesmen</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-ink block mb-1.5">Covered Trades:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {CONTRACTOR_TRADES.slice(0, 6).map((t) => (
                              <span key={t} className="bg-white border border-stone px-2 py-0.5 rounded text-[11px] font-medium text-ink">
                                &bull; {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Manufacturer-Specific Factory Specs */}
                    {role === 'MANUFACTURER' && (
                      <div className="bg-[#FAF7F2] p-4 rounded-luxury border border-stone space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase">
                          <Factory className="w-4 h-4 text-brass" />
                          <span>Factory Specifications &amp; Production Metrics</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-ink-light block">Workshop Floor Area:</span>
                            <span className="font-bold text-ink">14,500 sq.ft. (Sector 80, Noida)</span>
                          </div>
                          <div>
                            <span className="text-ink-light block">Standard Dispatch SLA:</span>
                            <span className="font-bold text-teal">18 Working Days from Approved DWG</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-ink block mb-1">Key Installed Machinery:</span>
                          <ul className="text-[11px] text-ink-light space-y-1 list-disc pl-4">
                            <li>Homag Centateq 3-Axis CNC Router &amp; Multi-Bore Line</li>
                            <li>Biesse Akron 1300 PUR Zero-Joint Edge Bander</li>
                            <li>Dust-Free Positive Pressure PU Spray &amp; Baking Booth</li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Supplier-Specific Wholesale Specs */}
                    {role === 'SUPPLIER' && (
                      <div className="bg-[#FAF7F2] p-4 rounded-luxury border border-stone space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase">
                          <Truck className="w-4 h-4 text-brass" />
                          <span>Studio Wholesale Terms &amp; Sample Dispatch</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-ink-light block">Studio Trade Discount:</span>
                            <span className="font-bold text-emerald-700">28% off MRP for Verified Studios</span>
                          </div>
                          <div>
                            <span className="text-ink-light block">Sample Kit Delivery SLA:</span>
                            <span className="font-bold text-teal">24-Hour Express Dispatch in NCR</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 3D Visualiser Specific Rate Specs */}
                    {role === 'VISUALISER_3D' && (
                      <div className="bg-[#FAF7F2] p-4 rounded-luxury border border-stone space-y-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-teal uppercase">
                          <Layers className="w-4 h-4 text-brass" />
                          <span>CGI Software Stack &amp; SLA</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-ink-light block">Rate per 4K View:</span>
                            <span className="font-bold text-ink">₹3,500 / Shot (2 Free Revisions)</span>
                          </div>
                          <div>
                            <span className="text-ink-light block">Standard Turnaround:</span>
                            <span className="font-bold text-teal">48 Hours</span>
                          </div>
                        </div>
                        <div className="text-[11px] text-ink-light pt-1">
                          Stack: 3ds Max 2026 &bull; Corona 11 &bull; Unreal Engine 5.4 &bull; Marvelous Designer
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 4: Portfolio Projects or Product Catalog */}
                {activeStep === 'step4_portfolio' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        {role === 'SUPPLIER' ? 'Wholesale Product Catalog' : 'Showcase &amp; Portfolio'}
                      </h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        {role === 'SUPPLIER' 
                          ? 'Upload product SKUs or test the automated bulk catalog CSV parser.' 
                          : 'High-resolution images demonstrating verified project execution.'}
                      </p>
                    </div>

                    {role === 'SUPPLIER' ? (
                      /* Supplier CSV Bulk Import Tab (PRO-11) */
                      <div className="space-y-4">
                        <div className="border-2 border-dashed border-stone rounded-luxury p-6 text-center bg-[#FAF7F2]">
                          <Upload className="w-8 h-8 text-teal mx-auto mb-2" />
                          <h4 className="font-semibold text-sm text-ink mb-1">Bulk Product Catalog Import (CSV)</h4>
                          <p className="text-xs text-ink-light mb-4">
                            Import up to 1,000 SKUs with marble dimensions, finish, brand, MRP, and studio trade price.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setCsvFileReport({
                                totalRows: 240,
                                importedCount: 228,
                                errorCount: 12,
                              });
                            }}
                            className="px-4 py-2 bg-teal text-white rounded-luxury text-xs font-semibold shadow-soft hover:bg-teal-dark"
                          >
                            Simulate 240 SKUs CSV Import
                          </button>
                        </div>

                        {csvFileReport && (
                          <div className="p-4 bg-white rounded-luxury border border-stone shadow-soft text-xs space-y-2">
                            <div className="flex justify-between font-semibold">
                              <span>CSV Parse Results:</span>
                              <span className="text-teal font-bold">{csvFileReport.importedCount} / {csvFileReport.totalRows} Verified SKUs Added</span>
                            </div>
                            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded text-emerald-800 text-[11px] flex items-center justify-between">
                              <span>Italian Statuario, Quartz, Blum Hinges, &amp; LED profiles mapped.</span>
                              <span className="font-bold text-emerald-900">Ready in Trade Catalog</span>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Standard Visual Portfolio List */
                      <div className="space-y-4">
                        {projects.map((proj) => (
                          <div key={proj.id} className="p-3.5 rounded-luxury border border-stone bg-[#FAF7F2] flex gap-3 items-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={proj.coverUrl}
                              alt={proj.title}
                              className="w-16 h-16 rounded object-cover border border-stone shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h5 className="font-semibold text-xs text-ink truncate">{proj.title}</h5>
                              <p className="text-[11px] text-ink-light line-clamp-1 mt-0.5">{proj.description}</p>
                              <div className="flex items-center gap-2 mt-1 text-[10px] text-teal font-semibold">
                                <span>{proj.city}</span>
                                <span>&bull;</span>
                                <span>{proj.imagesCount} High-Res Photos</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 5: Identity, PAN, GSTIN & COA */}
                {activeStep === 'step5_identity' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">
                        {role === 'ARCHITECT' ? 'COA & Tax Credentials' : 'Identity & Tax Verification'}
                      </h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        Automated checks verify statutory credentials against government registries.
                      </p>
                    </div>

                    {/* Sensitive Info Banner */}
                    <div className="bg-brass-50 border border-brass-100 p-3.5 rounded-luxury text-xs text-brass-dark flex items-start gap-2.5">
                      <Lock className="w-4 h-4 shrink-0 text-brass mt-0.5" />
                      <div>
                        <span className="font-bold block text-ink">Field-Level Encryption &amp; Privacy (SEC-03)</span>
                        <span>
                          Tax documents are encrypted at rest. PAN and bank details are masked and never made public.
                        </span>
                      </div>
                    </div>

                    {/* Architect COA Field */}
                    {role === 'ARCHITECT' && (
                      <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-luxury space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-teal">
                            Council of Architecture (COA) Registration *
                          </label>
                          <span className="text-[10px] bg-teal text-white px-2 py-0.5 rounded font-bold">
                            COA Fast-Track
                          </span>
                        </div>
                        <input
                          type="text"
                          value={identityData.coaNumber}
                          onChange={(e) => setIdentityData({ ...identityData, coaNumber: e.target.value.toUpperCase() })}
                          onBlur={() => validateField('coaNumber', identityData.coaNumber)}
                          className="w-full px-3.5 py-2.5 rounded-luxury border border-teal-300 text-sm font-mono"
                          placeholder="CA/2018/74219"
                        />
                        {fieldErrors.coaNumber && (
                          <span className="text-[11px] text-red-600 font-semibold">{fieldErrors.coaNumber}</span>
                        )}
                        <p className="text-[11px] text-teal-dark">
                          Verified against the live Council of Architecture Gazette Registry.
                        </p>
                      </div>
                    )}

                    {/* PAN Input */}
                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">
                        {role === 'FREELANCER' || role === 'SITE_SUPERVISOR' ? 'Practitioner Individual PAN *' : 'Entity / Director PAN *'}
                      </label>
                      <input
                        type="text"
                        maxLength={10}
                        value={identityData.panNumber}
                        onChange={(e) => setIdentityData({ ...identityData, panNumber: e.target.value.toUpperCase() })}
                        onBlur={() => validateField('panNumber', identityData.panNumber)}
                        className={`w-full px-3.5 py-2.5 rounded-luxury border text-sm font-mono uppercase ${
                          fieldErrors.panNumber ? 'border-red-500' : 'border-stone focus:border-brass'
                        }`}
                      />
                      {fieldErrors.panNumber && (
                        <span className="text-[11px] text-red-600 font-semibold mt-1 block">{fieldErrors.panNumber}</span>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-1">PAN Holder Name *</label>
                      <input
                        type="text"
                        value={identityData.panHolderName}
                        onChange={(e) => setIdentityData({ ...identityData, panHolderName: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm"
                      />
                    </div>

                    {/* GSTIN Field (Mandatory for Studio, Manufacturer, Supplier; Optional for Contractor/Freelancer) */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-ink">
                          15-Digit GSTIN Number {currentPreset.requiresGst ? '*' : '(Optional for Zero-GST Route)'}
                        </label>
                        {!currentPreset.requiresGst && (
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold">
                            Exempt Under ₹20L / 2 References Route
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        maxLength={15}
                        value={identityData.gstinNumber}
                        onChange={(e) => setIdentityData({ ...identityData, gstinNumber: e.target.value.toUpperCase() })}
                        onBlur={() => validateField('gstinNumber', identityData.gstinNumber)}
                        placeholder={currentPreset.requiresGst ? '09ABCDE1234F1Z5' : 'Optional (Leave blank if un-registered)'}
                        className={`w-full px-3.5 py-2.5 rounded-luxury border text-sm font-mono uppercase ${
                          fieldErrors.gstinNumber ? 'border-red-500' : 'border-stone focus:border-brass'
                        }`}
                      />
                      {fieldErrors.gstinNumber && (
                        <span className="text-[11px] text-red-600 font-semibold mt-1 block">{fieldErrors.gstinNumber}</span>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 6: References for Contractors & Supervisors */}
                {activeStep === 'step6_references' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">Client &amp; Architect References</h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        2 verified professional references required for turnkey contractors and site leads (KYC-09).
                      </p>
                    </div>

                    <div className="space-y-4">
                      {referencesData.map((ref, idx) => (
                        <div key={idx} className="p-4 rounded-luxury border border-stone bg-[#FAF7F2] space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-teal uppercase">Reference #{idx + 1}</span>
                            <span className="text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                              <UserCheck className="w-3 h-3" /> Audit Verified
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-ink mb-1">Contact Name *</label>
                              <input
                                type="text"
                                value={ref.name}
                                onChange={(e) => {
                                  const updated = [...referencesData];
                                  updated[idx].name = e.target.value;
                                  setReferencesData(updated);
                                }}
                                className="w-full px-3 py-1.5 rounded-luxury border border-stone text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-ink mb-1">Mobile Number *</label>
                              <input
                                type="text"
                                value={ref.phone}
                                onChange={(e) => {
                                  const updated = [...referencesData];
                                  updated[idx].phone = e.target.value;
                                  setReferencesData(updated);
                                }}
                                className="w-full px-3 py-1.5 rounded-luxury border border-stone text-xs font-mono"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-ink mb-1">Professional Role *</label>
                              <input
                                type="text"
                                value={ref.role}
                                onChange={(e) => {
                                  const updated = [...referencesData];
                                  updated[idx].role = e.target.value;
                                  setReferencesData(updated);
                                }}
                                className="w-full px-3 py-1.5 rounded-luxury border border-stone text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-ink mb-1">Executed Project *</label>
                              <input
                                type="text"
                                value={ref.project}
                                onChange={(e) => {
                                  const updated = [...referencesData];
                                  updated[idx].project = e.target.value;
                                  setReferencesData(updated);
                                }}
                                className="w-full px-3 py-1.5 rounded-luxury border border-stone text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* STEP 7: Payouts */}
                {activeStep === 'step7_payout' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">Payout &amp; Settlement Account</h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        NPCI penny-drop verified for marketplace payouts and client contract milestones.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPayoutData({ ...payoutData, payoutType: 'BANK' })}
                        className={`px-4 py-2 rounded-luxury text-xs font-semibold ${
                          payoutData.payoutType === 'BANK' ? 'bg-teal text-white shadow-soft' : 'bg-[#FAF7F2] border border-stone text-ink'
                        }`}
                      >
                        Bank Account (NEFT/RTGS)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayoutData({ ...payoutData, payoutType: 'UPI' })}
                        className={`px-4 py-2 rounded-luxury text-xs font-semibold ${
                          payoutData.payoutType === 'UPI' ? 'bg-teal text-white shadow-soft' : 'bg-[#FAF7F2] border border-stone text-ink'
                        }`}
                      >
                        UPI ID (Instant Settlement)
                      </button>
                    </div>

                    {payoutData.payoutType === 'UPI' ? (
                      <div>
                        <label className="block text-xs font-semibold text-ink mb-1">UPI ID *</label>
                        <input
                          type="text"
                          value={payoutData.upiId}
                          onChange={(e) => setPayoutData({ ...payoutData, upiId: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-mono"
                          placeholder="yourname@okhdfcbank"
                        />
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1">Account Holder Name *</label>
                          <input
                            type="text"
                            value={payoutData.accountHolderName}
                            onChange={(e) => setPayoutData({ ...payoutData, accountHolderName: e.target.value })}
                            className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-ink mb-1">Account Number *</label>
                            <input
                              type="password"
                              value={payoutData.bankAccountNumber}
                              onChange={(e) => setPayoutData({ ...payoutData, bankAccountNumber: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-ink mb-1">Confirm Account *</label>
                            <input
                              type="text"
                              value={payoutData.confirmBankAccountNumber}
                              onChange={(e) => setPayoutData({ ...payoutData, confirmBankAccountNumber: e.target.value })}
                              className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-mono"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-ink mb-1">IFSC Code *</label>
                          <input
                            type="text"
                            maxLength={11}
                            value={payoutData.ifscCode}
                            onChange={(e) => setPayoutData({ ...payoutData, ifscCode: e.target.value.toUpperCase() })}
                            className="w-full px-3.5 py-2.5 rounded-luxury border border-stone text-sm font-mono uppercase"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* STEP 8: Preferences & Capacity */}
                {activeStep === 'step8_preferences' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">Service Coverage &amp; Capacity</h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        Routing and notification radius for Noida Expressway, Greater Noida and NCR.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-2">Active Service Corridors *</label>
                      <div className="flex flex-wrap gap-2">
                        {['Noida (Expressway & Central)', 'Greater Noida', 'Delhi NCR', 'Gurugram'].map((city) => {
                          const isSel = prefData.serviceCities.includes(city);
                          return (
                            <button
                              key={city}
                              type="button"
                              onClick={() => {
                                if (isSel) {
                                  if (prefData.serviceCities.length > 1) {
                                    setPrefData({ ...prefData, serviceCities: prefData.serviceCities.filter((c) => c !== city) });
                                  }
                                } else {
                                  setPrefData({ ...prefData, serviceCities: [...prefData.serviceCities, city] });
                                }
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                                isSel ? 'bg-teal text-white shadow-soft' : 'bg-[#FAF7F2] text-ink-light border border-stone'
                              }`}
                            >
                              {city}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink mb-2">Preferred Project Budgets *</label>
                      <div className="space-y-2">
                        {BUDGET_BANDS.map((band) => (
                          <label key={band} className="flex items-center gap-2 text-xs text-ink cursor-pointer">
                            <input
                              type="checkbox"
                              checked={prefData.budgetBands.includes(band)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setPrefData({ ...prefData, budgetBands: [...prefData.budgetBands, band] });
                                } else if (prefData.budgetBands.length > 1) {
                                  setPrefData({ ...prefData, budgetBands: prefData.budgetBands.filter((b) => b !== band) });
                                }
                              }}
                              className="rounded text-teal"
                            />
                            <span>{band}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 10: Agreements & Consents */}
                {activeStep === 'step10_agreements' && (
                  <div className="space-y-5 animate-in fade-in">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-ink">Agreements &amp; Consents</h3>
                      <p className="text-xs text-ink-light mt-0.5">
                        Please review and accept platform standards before final submission.
                      </p>
                    </div>

                    <div className="space-y-3 bg-[#FAF7F2] p-4 rounded-luxury border border-stone text-xs">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreementsData.acceptTerms}
                          onChange={(e) => setAgreementsData({ ...agreementsData, acceptTerms: e.target.checked })}
                          className="mt-0.5 rounded text-teal"
                        />
                        <span className="text-ink">
                          I agree to PIQQE Platform Terms of Service for {currentPreset.title}s.
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreementsData.acceptKycProcessing}
                          onChange={(e) => setAgreementsData({ ...agreementsData, acceptKycProcessing: e.target.checked })}
                          className="mt-0.5 rounded text-teal"
                        />
                        <span className="text-ink">
                          I consent to automated PAN, GSTIN, and Bank / UPI verification through licensed government providers.
                        </span>
                      </label>

                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={agreementsData.acceptPrivacyPolicy}
                          onChange={(e) => setAgreementsData({ ...agreementsData, acceptPrivacyPolicy: e.target.checked })}
                          className="mt-0.5 rounded text-teal"
                        />
                        <span className="text-ink">
                          I acknowledge the Privacy Policy, PII data-masking rules and Grievance redressal policy.
                        </span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      disabled={profileScore < 75}
                      className="w-full py-4 bg-teal hover:bg-teal-dark disabled:opacity-50 text-white rounded-luxury font-semibold text-sm shadow-soft transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <span>{t.submitReview}</span>
                      <ArrowRight className="w-4 h-4 text-brass" />
                    </button>
                  </div>
                )}

                {/* Step Navigation Buttons */}
                <div className="pt-4 border-t border-stone flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      const idx = stepsList.findIndex((s) => s.id === activeStep);
                      if (idx > 0) setActiveStep(stepsList[idx - 1].id);
                    }}
                    className="px-4 py-2 text-xs font-semibold text-ink-light hover:text-ink flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{t.previousStep}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const idx = stepsList.findIndex((s) => s.id === activeStep);
                      if (idx < stepsList.length - 1) setActiveStep(stepsList[idx + 1].id);
                    }}
                    className="px-5 py-2.5 bg-teal hover:bg-teal-dark text-white rounded-luxury text-xs font-semibold shadow-soft flex items-center gap-1.5"
                  >
                    <span>{t.nextStep}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-brass" />
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: Live Public Profile Preview (PRO-09)        */}
          {/* ========================================================= */}
          <div className="lg:col-span-4 sticky top-24">
            <div className="bg-white rounded-luxury-lg border border-stone shadow-luxury overflow-hidden">
              <div className="bg-teal text-white p-3 px-4 flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-brass" />
                  <span>{t.livePreview}</span>
                </div>
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded text-white font-mono">
                  /{role.toLowerCase()}s/{orgData.slug || 'handle'}
                </span>
              </div>

              {/* Cover Header */}
              <div className="h-32 bg-stone-light relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={projects[0]?.coverUrl || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80'}
                  alt="Cover"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                
                {/* Logo / Monogram Badge */}
                <div className="absolute -bottom-4 left-4 w-12 h-12 bg-white rounded-luxury border border-stone shadow-soft flex items-center justify-center font-serif text-xl font-bold text-teal">
                  {orgData.displayName.slice(0, 1) || 'P'}
                </div>
              </div>

              {/* Preview Body */}
              <div className="pt-6 p-4 space-y-3.5">
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-serif text-base font-bold text-ink truncate">
                      {orgData.displayName || 'Your Brand Name'}
                    </h4>
                    <span className="inline-flex items-center text-teal" title="Verified Credential">
                      <ShieldCheck className="w-4 h-4 text-teal" />
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-ink-light mt-0.5">
                    <MapPin className="w-3 h-3 text-brass" />
                    <span>{orgData.city}, India &bull; {detailsData.yearsExperience} yrs active</span>
                  </div>
                </div>

                <p className="text-xs text-ink-light italic line-clamp-2">
                  &ldquo;{detailsData.tagline}&rdquo;
                </p>

                {/* Role Specific Verified Pill Badges */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] font-semibold bg-teal-50 text-teal px-2 py-0.5 rounded border border-teal-100 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {role} Verified
                  </span>

                  {role === 'ARCHITECT' && (
                    <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                      <Award className="w-3 h-3 text-emerald-700" /> COA: {identityData.coaNumber || 'CA/2018/74219'}
                    </span>
                  )}

                  {role === 'CONTRACTOR' && (
                    <span className="text-[10px] font-semibold bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200 flex items-center gap-1">
                      <Hammer className="w-3 h-3 text-amber-700" /> 32 Karigars &bull; 2 Refs
                    </span>
                  )}

                  {role === 'MANUFACTURER' && (
                    <span className="text-[10px] font-semibold bg-blue-50 text-blue-900 px-2 py-0.5 rounded border border-blue-200 flex items-center gap-1">
                      <Factory className="w-3 h-3 text-blue-700" /> 14,500 sq.ft. Factory
                    </span>
                  )}

                  {role === 'SUPPLIER' && (
                    <span className="text-[10px] font-semibold bg-purple-50 text-purple-900 px-2 py-0.5 rounded border border-purple-200 flex items-center gap-1">
                      <Truck className="w-3 h-3 text-purple-700" /> 28% Trade Discount
                    </span>
                  )}

                  {role === 'VISUALISER_3D' && (
                    <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-900 px-2 py-0.5 rounded border border-indigo-200 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-indigo-700" /> 48h Turnaround
                    </span>
                  )}
                </div>

                {/* Specialties */}
                <div>
                  <span className="text-[10px] font-bold uppercase text-ink-light block mb-1">Key Focus</span>
                  <div className="flex flex-wrap gap-1">
                    {detailsData.specialties.slice(0, 3).map((s) => (
                      <span key={s} className="bg-[#FAF7F2] border border-stone text-[10px] font-medium text-ink px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Projects Grid Preview */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold uppercase text-ink-light block">
                      {role === 'SUPPLIER' ? 'Wholesale Catalog' : `Showcase (${projects.length})`}
                    </span>
                    <span className="text-[10px] text-teal font-semibold">Verified Portfolio</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {projects.slice(0, 2).map((p) => (
                      <div key={p.id} className="relative rounded overflow-hidden aspect-video border border-stone group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.coverUrl}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent flex items-end p-1">
                          <span className="text-[9px] text-white font-medium truncate drop-shadow">{p.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Masked Contact Guarantee */}
                <div className="pt-2 border-t border-stone-light">
                  <div className="bg-[#FAF7F2] p-2 rounded text-[10px] text-ink-light text-center border border-stone">
                    <Lock className="w-3 h-3 inline mr-1 text-teal" />
                    <span>Direct contact shared upon verified inquiry release</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function OnboardingWizardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center text-sm font-semibold text-teal">Loading PIQQE Onboarding...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}
