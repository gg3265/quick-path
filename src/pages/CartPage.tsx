import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Droplets,
  PackageCheck,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { BRAND } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { calculateCartTotals } from '../services/bookingService';
import {
  formatMrp,
  formatTat,
  getPrimarySampleSummary,
} from '../services/catalogService';

export const CartPage: React.FC = () => {
  useDocumentTitle(
    'Diagnostic Cart | QUICK PATH DIAGNOSIS Vasai-Virar',
    'Review your selected diagnostic tests and packages, check catalogue pricing, and proceed to single checkout at QUICK PATH DIAGNOSIS.'
  );

  const navigate = useNavigate();
  const { cartItems, cartCount, removeFromCart, clearCart } = useCatalog();

  const totals = useMemo(() => calculateCartTotals(cartItems), [cartItems]);

  return (
    <PageTransition>
      {/* Header */}
      <section className="bg-white border-b border-slate-200/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
                <ShoppingCart className="h-3.5 w-3.5" />
                Multi-Test Diagnostic Cart
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-navy mt-1.5">
                Your Selected Tests
              </h1>
              <p className="text-sm text-ink-muted mt-1.5">
                {cartCount === 0
                  ? 'Add multiple blood tests or preventive health packages and book them together in a single checkout.'
                  : `${cartCount} ${cartCount === 1 ? 'investigation' : 'investigations'} ready for single checkout.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/lab-tests"
                className="whitespace-nowrap inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Continue Shopping</span>
              </Link>
              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="whitespace-nowrap inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4 shrink-0" />
                  <span>Clear Cart</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 bg-surface min-h-[58vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {cartCount === 0 ? (
            <div className="max-w-2xl mx-auto rounded-3xl border border-slate-200 bg-white p-10 sm:p-12 text-center shadow-soft space-y-5">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-mint flex items-center justify-center text-teal-primary">
                <ShoppingCart className="h-8 w-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-heading text-2xl font-extrabold text-navy">
                  Your cart is currently empty
                </h2>
                <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
                  Browse our diagnostic test catalogue or preventive health packages and click{' '}
                  <strong>&ldquo;Add to Cart&rdquo;</strong> on any tests you need.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/lab-tests"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-6 py-3 text-sm font-semibold text-white shadow-soft hover:bg-teal-deep transition-colors"
                >
                  <span>Continue Shopping</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/packages"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
                >
                  <PackageCheck className="h-4 w-4 text-teal-primary" />
                  <span>Browse Health Packages</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Selected Test Items */}
              <div className="lg:col-span-8 space-y-4">
                {cartItems.map((test) => {
                  const sampleSummary = getPrimarySampleSummary(test);
                  return (
                    <article
                      key={test.code}
                      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-lg bg-mint/80 px-2.5 py-0.5 text-[11px] font-semibold text-navy">
                            {test.category}
                          </span>
                          <span className="font-mono text-[11px] font-medium text-ink-muted bg-surface px-2 py-0.5 rounded-md border border-slate-200/70">
                            {test.code}
                          </span>
                          <span className="text-[11px] text-ink-muted">{test.discipline}</span>
                        </div>

                        <Link
                          to={`/lab-tests/${test.slug}`}
                          className="block font-heading text-base sm:text-lg font-bold text-navy hover:text-teal-primary transition-colors"
                        >
                          {test.name}
                        </Link>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Droplets className="h-3.5 w-3.5 text-teal-primary" />
                            Sample: <strong className="font-medium text-ink">{sampleSummary}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-teal-primary" />
                            TAT:{' '}
                            <strong className="font-medium text-ink">
                              {formatTat(test.reportDeliveryDays)}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                        <div className="text-left sm:text-right">
                          <span className="text-[10px] uppercase tracking-wider text-ink-muted block">
                            Catalogue MRP
                          </span>
                          <span className="font-heading text-xl font-extrabold text-navy">
                            {formatMrp(test.mrp)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(test.code)}
                          aria-label={`Remove ${test.name} from cart`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-ink-muted hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Right: Order Summary */}
              <aside className="lg:col-span-4 lg:sticky lg:top-28">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-elevated space-y-5">
                  <div>
                    <h2 className="font-heading text-xl font-extrabold text-navy">
                      Cart Summary
                    </h2>
                    <p className="text-xs text-ink-muted mt-0.5">
                      All {cartCount} {cartCount === 1 ? 'test' : 'tests'} will be combined into one
                      single booking.
                    </p>
                  </div>

                  <dl className="space-y-3 border-y border-slate-100 py-4 text-sm">
                    <div className="flex items-center justify-between text-ink-muted">
                      <dt>Selected Tests</dt>
                      <dd className="font-semibold text-navy">{cartCount}</dd>
                    </div>
                    <div className="flex items-center justify-between text-ink-muted">
                      <dt>Subtotal (Catalogue MRP)</dt>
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

                  {totals.hasUnpricedItems && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                      One or more selected investigations list price as unavailable or confirm with
                      lab. Final pricing will be confirmed by QUICK PATH DIAGNOSIS.
                    </p>
                  )}

                  <div className="rounded-2xl bg-surface border border-slate-200/80 p-3.5 flex items-start gap-2.5 text-xs text-ink-muted">
                    <AlertCircle className="h-4 w-4 text-teal-primary shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{BRAND.catalogueNotices.pricing}</p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => navigate('/checkout')}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-primary px-5 py-3.5 text-sm font-semibold text-white shadow-soft hover:bg-teal-deep transition-colors"
                    >
                      <span>Proceed to Checkout</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <Link
                      to="/lab-tests"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-navy hover:border-teal-primary hover:text-teal-primary transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Continue Shopping</span>
                    </Link>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
};
