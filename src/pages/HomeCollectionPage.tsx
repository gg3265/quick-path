import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Home,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatMrp, searchTests } from '../services/catalogService';
import type { LabTest } from '../types/catalog';

const FAQS = [
  {
    q: 'How do I check if home sample collection is available in my Vasai-Virar area?',
    a: `Submit the collection enquiry form on this page or message us on WhatsApp at ${BRAND.phoneDisplay} with your locality and preferred date. Our team will confirm coverage and slot availability.`,
  },
  {
    q: 'Are home collection charges or discounts fixed online?',
    a: 'No. Home sample collection availability, any applicable visit charges, and final test quotations are confirmed directly by QUICK PATH DIAGNOSIS when we review your enquiry.',
  },
  {
    q: 'Can I enquire for multiple family members or multiple blood tests together?',
    a: 'Yes. You can select multiple tests from our catalogue in the form below or mention additional family member requirements in the notes field.',
  },
  {
    q: 'Do I need to fast before my sample is collected?',
    a: 'Certain tests such as Fasting Blood Glucose (FBS), Lipid Profile, and Fasting Insulin specify fasting requirements. Our team will confirm preparation instructions based on your selected tests.',
  },
];

export const HomeCollectionPage: React.FC = () => {
  useDocumentTitle(
    'Home Sample Collection Enquiry | QUICK PATH DIAGNOSIS Vasai-Virar',
    'Enquire about diagnostic home sample collection availability in Vasai-Virar with QUICK PATH DIAGNOSIS. Select tests, preferred date, and locality via WhatsApp.'
  );

  const { tests } = useCatalog();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedTests, setSelectedTests] = useState<LabTest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const chosen = new Set(selectedTests.map((t) => t.code));
    return searchTests(tests, searchQuery)
      .filter((t) => !chosen.has(t.code))
      .slice(0, 6);
  }, [tests, searchQuery, selectedTests]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (!name.trim() || digits.length < 10 || !location.trim() || !preferredDate) {
      setError('Please fill in patient name, valid 10-digit mobile number, locality, and date.');
      return;
    }
    setError('');

    const testList =
      selectedTests.length > 0
        ? selectedTests
            .map((t, i) => `${i + 1}. ${t.name} (${t.code}) - ${formatMrp(t.mrp)}`)
            .join('\n')
        : 'To be confirmed / will share prescription';

    const msg = [
      `Hello ${BRAND.name},`,
      `I would like to enquire about *Home Sample Collection Availability*:`,
      ``,
      `*Patient Name:* ${name.trim()}`,
      `*Mobile:* ${phone.trim()}`,
      `*Preferred Location (Vasai-Virar):* ${location.trim()}`,
      `*Preferred Date:* ${preferredDate}`,
      ``,
      `*Selected Tests:*`,
      testList,
      notes.trim() ? `\n*Notes:* ${notes.trim()}` : null,
      ``,
      `Please confirm if home sample collection is available for this location and date.`,
    ]
      .filter((l) => l !== null)
      .join('\n');

    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
  };

  return (
    <PageTransition>
      {/* Hero */}
      <section className="bg-white border-b border-slate-200/80 py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3.5 py-1.5 text-xs font-bold text-navy">
                <Home className="h-3.5 w-3.5 text-teal-primary" />
                Vasai-Virar Sample Collection Assistance
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy leading-tight">
                Healthcare Convenience, Right at Your Doorstep.
              </h1>
              <p className="text-base text-ink-muted leading-relaxed">
                Looking for sample collection assistance in Vasai-Virar? Send an enquiry to{' '}
                {BRAND.name} with your preferred tests, locality, and date to check availability in
                your area.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#collection-enquiry"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-6 py-3.5 text-sm font-semibold text-white shadow-soft hover:bg-teal-deep transition-colors"
                >
                  Enquire About Home Collection
                </a>
                <a
                  href={BRAND.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-navy hover:border-teal-primary"
                >
                  <Phone className="h-4 w-4 text-teal-primary" />
                  {BRAND.phoneDisplay}
                </a>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden shadow-elevated border border-slate-200/80 aspect-[4/3]">
                <img
                  src="/images/home-collection.jpg"
                  alt="Phlebotomist arriving for home sample collection in Vasai-Virar"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-14 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
              Simple Enquiry Workflow
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mt-1.5">
              How Home Collection Enquiries Work
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Share Your Test & Area Details',
                desc: 'Choose your diagnostic tests from our catalogue and share your preferred locality and date.',
              },
              {
                step: '02',
                title: 'Laboratory Confirms Availability',
                desc: 'Our team verifies home collection coverage for your area, confirms any applicable charges, and shares preparation guidance.',
              },
              {
                step: '03',
                title: 'Scheduled Sample Collection',
                desc: 'Once confirmed with you directly, sample collection is coordinated at the agreed date and time.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-mint font-heading text-sm font-extrabold text-teal-primary mb-4">
                  {item.step}
                </span>
                <h3 className="font-heading text-lg font-bold text-navy">{item.title}</h3>
                <p className="text-sm text-ink-muted mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Collection Enquiry Form + Contact Card */}
      <section id="collection-enquiry" className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-8 rounded-3xl border border-slate-200 bg-surface p-6 sm:p-8 shadow-soft space-y-5"
            >
              <div>
                <h2 className="font-heading text-2xl font-extrabold text-navy">
                  Home Collection Enquiry Form
                </h2>
                <p className="text-xs text-ink-muted mt-1">
                  Enquiries are sent to {BRAND.name} via WhatsApp for confirmation.
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Patient Name *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Preferred Location (Vasai-Virar) *
                  </label>
                  <div className="relative">
                    <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g., Vasai West, Virar West, Nallasopara"
                      className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Preferred Date *
                  </label>
                  <div className="relative">
                    <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="date"
                      min={todayIso}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Select Tests */}
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  Selected Tests (Optional)
                </label>
                {selectedTests.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {selectedTests.map((t) => (
                      <span
                        key={t.code}
                        className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-navy border border-teal-primary/20"
                      >
                        {t.name}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedTests((prev) => prev.filter((x) => x.code !== t.code))
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="relative">
                  <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2">
                    <Search className="h-4 w-4 text-slate-400 mr-2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search tests to include in your enquiry..."
                      className="w-full text-sm focus:outline-none"
                    />
                    {searchQuery && (
                      <button type="button" onClick={() => setSearchQuery('')}>
                        <X className="h-4 w-4 text-slate-400" />
                      </button>
                    )}
                  </div>
                  {searchResults.length > 0 && (
                    <ul className="mt-1 rounded-xl border border-slate-200 bg-white shadow-elevated divide-y divide-slate-100 max-h-48 overflow-y-auto">
                      {searchResults.map((item) => (
                        <li key={item.code}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTests((prev) => [...prev, item]);
                              setSearchQuery('');
                            }}
                            className="w-full px-3.5 py-2 text-left flex items-center justify-between text-xs hover:bg-mint/40"
                          >
                            <span className="font-semibold text-navy truncate pr-3">
                              {item.name} ({item.code})
                            </span>
                            <Plus className="h-4 w-4 text-teal-primary shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  Additional Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred morning slot, fasting requirement, or landmark..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-soft hover:bg-teal-primary transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Submit Collection Enquiry on WhatsApp
              </button>
            </form>

            {/* Contact Card */}
            <div className="lg:col-span-4 rounded-3xl bg-navy text-white p-6 sm:p-8 shadow-elevated space-y-5">
              <h3 className="font-heading text-xl font-bold">Direct Laboratory Support</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Need immediate guidance on sample preparation or collection coverage in Vasai-Virar?
                Reach out to our team directly.
              </p>
              <div className="space-y-3 text-sm">
                <a
                  href={BRAND.phoneHref}
                  className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 hover:bg-white/15 transition-colors"
                >
                  <Phone className="h-4 w-4 text-accent-green shrink-0" />
                  <span>{BRAND.phoneDisplay}</span>
                </a>
                <div className="flex items-start gap-3 rounded-xl bg-white/10 px-4 py-3">
                  <MapPin className="h-4 w-4 text-accent-green shrink-0 mt-0.5" />
                  <span className="text-xs leading-relaxed">{BRAND.location}</span>
                </div>
              </div>
              <div className="pt-2 space-y-2 text-xs text-mint/90">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent-green shrink-0" />
                  <span>No automated fake slot promises</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-accent-green shrink-0" />
                  <span>Direct confirmation by laboratory staff</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-heading text-sm sm:text-base font-bold text-navy"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-teal-primary shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-ink-muted leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
