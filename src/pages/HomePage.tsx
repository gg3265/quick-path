import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Dna,
  Droplet,
  FlaskConical,
  Home,
  Layers,
  MessageCircle,
  Microscope,
  PackageCheck,
  Phone,
  ScanSearch,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SearchBox } from '../components/SearchBox';
import { TestCard } from '../components/TestCard';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  DIAGNOSTIC_DISCIPLINES,
  formatMrp,
  formatTat,
} from '../services/catalogService';
import type { DiagnosticDiscipline, LabTest } from '../types/catalog';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Droplet,
  FlaskConical,
  Activity,
  ShieldAlert,
  ShieldCheck,
  Microscope,
  Layers,
  ScanSearch,
  Dna,
  PackageCheck,
  ClipboardCheck,
  Sparkles,
};

const FEATURED_TEST_CODES = [
  'LDHEM0378', // Complete Blood Count (CBC)
  'LDBIO0634', // HbA1c (Glycated Haemoglobin)
  'LDIMM1192', // Thyroid Profile Total
  'LDIMM1274', // Vitamin D, 25 - OH
  'LDIMM1268', // Vitamin B12 (Cyanocobalamin)
  'LDBIO1796', // LIPID PROFILE
  'LDBIO1294', // Liver Function Test
  'LDBIO1295', // Kidney Function Test
];

const FEATURED_PACKAGE_CODES = [
  'LDLKP1546', // LupiKavach Health Screen Platinum
  'LDLKP1866', // LupiKavach Healthy Women package - ROSE
  'LDLKP1873', // LupiKavach Complete Diabetic Screen
  'LDDM2040', // TOTAL CARE MALE
  'LDDM2041', // TOTAL CARE -FEMALE
  'LDIMU0178', // PCOD/PCOS PANEL
];

