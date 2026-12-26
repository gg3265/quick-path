import React, { useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  buildBookingWhatsAppMessage,
  getBookingWithItems,
} from '../services/bookingService';
import { formatMrp } from '../services/catalogService';
import type { BookingWithItems } from '../types/catalog';

export const BookingSuccessPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const location = useLocation();
  const stateBooking = (location.state as { booking?: BookingWithItems } | null)?.booking;

  const booking = useMemo(() => {
    if (stateBooking && stateBooking.id === bookingId) return stateBooking;
    if (!bookingId) return null;
    return getBookingWithItems(bookingId);
  }, [bookingId, stateBooking]);

  useDocumentTitle(
    booking
      ? `Booking ${booking.id} | QUICK PATH DIAGNOSIS`
      : 'Booking Confirmation | QUICK PATH DIAGNOSIS'
  );

  const [copied, setCopied] = useState(false);

  const handleCopyId = async () => {
    if (!booking) return;
    try {
      await navigator.clipboard.writeText(booking.id);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (!booking) {
    return (
      <PageTransition>
        <section className="py-20 bg-surface min-h-[65vh] px-4">
          <div className="max-w-xl mx-auto rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-soft space-y-4">
            <h1 className="font-heading text-2xl font-extrabold text-navy">
              Booking Record Not Found
            </h1>
            <p className="text-sm text-ink-muted">
              We could not locate the booking details for this reference on this device.
            </p>
            <Link
              to="/lab-tests"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-6 py-3 text-sm font-semibold text-white"
            >
              Browse Diagnostic Tests
            </Link>
          </div>
        </section>
      </PageTransition>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(buildBookingWhatsAppMessage(booking));

  return (
    <PageTransition>
      <section className="py-12 lg:py-16 bg-surface min-h-[75vh]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Success Hero Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10 shadow-elevated text-center space-y-5">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-mint flex items-center justify-center text-accent-green">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs font-bold text-amber-800">
                Status: {booking.status}
              </span>
              <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy">
                Booking Request Submitted!
              </h1>
              <p className="text-sm text-ink-muted max-w-xl mx-auto leading-relaxed">
                Your single booking containing{' '}
                <strong className="text-navy">
                  {booking.items.length} diagnostic{' '}
                  {booking.items.length === 1 ? 'investigation' : 'investigations'}
                </strong>{' '}
                has been saved. Our laboratory team will confirm availability, final charges, and
                collection schedule with you directly.
              </p>
            </div>

            {/* Booking ID Box */}
            <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-surface border border-slate-200 px-5 py-3">
              <div className="text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted block">
                  Booking ID
                </span>
                <span className="font-mono text-lg sm:text-xl font-extrabold text-navy">
                  {booking.id}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyId}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy hover:border-teal-primary"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-accent-green" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-teal-primary" />
                    <span>Copy ID</span>
                  </>
                )}
              </button>
            </div>

            {/* Section 5: WhatsApp & Call Actions */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-soft hover:bg-teal-primary transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Send Booking Details on WhatsApp</span>
              </a>
              <a
                href={BRAND.phoneHref}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
              >
                <Phone className="h-4 w-4 text-teal-primary" />
                <span>Call {BRAND.phoneDisplay}</span>
              </a>
            </div>
          </div>

          {/* Patient & Collection Summary */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-base font-extrabold text-navy flex items-center gap-2">
                <User className="h-4 w-4 text-teal-primary" />
                Patient Details
              </h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Full Name</dt>
                  <dd className="font-semibold text-navy text-right">{booking.fullName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Age / Gender</dt>
                  <dd className="font-semibold text-navy text-right">
                    {booking.age} yrs &bull; {booking.gender}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Mobile Number</dt>
                  <dd className="font-semibold text-navy text-right">{booking.mobileNumber}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">WhatsApp Number</dt>
                  <dd className="font-semibold text-navy text-right">{booking.whatsappNumber}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft space-y-3">
              <h2 className="font-heading text-base font-extrabold text-navy flex items-center gap-2">
                <Calendar className="h-4 w-4 text-teal-primary" />
                Collection Preferences
              </h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Collection Mode</dt>
                  <dd className="font-semibold text-navy text-right">{booking.collectionType}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Preferred Date</dt>
                  <dd className="font-semibold text-navy text-right">{booking.preferredDate}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-teal-primary" />
                    Time Slot
                  </dt>
                  <dd className="font-semibold text-navy text-right">
                    {booking.preferredTimeSlot}
                  </dd>
                </div>
                <div className="pt-1 border-t border-slate-100">
                  <dt className="text-xs text-ink-muted flex items-center gap-1 mb-0.5">
                    <MapPin className="h-3.5 w-3.5 text-teal-primary" />
                    Address &amp; Pincode
                  </dt>
                  <dd className="text-xs font-medium text-navy leading-relaxed">
                    {booking.fullAddress}, Pincode: {booking.pincode}
                  </dd>
                </div>
                {booking.additionalInstructions && (
                  <div className="pt-1 border-t border-slate-100">
                    <dt className="text-xs text-ink-muted mb-0.5">Additional Instructions</dt>
                    <dd className="text-xs font-medium text-navy">
                      {booking.additionalInstructions}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* All Booked Tests (One-to-Many Items) */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <h2 className="font-heading text-lg font-extrabold text-navy">
                Booked Diagnostic Tests ({booking.items.length})
              </h2>
              <span className="text-xs font-mono text-ink-muted">{booking.id}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-ink-muted">
                    <th className="py-2.5 pr-4 font-semibold">#</th>
                    <th className="py-2.5 pr-4 font-semibold">Test / Package</th>
                    <th className="py-2.5 pr-4 font-semibold">Code</th>
                    <th className="py-2.5 pr-4 font-semibold">Category</th>
                    <th className="py-2.5 font-semibold text-right">Catalogue MRP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {booking.items.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 text-xs text-ink-muted">{idx + 1}</td>
                      <td className="py-3 pr-4 font-semibold text-navy">{item.testName}</td>
                      <td className="py-3 pr-4 font-mono text-xs text-teal-primary">
                        {item.testCode}
                      </td>
                      <td className="py-3 pr-4 text-xs text-ink-muted">{item.testCategory}</td>
                      <td className="py-3 text-right font-heading font-bold text-navy">
                        {formatMrp(item.price)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-ink-muted max-w-lg leading-relaxed">
                {BRAND.catalogueNotices.pricing}
              </p>
              <div className="text-left sm:text-right shrink-0">
                <span className="text-xs text-ink-muted block">Estimated Catalogue Total</span>
                <span className="font-heading text-2xl font-extrabold text-navy">
                  ₹{booking.estimatedTotal.toLocaleString('en-IN')}
                  {booking.hasUnpricedItems ? ' +' : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to="/lab-tests"
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-teal-primary transition-colors"
            >
              <span>Browse More Tests</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/"
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy hover:border-teal-primary"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
