import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  FileUp,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { formatMrp, searchTests } from '../services/catalogService';
import type { CollectionMethod, LabTest } from '../types/catalog';

export const BookingModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    tests,
    selectedForBooking,
    bookingModalOpen,
    closeBookingModal,
    addToBookingCart,
    removeFromBookingCart,
  } = useCatalog();

  const [patientName, setPatientName] = useState('');
  const [mobile, setMobile] = useState('');
  const [collectionMethod, setCollectionMethod] = useState<CollectionMethod>('Visit Laboratory');
  const [preferredDate, setPreferredDate] = useState('');
  const [area, setArea] = useState('');
  const [notes, setNotes] = useState('');
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [testPickerQuery, setTestPickerQuery] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);

  const pickerResults = useMemo(() => {
    if (!testPickerQuery.trim()) return [];
    const selectedCodes = new Set(selectedForBooking.map((t) => t.code));
    return searchTests(tests, testPickerQuery)
      .filter((t) => !selectedCodes.has(t.code))
      .slice(0, 6);
  }, [tests, testPickerQuery, selectedForBooking]);

  const estimatedCatalogTotal = useMemo(() => {
    let sum = 0;
    let hasUnknown = false;
    for (const t of selectedForBooking) {
      if (t.mrp && t.mrp > 0) sum += t.mrp;
      else hasUnknown = true;
    }
    return { sum, hasUnknown };
  }, [selectedForBooking]);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!patientName.trim() || patientName.trim().length < 2) {
      next.patientName = 'Please enter the patient name.';
    }
    const cleanPhone = mobile.replace(/\D/g, '');
    if (cleanPhone.length < 10 || cleanPhone.length > 12) {
      next.mobile = 'Please enter a valid 10-digit mobile number.';
    }
    if (selectedForBooking.length === 0 && !prescriptionFile && !notes.trim()) {
      next.tests = 'Please select at least one test/package or note your requirement.';
    }
    if (!preferredDate) {
      next.preferredDate = 'Please select a preferred date.';
    }
    if (collectionMethod === 'Enquire About Home Collection' && !area.trim()) {
      next.area = 'Please enter your area / locality in Vasai-Virar for collection enquiry.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const testLines =
      selectedForBooking.length > 0
        ? selectedForBooking
            .map((t, i) => `${i + 1}. ${t.name} (${t.code}) - Catalogue MRP: ${formatMrp(t.mrp)}`)
            .join('\n')
        : 'Not specified (see notes / prescription)';

    const message = [
      `Hello ${BRAND.name},`,
      `I would like to submit a *Diagnostic Test Booking Enquiry*:`,
      ``,
      `*Patient Name:* ${patientName.trim()}`,
      `*Mobile:* ${mobile.trim()}`,
      `*Collection Preference:* ${collectionMethod}`,
      `*Preferred Date:* ${preferredDate}`,
      area.trim() ? `*Area / Location:* ${area.trim()}` : null,
      ``,
      `*Selected Test(s) / Package(s):*`,
      testLines,
      prescriptionFile
        ? `\n*Prescription:* Selected (${prescriptionFile.name}) — I will attach the image/PDF in this WhatsApp chat.`
        : null,
      notes.trim() ? `\n*Additional Notes:* ${notes.trim()}` : null,
      ``,
      `Please confirm test availability, final quotation, and timing.`,
    ]
      .filter((line) => line !== null)
      .join('\n');

    const waUrl = buildWhatsAppUrl(message);
    setSubmittedUrl(waUrl);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleClose = () => {
    setSubmittedUrl(null);
    setErrors({});
    closeBookingModal();
  };

  return (
    <AnimatePresence>
      {bookingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-navy/60 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            className="relative w-full max-w-2xl rounded-3xl bg-white shadow-elevated border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-navy text-white shrink-0">
              <div>
                <h2 id="booking-modal-title" className="font-heading text-lg font-bold">
                  Test Booking Enquiry
                </h2>
                <p className="text-xs text-mint/90 mt-0.5">
                  Send your request directly to {BRAND.name} via WhatsApp
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close booking modal"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submittedUrl ? (
              <div className="p-6 sm:p-8 space-y-5 overflow-y-auto">
                <div className="flex items-start gap-4 rounded-2xl bg-mint/60 p-5 border border-accent-green/30">
                  <CheckCircle2 className="h-7 w-7 text-teal-primary shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-heading text-lg font-bold text-navy">
                      WhatsApp Enquiry Prepared
                    </h3>
                    <p className="text-sm text-ink mt-1 leading-relaxed">
                      WhatsApp has been opened with your enquiry details. Please tap{' '}
                      <strong>Send</strong> in WhatsApp to share it with our team.
                    </p>
                    <p className="text-xs font-medium text-navy/80 mt-2 bg-white/70 rounded-lg px-3 py-2">
                      Important: Submitting a WhatsApp enquiry does not automatically confirm an
                      appointment. {BRAND.name} will confirm test availability, final pricing, and
                      preferred collection slot.
                    </p>
                  </div>
                </div>

                {prescriptionFile && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    Reminder: Please attach your prescription file (
                    <strong>{prescriptionFile.name}</strong>) directly inside the WhatsApp chat.
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-green px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-primary transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Re-open WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedUrl(null)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-navy hover:bg-surface"
                  >
                    Edit Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-light"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">
                {/* Selected Tests Section */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-2">
                    Selected Tests / Packages ({selectedForBooking.length})
                  </label>
                  {selectedForBooking.length > 0 && (
                    <div className="space-y-2 mb-3 max-h-40 overflow-y-auto pr-1">
                      {selectedForBooking.map((t: LabTest) => (
                        <div
                          key={t.code}
                          className="flex items-center justify-between gap-3 rounded-xl bg-surface px-3.5 py-2.5 border border-slate-200/80"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-navy truncate">{t.name}</p>
                            <p className="text-xs text-ink-muted">
                              <span className="font-mono text-teal-primary">{t.code}</span> &bull;{' '}
                              {formatMrp(t.mrp)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromBookingCart(t.code)}
                            aria-label={`Remove ${t.name}`}
                            className="p-1.5 text-slate-400 hover:text-red-600 transition-colors shrink-0"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add more tests */}
                  <div className="relative">
                    <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 focus-within:border-teal-primary">
                      <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                      <input
                        type="text"
                        value={testPickerQuery}
                        onChange={(e) => setTestPickerQuery(e.target.value)}
                        placeholder="Add another test or package by name or code..."
                        className="w-full text-sm text-ink placeholder:text-slate-400 focus:outline-none"
                      />
                      {testPickerQuery && (
                        <button
                          type="button"
                          onClick={() => setTestPickerQuery('')}
                          className="text-slate-400 hover:text-navy"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                    {pickerResults.length > 0 && (
                      <ul className="mt-1.5 rounded-xl border border-slate-200 bg-white shadow-elevated divide-y divide-slate-100 max-h-48 overflow-y-auto">
                        {pickerResults.map((item) => (
                          <li key={item.code}>
                            <button
                              type="button"
                              onClick={() => {
                                addToBookingCart(item);
                                setTestPickerQuery('');
                                setErrors((prev) => ({ ...prev, tests: '' }));
                              }}
                              className="w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-mint/40 transition-colors"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-navy truncate">
                                  {item.name}
                                </p>
                                <p className="text-[11px] text-ink-muted font-mono">
                                  {item.code} &bull; {formatMrp(item.mrp)}
                                </p>
                              </div>
                              <Plus className="h-4 w-4 text-teal-primary shrink-0" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {errors.tests && (
                    <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.tests}
                    </p>
                  )}
                  {selectedForBooking.length > 0 && (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-ink-muted">
                        Catalogue MRP Total:{' '}
                        <strong className="text-navy">
                          ₹{estimatedCatalogTotal.sum.toLocaleString('en-IN')}
                          {estimatedCatalogTotal.hasUnknown ? ' +' : ''}
                        </strong>{' '}
                        (Indicative catalogue MRP; confirm final quotation with the lab)
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          navigate('/checkout');
                        }}
                        className="text-xs font-semibold text-teal-primary hover:underline"
                      >
                        Go to Single Checkout &rarr;
                      </button>
                    </div>
                  )}
                </div>

                {/* Patient Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Patient Name *
                    </label>
                    <div className="relative">
                      <User className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={patientName}
                        onChange={(e) => {
                          setPatientName(e.target.value);
                          if (errors.patientName) setErrors((prev) => ({ ...prev, patientName: '' }));
                        }}
                        placeholder="Full name"
                        className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.patientName && (
                      <p className="text-xs text-red-600 mt-1">{errors.patientName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => {
                          setMobile(e.target.value);
                          if (errors.mobile) setErrors((prev) => ({ ...prev, mobile: '' }));
                        }}
                        placeholder="10-digit mobile number"
                        className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.mobile && <p className="text-xs text-red-600 mt-1">{errors.mobile}</p>}
                  </div>
                </div>

                {/* Collection Method */}
                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Preferred Collection Method *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(
                      ['Visit Laboratory', 'Enquire About Home Collection'] as CollectionMethod[]
                    ).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setCollectionMethod(method)}
                        className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                          collectionMethod === method
                            ? 'border-teal-primary bg-mint/60 text-navy font-semibold ring-1 ring-teal-primary'
                            : 'border-slate-200 bg-white text-ink-muted hover:border-slate-300'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date & Area */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        onChange={(e) => {
                          setPreferredDate(e.target.value);
                          if (errors.preferredDate) setErrors((prev) => ({ ...prev, preferredDate: '' }));
                        }}
                        className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.preferredDate && (
                      <p className="text-xs text-red-600 mt-1">{errors.preferredDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Area / Locality{' '}
                      {collectionMethod === 'Enquire About Home Collection' ? '*' : '(Optional)'}
                    </label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={area}
                        onChange={(e) => {
                          setArea(e.target.value);
                          if (errors.area) setErrors((prev) => ({ ...prev, area: '' }));
                        }}
                        placeholder="e.g., Vasai West, Virar East, Nallasopara"
                        className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.area && <p className="text-xs text-red-600 mt-1">{errors.area}</p>}
                  </div>
                </div>

                {/* Optional Prescription Upload + Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Prescription Upload (Optional)
                    </label>
                    <label className="flex items-center gap-2.5 rounded-xl border border-dashed border-slate-300 bg-surface px-3.5 py-2.5 text-xs text-ink-muted cursor-pointer hover:border-teal-primary transition-colors">
                      <FileUp className="h-4 w-4 text-teal-primary shrink-0" />
                      <span className="truncate">
                        {prescriptionFile
                          ? prescriptionFile.name
                          : 'Select image or PDF (attach in WhatsApp)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => {
                          setPrescriptionFile(e.target.files?.[0] || null);
                          if (errors.tests) setErrors((prev) => ({ ...prev, tests: '' }));
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Additional Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Fasting status, preferred time, etc."
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="text-[11px] text-ink-muted leading-relaxed bg-surface rounded-xl p-3 border border-slate-200/70">
                  Clicking &ldquo;Send Enquiry on WhatsApp&rdquo; prepares your request for{' '}
                  {BRAND.name}. Availability, home collection eligibility, and final charges are
                  confirmed directly by the laboratory.
                </p>

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-ink-muted hover:bg-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-deep transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Send Enquiry on WhatsApp
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