export const HomePage: React.FC = () => {
  useDocumentTitle(
    'QUICK PATH DIAGNOSIS | Diagnostic & Pathology Laboratory in Vasai-Virar',
    'Explore a comprehensive diagnostic test catalogue, health packages, and WhatsApp booking assistance at QUICK PATH DIAGNOSIS in Vasai-Virar, Maharashtra.'
  );

  const { tests, loading, openBookingModal, addToCart, isInCart } = useCatalog();
  const prefersReduced = useReducedMotion();

  const disciplineCounts = useMemo(() => {
    const map = new Map<DiagnosticDiscipline, number>();
    for (const t of tests) {
      map.set(t.discipline, (map.get(t.discipline) || 0) + 1);
    }
    return map;
  }, [tests]);

  const popularTests = useMemo(() => {
    const byCode = new Map(tests.map((t) => [t.code, t]));
    return FEATURED_TEST_CODES.map((c) => byCode.get(c)).filter((t): t is LabTest => Boolean(t));
  }, [tests]);

  const featuredPackages = useMemo(() => {
    const byCode = new Map(tests.map((t) => [t.code, t]));
    return FEATURED_PACKAGE_CODES.map((c) => byCode.get(c)).filter((t): t is LabTest => Boolean(t));
  }, [tests]);

  const homeCollectionWhatsApp = buildWhatsAppUrl(
    `Hello ${BRAND.name}, I would like to enquire about home sample collection availability in my area in Vasai-Virar.`
  );

  const generalWhatsApp = buildWhatsAppUrl(
    `Hello ${BRAND.name}, I would like to enquire about diagnostic tests.`
  );

  return (
    <PageTransition>
      {/* C. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-surface to-surface pt-10 pb-16 lg:pt-16 lg:pb-24">
        {/* Subtle scientific molecular SVG backdrop */}
        <svg
          className="pointer-events-none absolute -top-12 right-0 w-[620px] h-[620px] opacity-[0.06] text-teal-primary"
          viewBox="0 0 400 400"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="200" cy="200" r="140" stroke="currentColor" strokeWidth="1" strokeDasharray="6 6" />
          <circle cx="200" cy="200" r="90" stroke="currentColor" strokeWidth="1" />
          <circle cx="110" cy="140" r="10" fill="currentColor" />
          <circle cx="290" cy="130" r="14" fill="currentColor" />
          <circle cx="265" cy="295" r="11" fill="currentColor" />
          <circle cx="125" cy="270" r="8" fill="currentColor" />
          <line x1="110" y1="140" x2="200" y2="200" stroke="currentColor" strokeWidth="1.2" />
          <line x1="290" y1="130" x2="200" y2="200" stroke="currentColor" strokeWidth="1.2" />
          <line x1="265" y1="295" x2="200" y2="200" stroke="currentColor" strokeWidth="1.2" />
          <line x1="125" y1="270" x2="200" y2="200" stroke="currentColor" strokeWidth="1.2" />
        </svg>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-mint px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] uppercase text-navy border border-teal-primary/20">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-primary" />
                PRECISION &bull; CARE &bull; CONFIDENCE
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-navy leading-[1.08]">
                Your Health Deserves{' '}
                <span className="text-gradient-teal">Clarity.</span>
              </h1>

              <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl">
                From routine blood investigations to specialised diagnostic testing, explore
                laboratory services designed to make your healthcare journey simpler.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/lab-tests"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-6 py-3.5 text-sm font-semibold text-white shadow-elevated hover:bg-teal-deep active:scale-[0.98] transition-all"
                >
                  <span>Explore All Tests</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openBookingModal()}
                  className="inline-flex items-center gap-2 rounded-xl border border-navy/20 bg-white px-6 py-3.5 text-sm font-semibold text-navy shadow-soft hover:border-teal-primary hover:text-teal-primary transition-all"
                >
                  <CalendarCheck2 className="h-4 w-4 text-teal-primary" />
                  <span>Book a Test</span>
                </button>
              </div>

              {/* Three Feature Indicators */}
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5 border-t border-slate-200/80">
                {[
                  'Wide Range of Tests',
                  'Convenient Booking Assistance',
                  'Patient-Focused Service',
                ].map((label) => (
                  <div key={label} className="flex items-center gap-2 text-xs font-semibold text-navy">
                    <CheckCircle2 className="h-4 w-4 text-accent-green shrink-0" />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Asymmetric Image + Floating UI Cards */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-elevated border border-white/80 bg-navy aspect-[4/3]">
                <img
                  src="/images/hero-lab.jpg"
                  alt="Modern diagnostic laboratory specialist examining samples at QUICK PATH DIAGNOSIS"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/35 via-transparent to-transparent" />
              </div>

              {/* Floating UI Cards */}
              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex items-center gap-3 glass-panel border border-white/70 rounded-2xl px-4 py-3 shadow-glass absolute -top-5 -left-4"
              >
                <div className="h-9 w-9 rounded-xl bg-mint flex items-center justify-center text-teal-primary">
                  <Microscope className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Explore Diagnostic Tests</p>
                  <p className="text-[11px] text-ink-muted">Verified test catalogue</p>
                </div>
              </motion.div>

              <motion.div
                animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="hidden sm:flex items-center gap-3 glass-panel border border-white/70 rounded-2xl px-4 py-3 shadow-glass absolute top-10 -right-3"
              >
                <div className="h-9 w-9 rounded-xl bg-teal-light flex items-center justify-center text-teal-primary">
                  <Search className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Find Your Test</p>
                  <p className="text-[11px] text-ink-muted">Search by name or code</p>
                </div>
              </motion.div>

              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="hidden sm:flex items-center gap-3 glass-panel border border-white/70 rounded-2xl px-4 py-3 shadow-glass absolute -bottom-5 left-6"
              >
                <div className="h-9 w-9 rounded-xl bg-mint flex items-center justify-center text-accent-green">
                  <CalendarCheck2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Quick Booking</p>
                  <p className="text-[11px] text-ink-muted">WhatsApp enquiry support</p>
                </div>
              </motion.div>

              <motion.div
                animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
                className="hidden sm:flex items-center gap-3 glass-panel border border-white/70 rounded-2xl px-4 py-3 shadow-glass absolute bottom-8 -right-4"
              >
                <div className="h-9 w-9 rounded-xl bg-navy text-white flex items-center justify-center">
                  <FlaskConical className="h-5 w-5 text-mint" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy">Laboratory Services</p>
                  <p className="text-[11px] text-ink-muted">Vasai-Virar, Maharashtra</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* D. PROMINENT TEST SEARCH SECTION */}
      <section className="relative -mt-6 z-20 px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-5xl mx-auto rounded-3xl bg-white border border-slate-200/90 shadow-elevated p-6 sm:p-10 text-center">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mb-2">
            What test are you looking for?
          </h2>
          <p className="text-sm text-ink-muted mb-6">
            Search across {loading ? 'our' : tests.length.toLocaleString('en-IN')} diagnostic tests
            and clinical packages by name, code, or common term.
          </p>
          <SearchBox />
        </div>
      </section>

      {/* E. DIAGNOSTIC CATEGORIES */}
      <section className="py-14 lg:py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
                Diagnostic Disciplines
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1.5">
                Explore by Investigation Category
              </h2>
            </div>
            <Link
              to="/lab-tests"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-primary hover:text-teal-deep"
            >
              Browse Full Catalogue
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {DIAGNOSTIC_DISCIPLINES.map((cat) => {
              const Icon = ICON_MAP[cat.iconName] || FlaskConical;
              const count = disciplineCounts.get(cat.name) ?? 0;
              return (
                <Link
                  key={cat.name}
                  to={`/lab-tests?discipline=${encodeURIComponent(cat.name)}`}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft hover:border-teal-primary/40 hover:-translate-y-1 hover:shadow-elevated transition-all duration-300"
                >
                  <div className="flex items-start justify-between gap-3 mb-3.5">
                    <div className="h-11 w-11 rounded-xl bg-mint/80 text-teal-primary flex items-center justify-center group-hover:bg-teal-primary group-hover:text-white transition-colors duration-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-muted border border-slate-200/70">
                      {loading ? '—' : `${count} tests`}
                    </span>
                  </div>
                  <h3 className="font-heading text-base font-bold text-navy group-hover:text-teal-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-ink-muted mt-1.5 leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. POPULAR TESTS */}
      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
                Frequently Requested
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1.5">
                Commonly Booked Diagnostic Tests
              </h2>
            </div>
            <Link
              to="/lab-tests"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
            >
              View All Tests
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 rounded-2xl border border-slate-200 bg-surface animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {popularTests.map((test) => (
                <TestCard key={test.code} test={test} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* G. HEALTH PACKAGES SECTION */}
      <section className="py-14 lg:py-20 bg-gradient-to-b from-mint/40 via-surface to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
                Preventive Panels &amp; Profiles
              </span>
              <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1.5">
                Take a Proactive Step Towards Better Health.
              </h2>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-primary hover:text-teal-deep"
            >
              Explore All Packages
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPackages.map((pkg) => (
              <div
                key={pkg.code}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-soft hover:shadow-elevated hover:border-teal-primary/40 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="rounded-lg bg-mint px-2.5 py-1 text-[11px] font-bold text-navy">
                      {pkg.category}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">{pkg.code}</span>
                  </div>
                  <h3 className="font-heading text-lg font-extrabold text-navy leading-snug">
                    {pkg.name}
                  </h3>
                  <p className="text-xs font-semibold text-teal-primary mt-2">
                    Included Investigations ({pkg.packageInclusions.length})
                  </p>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-ink-muted">
                    {pkg.packageInclusions.slice(0, 6).map((inc, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-accent-green mt-0.5 shrink-0" />
                        <span className="line-clamp-1">{inc}</span>
                      </li>
                    ))}
                    {pkg.packageInclusions.length > 6 && (
                      <li className="text-[11px] font-semibold text-teal-primary pl-5">
                        +{pkg.packageInclusions.length - 6} more investigations
                      </li>
                    )}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-ink-muted block">
                        Catalogue MRP
                      </span>
                      <span className="font-heading text-xl font-extrabold text-navy">
                        {formatMrp(pkg.mrp)}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] text-ink-muted flex items-center gap-1 justify-end">
                        <Clock className="h-3 w-3 text-teal-primary" />
                        Report Timing
                      </span>
                      <span className="text-xs font-semibold text-ink">
                        {formatTat(pkg.reportDeliveryDays)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => addToCart(pkg)}
                      className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        isInCart(pkg.code)
                          ? 'border-accent-green bg-mint text-navy'
                          : 'border-teal-primary/30 bg-mint/40 text-navy hover:bg-mint hover:border-teal-primary'
                      }`}
                    >
                      {isInCart(pkg.code) ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-accent-green" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3.5 w-3.5 text-teal-primary" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Link
                        to={`/lab-tests/${pkg.slug}`}
                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
                      >
                        View Package
                      </Link>
                      <button
                        type="button"
                        onClick={() => openBookingModal([pkg])}
                        className="inline-flex items-center justify-center rounded-xl bg-teal-primary px-3 py-2.5 text-xs font-semibold text-white hover:bg-teal-deep transition-colors"
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* H. WHY CHOOSE US */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden shadow-elevated border border-slate-200/70 aspect-[4/3]">
                <img
                  src="/images/lab-precision.jpg"
                  alt="Precision laboratory blood collection tubes arranged at QUICK PATH DIAGNOSIS"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
            <div className="lg:col-span-6 space-y-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
                  Why QUICK PATH DIAGNOSIS
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1.5">
                  Diagnostics Built Around Clarity &amp; Patient Trust
                </h2>
              </div>

              <div className="space-y-4">
                {[
                  {
                    title: 'Comprehensive Test Catalogue',
                    desc: 'Access routine blood work, specialised assays, microbiology, histopathology, and preventive clinical packages in one place.',
                  },
                  {
                    title: 'Easy Booking Assistance',
                    desc: 'Submit your test enquiry or prescription directly via WhatsApp or phone without complicated portal sign-ups.',
                  },
                  {
                    title: 'Convenient Access to Test Information',
                    desc: 'Review sample types, container requirements, test methodology, and preparation instructions before you visit.',
                  },
                  {
                    title: 'Patient-Friendly Experience',
                    desc: 'Approachable local assistance for individuals, families, and prescribing doctors in Vasai-Virar.',
                  },
                  {
                    title: 'Clear Test Information',
                    desc: 'Transparent catalogue MRP values and indicative turnaround timelines with direct confirmation from our team.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl bg-surface p-4 border border-slate-200/70"
                  >
                    <CheckCircle2 className="h-5 w-5 text-teal-primary shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-heading text-sm font-bold text-navy">{item.title}</h3>
                      <p className="text-xs text-ink-muted mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* I. HOME SAMPLE COLLECTION SECTION */}
      <section className="py-16 lg:py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white border border-slate-200 shadow-elevated overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-8 sm:p-12 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-mint px-3.5 py-1.5 text-xs font-bold text-navy">
                <Home className="h-3.5 w-3.5 text-teal-primary" />
                Vasai-Virar Sample Collection Enquiry
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy leading-tight">
                Healthcare Convenience, Right at Your Doorstep.
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-xl">
                Looking for sample collection assistance? Contact {BRAND.name} to enquire about
                availability in your area.
              </p>
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href={homeCollectionWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-semibold text-white shadow-soft hover:bg-teal-primary transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enquire on WhatsApp</span>
                </a>
                <Link
                  to="/home-collection"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
                >
                  <span>How Home Collection Works</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 h-72 lg:h-full">
              <img
                src="/images/home-collection.jpg"
                alt="Diagnostic phlebotomist with sterile sample kit for home collection enquiry"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* J. CONTACT CTA */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-navy via-navy-light to-teal-deep text-white p-8 sm:p-12 text-center shadow-elevated relative overflow-hidden">
            <div className="relative z-10 space-y-5">
              <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold">
                Your Next Step Towards Better Health Starts Here.
              </h2>
              <p className="text-sm sm:text-base text-mint/90 max-w-2xl mx-auto">
                Have a doctor&rsquo;s prescription or looking for test pricing and preparation
                guidance in Vasai-Virar? Connect with our team directly.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <a
                  href={BRAND.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-navy hover:bg-mint transition-colors"
                >
                  <Phone className="h-4 w-4 text-teal-primary" />
                  <span>Call {BRAND.phoneDisplay}</span>
                </a>
                <a
                  href={generalWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white hover:opacity-95 transition-opacity"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp Us</span>
                </a>
                <Link
                  to="/lab-tests"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
                >
                  <span>Explore Tests</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
