import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  Building2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingCart,
  User,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { BRAND } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  TIME_SLOTS,
  calculateCartTotals,
  createBooking,
} from '../services/bookingService';
import { formatMrp } from '../services/catalogService';
import type { CheckoutCollectionType, GenderOption } from '../types/catalog';

export const CheckoutPage: React.FC = () => {
  useDocumentTitle(
    'Single Checkout | QUICK PATH DIAGNOSIS Vasai-Virar',
    'Complete your multi-test diagnostic booking in one single checkout form at QUICK PATH DIAGNOSIS.'
  );

  const navigate = useNavigate();
  const { cartItems, cartCount, clearCart } = useCatalog();

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const totals = useMemo(() => calculateCartTotals(cartItems), [cartItems]);

  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<GenderOption | ''>('');
  const [collectionType, setCollectionType] =
    useState<CheckoutCollectionType>('Home Collection');
  const [fullAddress, setFullAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [priceDisclaimerAccepted, setPriceDisclaimerAccepted] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const effectiveWhatsapp = sameAsMobile ? mobileNumber : whatsappNumber;

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter the patient full name.';
    }

    const mobileDigits = mobileNumber.replace(/\D/g, '');
    if (mobileDigits.length < 10 || mobileDigits.length > 12) {
      next.mobileNumber = 'Please enter a valid 10-digit mobile number.';
    }

    if (!sameAsMobile) {
      const waDigits = effectiveWhatsapp.replace(/\D/g, '');
      if (waDigits.length < 10 || waDigits.length > 12) {
        next.whatsappNumber = 'Please enter a valid 10-digit WhatsApp number.';
      }
    }

    const ageNum = Number(age);
    if (!age.trim() || Number.isNaN(ageNum) || !Number.isInteger(ageNum) || ageNum < 1 || ageNum > 120) {
      next.age = 'Please enter a valid age between 1 and 120.';
    }

    if (!gender) {
      next.gender = 'Please select gender.';
    }

    if (!fullAddress.trim() || fullAddress.trim().length < 8) {
      next.fullAddress = 'Please enter your complete address (flat/building, street, landmark).';
    }

    const pinDigits = pincode.replace(/\D/g, '');
    if (pinDigits.length !== 6) {
      next.pincode = 'Please enter a valid 6-digit pincode.';
    }

    if (!preferredDate) {
      next.preferredDate = 'Please select a preferred collection date.';
    }

    if (!preferredTimeSlot) {
      next.preferredTimeSlot = 'Please select a preferred time slot.';
    }

    if (!priceDisclaimerAccepted) {
      next.priceDisclaimerAccepted =
        'Please confirm that displayed catalogue prices are subject to laboratory confirmation.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (cartItems.length === 0) {
      setSubmitError('Your cart is empty. Please add at least one diagnostic test.');
      return;
    }

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    try {
      const createdBooking = createBooking(
        {
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          whatsappNumber: effectiveWhatsapp.trim(),
          age: Number(age),
          gender: gender as GenderOption,
          fullAddress: fullAddress.trim(),
          pincode: pincode.trim(),
          collectionType,
          preferredDate,
          preferredTimeSlot,
          additionalInstructions: additionalInstructions.trim(),
          priceDisclaimerAccepted,
        },
        cartItems
      );

      // Clear cart ONLY after booking creation succeeds
      clearCart();

      navigate(`/booking-success/${createdBooking.id}`, {
        state: { booking: createdBooking },
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit booking. Please check your details and try again.'
      );
      setSubmitting(false);
    }
  };

  if (cartCount === 0) {
    return (
      <PageTransition>
        <section className="py-20 bg-surface min-h-[65vh] px-4">
          <div className="max-w-xl mx-auto rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-soft space-y-5">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-mint flex items-center justify-center text-teal-primary">
              <ShoppingCart className="h-7 w-7" />
            </div>
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              No Tests in Cart for Checkout
            </h1>
            <p className="text-sm text-ink-muted">
              Add one or more diagnostic tests to your cart before proceeding to single checkout.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/lab-tests"
                className="rounded-xl bg-teal-primary px-6 py-3 text-sm font-semibold text-white hover:bg-teal-deep transition-colors"
              >
                Explore Lab Tests
              </Link>
              <Link
                to="/cart"
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-navy hover:border-teal-primary"
              >
                View Cart
              </Link>
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      {/* Page Header */}
      <section className="bg-white border-b border-slate-200/80 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
                Single Checkout For Entire Cart
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-navy mt-1">
                Confirm Your Diagnostic Booking
              </h1>
              <p className="text-sm text-ink-muted mt-1">
                One form and one Booking ID covering all {cartCount} selected{' '}
                {cartCount === 1 ? 'investigation' : 'investigations'}.
              </p>
            </div>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors self-start sm:self-auto"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>Back to Cart</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Form + Single Order Summary */}
      <section className="py-10 lg:py-12 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleConfirmBooking}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left: Single Checkout Form */}
            <div className="lg:col-span-7 space-y-6">
              {submitError && (
                <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3.5 text-sm text-red-700 flex items-start gap-2.5">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Patient Information */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="font-heading text-lg font-extrabold text-navy">
                    1. Patient Information
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Details required for laboratory sample requisition and reporting.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        clearFieldError('fullName');
                      }}
                      placeholder="Enter patient's full name"
                      className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={mobileNumber}
                        onChange={(e) => {
                          setMobileNumber(e.target.value);
                          clearFieldError('mobileNumber');
                          if (sameAsMobile) clearFieldError('whatsappNumber');
                        }}
                        placeholder="10-digit mobile number"
                        className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.mobileNumber && (
                      <p className="text-xs text-red-600 mt-1">{errors.mobileNumber}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-navy">
                        WhatsApp Number *
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-primary cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sameAsMobile}
                          onChange={(e) => {
                            setSameAsMobile(e.target.checked);
                            clearFieldError('whatsappNumber');
                          }}
                          className="accent-teal-primary rounded"
                        />
                        Same as Mobile
                      </label>
                    </div>
                    <div className="relative">
                      <MessageCircle className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={effectiveWhatsapp}
                        disabled={sameAsMobile}
                        onChange={(e) => {
                          setWhatsappNumber(e.target.value);
                          clearFieldError('whatsappNumber');
                        }}
                        placeholder="10-digit WhatsApp number"
                        className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-ink disabled:bg-surface disabled:text-ink-muted focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.whatsappNumber && (
                      <p className="text-xs text-red-600 mt-1">{errors.whatsappNumber}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Age (Years) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={age}
                      onChange={(e) => {
                        setAge(e.target.value);
                        clearFieldError('age');
                      }}
                      placeholder="e.g., 32"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                    />
                    {errors.age && <p className="text-xs text-red-600 mt-1">{errors.age}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Gender *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Male', 'Female', 'Other'] as GenderOption[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setGender(opt);
                            clearFieldError('gender');
                          }}
                          className={`rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                            gender === opt
                              ? 'border-teal-primary bg-mint text-navy ring-1 ring-teal-primary'
                              : 'border-slate-200 bg-white text-ink-muted hover:border-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {errors.gender && (
                      <p className="text-xs text-red-600 mt-1">{errors.gender}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Address & Collection Preferences */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft space-y-5">
                <div className="border-b border-slate-100 pb-4">
                  <h2 className="font-heading text-lg font-extrabold text-navy">
                    2. Collection Type, Address &amp; Schedule
                  </h2>
                  <p className="text-xs text-ink-muted mt-0.5">
                    Select Home Collection or Lab Visit and choose your preferred date &amp; slot.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy mb-2">
                    Collection Mode *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setCollectionType('Home Collection')}
                      className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                        collectionType === 'Home Collection'
                          ? 'border-teal-primary bg-mint/60 text-navy ring-1 ring-teal-primary'
                          : 'border-slate-200 bg-white text-ink-muted hover:border-slate-300'
                      }`}
                    >
                      <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center text-teal-primary shrink-0 shadow-sm">
                        <Home className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-navy">Home Sample Collection</p>
                        <p className="text-[11px] text-ink-muted">
                          Sample collection request at your address
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCollectionType('Lab Visit')}
                      className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-all ${
                        collectionType === 'Lab Visit'
                          ? 'border-teal-primary bg-mint/60 text-navy ring-1 ring-teal-primary'
                          : 'border-slate-200 bg-white text-ink-muted hover:border-slate-300'
                      }`}
                    >
                      <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center text-teal-primary shrink-0 shadow-sm">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-navy">Lab Visit</p>
                        <p className="text-[11px] text-ink-muted">
                          Visit QUICK PATH DIAGNOSIS, Vasai-Virar
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Complete Address *
                    </label>
                    <div className="relative">
                      <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                      <textarea
                        rows={2}
                        value={fullAddress}
                        onChange={(e) => {
                          setFullAddress(e.target.value);
                          clearFieldError('fullAddress');
                        }}
                        placeholder="Flat / House No., Building, Street, Area (Vasai-Virar)"
                        className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.fullAddress && (
                      <p className="text-xs text-red-600 mt-1">{errors.fullAddress}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Pincode *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => {
                        setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        clearFieldError('pincode');
                      }}
                      placeholder="e.g., 401202"
                      className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                    />
                    {errors.pincode && (
                      <p className="text-xs text-red-600 mt-1">{errors.pincode}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Preferred Collection Date *
                    </label>
                    <div className="relative">
                      <Calendar className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="date"
                        min={todayIso}
                        value={preferredDate}
                        onChange={(e) => {
                          setPreferredDate(e.target.value);
                          clearFieldError('preferredDate');
                        }}
                        className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                    {errors.preferredDate && (
                      <p className="text-xs text-red-600 mt-1">{errors.preferredDate}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-navy mb-1.5">
                      Preferred Time *
                    </label>
                    <div className="relative">
                      <Clock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={preferredTimeSlot}
                        onChange={(e) => {
                          setPreferredTimeSlot(e.target.value);
                          clearFieldError('preferredTimeSlot');
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                      >
                        {TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                    {errors.preferredTimeSlot && (
                      <p className="text-xs text-red-600 mt-1">{errors.preferredTimeSlot}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy mb-1.5">
                    Additional Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={additionalInstructions}
                    onChange={(e) => setAdditionalInstructions(e.target.value)}
                    placeholder="Fasting status, doctor prescription notes, landmark, or mobility support..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-ink focus:border-teal-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right: Single Order Summary for ALL Selected Tests */}
            <aside className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-elevated space-y-5">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="font-heading text-xl font-extrabold text-navy">
                      Order Summary ({cartCount})
                    </h2>
                    <p className="text-xs text-ink-muted mt-0.5">
                      Combined into one booking request
                    </p>
                  </div>
                  <Link
                    to="/cart"
                    className="text-xs font-semibold text-teal-primary hover:underline"
                  >
                    Edit Cart
                  </Link>
                </div>

                {/* All selected tests & individual prices */}
                <ul className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
                  {cartItems.map((test, idx) => (
                    <li
                      key={test.code}
                      className="py-3 flex items-start justify-between gap-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-navy leading-snug">
                          {idx + 1}. {test.name}
                        </p>
                        <p className="text-[11px] text-ink-muted mt-0.5">
                          <span className="font-mono text-teal-primary">{test.code}</span> &bull;{' '}
                          {test.category}
                        </p>
                      </div>
                      <span className="font-heading font-bold text-navy shrink-0">
                        {formatMrp(test.mrp)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Totals */}
                <dl className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                  <div className="flex items-center justify-between text-ink-muted">
                    <dt>Subtotal ({cartCount} tests)</dt>
                    <dd className="font-semibold text-navy">
                      ₹{totals.subtotal.toLocaleString('en-IN')}
                      {totals.hasUnpricedItems ? ' +' : ''}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                    <dt className="font-heading font-bold text-navy">Estimated Total</dt>
                    <dd className="font-heading text-2xl font-extrabold text-navy">
                      ₹{totals.estimatedTotal.toLocaleString('en-IN')}
                      {totals.hasUnpricedItems ? ' +' : ''}
                    </dd>
                  </div>
                </dl>

                {/* Price Confirmation Checkbox */}
                <div className="rounded-2xl bg-surface border border-slate-200 p-4 space-y-2">
                  <label className="flex items-start gap-3 cursor-pointer text-xs text-ink leading-relaxed">
                    <input
                      type="checkbox"
                      checked={priceDisclaimerAccepted}
                      onChange={(e) => {
                        setPriceDisclaimerAccepted(e.target.checked);
                        clearFieldError('priceDisclaimerAccepted');
                      }}
                      className="mt-0.5 h-4 w-4 accent-teal-primary rounded shrink-0"
                    />
                    <span>
                      I confirm that the displayed prices are indicative catalogue MRP values and are{' '}
                      <strong>subject to laboratory confirmation</strong> by {BRAND.name}.
                    </span>
                  </label>
                  {errors.priceDisclaimerAccepted && (
                    <p className="text-xs text-red-600 font-medium pl-7">
                      {errors.priceDisclaimerAccepted}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-primary px-6 py-4 text-sm font-bold text-white shadow-soft hover:bg-teal-deep disabled:opacity-60 transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{submitting ? 'Submitting Booking...' : 'Confirm Booking'}</span>
                </button>

                <div className="flex items-center justify-center gap-2 text-[11px] text-ink-muted">
                  <ShieldCheck className="h-4 w-4 text-accent-green shrink-0" />
                  <span>Status will be set to &ldquo;Pending Confirmation&rdquo;</span>
                </div>
              </div>
            </aside>
          </form>
        </div>
      </section>
    </PageTransition>
  );
};
