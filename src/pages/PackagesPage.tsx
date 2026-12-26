import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, PackageCheck, Search, ShoppingCart, X } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { BRAND } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { formatMrp, formatTat, searchTests } from '../services/catalogService';

export const PackagesPage: React.FC = () => {
  useDocumentTitle(
    'Health Packages & Preventive Profiles | QUICK PATH DIAGNOSIS Vasai-Virar',
    'Browse verified clinical health checkup packages, diabetic screens, thyroid panels, and preventive profiles from QUICK PATH DIAGNOSIS in Vasai-Virar.'
  );

  const { tests, loading, openBookingModal, addToCart, isInCart } = useCatalog();
  const [query, setQuery] = useState('');
  const [pkgType, setPkgType] = useState<'all' | 'Lupikavach Packages' | 'Clinical Packages'>('all');

  const packageTests = useMemo(() => {
    let base = tests.filter(
      (t) =>
        t.category === 'Clinical Packages' ||
        t.category === 'Lupikavach Packages' ||
        t.packageInclusions.length > 0
    );
    if (pkgType !== 'all') {
      base = base.filter((t) => t.category === pkgType);
    }
    if (query.trim()) {
      base = searchTests(base, query);
    }
    return base;
  }, [tests, pkgType, query]);

  return (
    <PageTransition>
      <section className="bg-gradient-to-b from-mint/40 via-white to-white border-b border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3.5 py-1 text-xs font-bold text-navy mb-3">
              <PackageCheck className="h-3.5 w-3.5 text-teal-primary" />
              Verified Catalogue Panels &amp; Packages
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-navy">
              Take a Proactive Step Towards Better Health.
            </h1>
            <p className="text-sm sm:text-base text-ink-muted mt-2.5">
              Explore clinical packages and multi-parameter diagnostic panels directly from our
              catalogue, complete with listed investigations and sample requirements.
            </p>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(['all', 'Lupikavach Packages', 'Clinical Packages'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPkgType(tab)}
                  className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    pkgType === tab
                      ? 'bg-navy text-white'
                      : 'bg-white border border-slate-200 text-ink-muted hover:border-teal-primary'
                  }`}
                >
                  {tab === 'all' ? 'All Panels & Packages' : tab}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="h-4 w-4 text-teal-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search package or included test..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-9 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-surface min-h-[55vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-ink-muted mb-6">
            Showing <strong className="text-navy">{packageTests.length}</strong> verified packages
            &amp; panels. {BRAND.catalogueNotices.pricing}
          </p>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 rounded-3xl bg-white border border-slate-200 animate-pulse"
                />
              ))}
            </div>
          ) : packageTests.length === 0 ? (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center">
              <p className="font-heading text-lg font-bold text-navy">No packages matched</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setPkgType('all');
                }}
                className="mt-4 rounded-xl bg-teal-primary px-5 py-2.5 text-sm font-semibold text-white"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packageTests.map((pkg) => (
                <div
                  key={pkg.code}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-soft hover:shadow-elevated hover:border-teal-primary/40 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="rounded-lg bg-mint px-2.5 py-1 text-[11px] font-bold text-navy">
                        {pkg.category}
                      </span>
                      <span className="font-mono text-[11px] text-ink-muted">{pkg.code}</span>
                    </div>
                    <Link to={`/lab-tests/${pkg.slug}`}>
                      <h2 className="font-heading text-lg font-extrabold text-navy hover:text-teal-primary transition-colors">
                        {pkg.name}
                      </h2>
                    </Link>

                    {pkg.packageInclusions.length > 0 ? (
                      <>
                        <p className="text-xs font-semibold text-teal-primary mt-3">
                          Included Investigations ({pkg.packageInclusions.length})
                        </p>
                        <ul className="mt-2 space-y-1.5 text-xs text-ink-muted">
                          {pkg.packageInclusions.slice(0, 6).map((inc, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="h-3.5 w-3.5 text-accent-green mt-0.5 shrink-0" />
                              <span className="line-clamp-1">{inc}</span>
                            </li>
                          ))}
                          {pkg.packageInclusions.length > 6 && (
                            <li className="text-[11px] font-semibold text-teal-primary pl-5">
                              +{pkg.packageInclusions.length - 6} more listed in details
                            </li>
                          )}
                        </ul>
                      </>
                    ) : (
                      <p className="text-xs text-ink-muted mt-3">
                        Click View Package for complete sample and methodology specifications.
                      </p>
                    )}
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
                          className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-navy hover:border-teal-primary hover:text-teal-primary"
                        >
                          View Package
                        </Link>
                        <button
                          type="button"
                          onClick={() => openBookingModal([pkg])}
                          className="inline-flex items-center justify-center rounded-xl bg-teal-primary px-3 py-2.5 text-xs font-semibold text-white hover:bg-teal-deep"
                        >
                          Enquire Now
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
};
