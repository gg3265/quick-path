import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Droplets,
  FlaskConical,
  MessageCircle,
  Phone,
  ShoppingCart,
  ThermometerSnowflake,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { TestCard } from '../components/TestCard';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  buildSingleTestWhatsAppMessage,
  formatMrp,
  formatTat,
  getContainerColorHex,
} from '../services/catalogService';

export const TestDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { tests, loading, getTestBySlugOrCode, openBookingModal, addToCart, isInCart, cartCount } =
    useCatalog();

  const test = useMemo(() => {
    if (!slug) return undefined;
    return getTestBySlugOrCode(slug);
  }, [slug, getTestBySlugOrCode]);

  useDocumentTitle(
    test
      ? `${test.name} (${test.code}) | QUICK PATH DIAGNOSIS Vasai-Virar`
      : 'Test Details | QUICK PATH DIAGNOSIS',
    test
      ? `View details for ${test.name} (${test.code}) at QUICK PATH DIAGNOSIS in Vasai-Virar. Catalogue MRP: ${formatMrp(test.mrp)}, Sample Type, Method, and Booking Enquiry.`
      : undefined
  );

  const relatedTests = useMemo(() => {
    if (!test) return [];
    return tests
      .filter((t) => t.code !== test.code && t.discipline === test.discipline)
      .slice(0, 4);
  }, [tests, test]);

  if (loading) {
    return (
      <PageTransition>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-6">
          <div className="h-8 w-48 rounded-lg bg-slate-200 animate-pulse" />
          <div className="h-64 rounded-3xl bg-white border border-slate-200 animate-pulse" />
        </div>
      </PageTransition>
    );
  }

  if (!test) {
    return (
      <PageTransition>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy">
            Diagnostic Test Not Found
          </h1>
          <p className="text-sm text-ink-muted">
            The requested test or package could not be located in the active catalogue.
          </p>
          <Link
            to="/lab-tests"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-5 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Lab Tests
          </Link>
        </div>
      </PageTransition>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(buildSingleTestWhatsAppMessage(test));

  return (
    <PageTransition>
      <section className="bg-white border-b border-slate-200/80 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <Link to="/" className="hover:text-teal-primary">
              Home
            </Link>
            <span>/</span>
            <Link to="/lab-tests" className="hover:text-teal-primary">
              Lab Tests
            </Link>
            <span>/</span>
            <Link
              to={`/lab-tests?discipline=${encodeURIComponent(test.discipline)}`}
              className="hover:text-teal-primary"
            >
              {test.discipline}
            </Link>
            <span>/</span>
            <span className="font-semibold text-navy truncate max-w-xs">{test.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Main Info */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="rounded-lg bg-mint px-3 py-1 text-xs font-bold text-navy">
                    {test.category}
                  </span>
                  <span className="rounded-lg bg-surface border border-slate-200 px-3 py-1 text-xs font-semibold text-teal-primary">
                    {test.discipline}
                  </span>
                  <span className="rounded-lg bg-surface border border-slate-200 px-3 py-1 font-mono text-xs text-ink-muted">
                    Code: {test.code}
                  </span>
                  <span className="rounded-lg bg-surface border border-slate-200 px-3 py-1 text-xs text-ink-muted">
                    S.No. #{test.serialNumber}
                  </span>
                </div>

                <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy leading-tight">
                  {test.name}
                </h1>
              </div>

              {/* Quick Specification Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-surface p-4 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-primary mb-1">
                    <Clock className="h-4 w-4" />
                    Report Delivery Days
                  </div>
                  <p className="font-heading text-sm font-bold text-navy">
                    {formatTat(test.reportDeliveryDays)}
                  </p>
                </div>

                <div className="rounded-2xl bg-surface p-4 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-primary mb-1">
                    <FlaskConical className="h-4 w-4" />
                    Test Methodology
                  </div>
                  <p className="font-heading text-sm font-bold text-navy">
                    {test.testMethod || 'Unavailable'}
                  </p>
                </div>

                <div className="rounded-2xl bg-surface p-4 border border-slate-200/80">
                  <div className="flex items-center gap-2 text-xs font-semibold text-teal-primary mb-1">
                    <ThermometerSnowflake className="h-4 w-4" />
                    Logistics Temperature
                  </div>
                  <p className="font-heading text-sm font-bold text-navy">
                    {test.logisticsTemp || 'Unavailable'}
                  </p>
                </div>
              </div>

              {/* Package Inclusions (if applicable) */}
              {test.packageInclusions.length > 0 && (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
                  <h2 className="font-heading text-lg font-bold text-navy mb-3">
                    Package Inclusions ({test.packageInclusions.length})
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {test.packageInclusions.map((inc, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl bg-surface px-3.5 py-2.5 text-xs text-ink border border-slate-100"
                      >
                        <CheckCircle2 className="h-4 w-4 text-accent-green shrink-0 mt-0.5" />
                        <span>{inc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sample Requirements Table (Preserving Multiple Sample Types!) */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
                <div className="flex items-center gap-2 mb-4">
                  <Droplets className="h-5 w-5 text-teal-primary" />
                  <h2 className="font-heading text-lg font-bold text-navy">
                    Sample &amp; Container Requirements
                  </h2>
                </div>
                {test.samples.length === 0 ? (
                  <p className="text-sm text-ink-muted">
                    Sample details unavailable in catalogue. Please confirm with the laboratory.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-ink-muted">
                          <th className="py-2.5 pr-4 font-semibold">Sample Type</th>
                          <th className="py-2.5 pr-4 font-semibold">Container</th>
                          <th className="py-2.5 pr-4 font-semibold">Container Colour</th>
                          <th className="py-2.5 font-semibold">Volume &amp; Unit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {test.samples.map((s, i) => (
                          <tr key={i} className="text-ink">
                            <td className="py-3 pr-4 font-semibold text-navy">
                              {s.sampleType || 'Unavailable'}
                            </td>
                            <td className="py-3 pr-4">{s.container || 'Unavailable'}</td>
                            <td className="py-3 pr-4">
                              <span className="inline-flex items-center gap-2">
                                {s.color && s.color !== 'NA' && (
                                  <span
                                    className="h-3 w-3 rounded-full border border-slate-300 shrink-0"
                                    style={{ backgroundColor: getContainerColorHex(s.color) }}
                                  />
                                )}
                                <span>{s.color || 'Unavailable'}</span>
                              </span>
                            </td>
                            <td className="py-3">
                              {[s.volume, s.unit].filter(Boolean).join(' ') || 'Unavailable'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Additional Catalogue Fields */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft space-y-4">
                <h2 className="font-heading text-lg font-bold text-navy">
                  Catalogue Instructions &amp; Schedule
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-2xl bg-surface p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Special Instructions
                    </dt>
                    <dd className="mt-1 font-medium text-navy">
                      {test.instruction || 'Unavailable'}
                    </dd>
                  </div>
                  <div className="rounded-2xl bg-surface p-4">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Test Schedule
                    </dt>
                    <dd className="mt-1 font-medium text-navy">
                      {test.testSchedule && test.testSchedule !== 'Unavailable'
                        ? test.testSchedule
                        : 'Unavailable in catalogue (confirm with lab)'}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Mandatory Disclaimer */}
              <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-5 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950 space-y-1.5 leading-relaxed">
                  <p className="font-semibold">{BRAND.catalogueNotices.medicalDisclaimer}</p>
                  <p>
                    {BRAND.catalogueNotices.tat} {BRAND.catalogueNotices.pricing}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Sticky Booking Box */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-elevated space-y-5">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    Catalogue MRP
                  </span>
                  <p className="font-heading text-3xl font-extrabold text-navy mt-1">
                    {formatMrp(test.mrp)}
                  </p>
                  <p className="text-[11px] text-ink-muted mt-1">
                    Indicative catalogue MRP. Final charges confirmed by QUICK PATH DIAGNOSIS.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={() => addToCart(test)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-colors ${
                      isInCart(test.code)
                        ? 'border-accent-green bg-mint text-navy'
                        : 'border-teal-primary/40 bg-mint/50 text-navy hover:bg-mint hover:border-teal-primary'
                    }`}
                  >
                    {isInCart(test.code) ? (
                      <>
                        <Check className="h-4 w-4 text-accent-green" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-4 w-4 text-teal-primary" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>

                  {cartCount > 0 && (
                    <Link
                      to="/cart"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-surface px-5 py-2.5 text-xs font-semibold text-teal-primary hover:border-teal-primary transition-colors"
                    >
                      <span>View Cart ({cartCount} selected) &amp; Checkout</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => openBookingModal([test])}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-primary px-5 py-3.5 text-sm font-semibold text-white shadow-soft hover:bg-teal-deep transition-colors"
                  >
                    <CalendarCheck2 className="h-4 w-4" />
                    <span>Book This Test</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Enquire on WhatsApp</span>
                  </a>

                  <a
                    href={BRAND.phoneHref}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-surface px-5 py-3.5 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
                  >
                    <Phone className="h-4 w-4 text-teal-primary" />
                    <span>Call the Laboratory</span>
                  </a>
                </div>

                <div className="pt-4 border-t border-slate-100 text-xs text-ink-muted space-y-1">
                  <p className="font-semibold text-navy">{BRAND.name}</p>
                  <p>{BRAND.location}</p>
                  <p>{BRAND.phoneDisplay}</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Related Investigations */}
      {relatedTests.length > 0 && (
        <section className="py-14 bg-surface">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-navy">
                Related {test.discipline} Investigations
              </h2>
              <Link
                to={`/lab-tests?discipline=${encodeURIComponent(test.discipline)}`}
                className="text-sm font-semibold text-teal-primary hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {relatedTests.map((rt) => (
                <TestCard key={rt.code} test={rt} />
              ))}
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  );
};
