import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock, Droplets, Plus } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatMrp, formatTat, getPrimarySampleSummary } from '../services/catalogService';
import type { LabTest } from '../types/catalog';

interface TestCardProps {
  test: LabTest;
}

export const TestCard: React.FC<TestCardProps> = ({ test }) => {
  const { openBookingModal, addToBookingCart, removeFromBookingCart, isInBookingCart } =
    useCatalog();
  const inCart = isInBookingCart(test.code);
  const sampleSummary = getPrimarySampleSummary(test);

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-teal-primary/40 hover:shadow-elevated">
      <div>
        {/* Top badges */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="inline-flex items-center rounded-lg bg-mint/80 px-2.5 py-1 text-[11px] font-semibold text-navy">
            {test.category}
          </span>
          <span className="font-mono text-[11px] font-medium text-ink-muted bg-surface px-2 py-1 rounded-md border border-slate-200/70">
            {test.code}
          </span>
        </div>

        {/* Name */}
        <Link to={`/lab-tests/${test.slug}`} className="block">
          <h3 className="font-heading text-base font-bold text-navy leading-snug line-clamp-2 group-hover:text-teal-primary transition-colors">
            {test.name}
          </h3>
        </Link>

        {/* Discipline subtitle */}
        <p className="text-xs text-ink-muted mt-1">{test.discipline}</p>

        {/* Package Inclusions preview if applicable */}
        {test.packageInclusions.length > 0 && (
          <div className="mt-3 rounded-xl bg-surface px-3 py-2 border border-slate-100">
            <p className="text-[11px] font-semibold text-teal-primary mb-1">
              Includes {test.packageInclusions.length} investigation
              {test.packageInclusions.length > 1 ? 's' : ''}
            </p>
            <p className="text-xs text-ink-muted line-clamp-2">
              {test.packageInclusions.slice(0, 3).join(' • ')}
              {test.packageInclusions.length > 3 ? ' ...' : ''}
            </p>
          </div>
        )}

        {/* Key Metadata */}
        <div className="mt-4 space-y-2 text-xs text-ink-muted">
          <div className="flex items-center gap-2">
            <Droplets className="h-3.5 w-3.5 text-teal-primary shrink-0" />
            <span className="truncate" title={sampleSummary}>
              Sample: <strong className="font-medium text-ink">{sampleSummary}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-teal-primary shrink-0" />
            <span>
              TAT: <strong className="font-medium text-ink">{formatTat(test.reportDeliveryDays)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Price & Actions */}
      <div className="mt-5 pt-4 border-t border-slate-100">
        <div className="flex items-baseline justify-between mb-3.5">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-ink-muted block">
              Catalogue MRP
            </span>
            <span className="font-heading text-lg font-extrabold text-navy">
              {formatMrp(test.mrp)}
            </span>
          </div>
          <Link
            to={`/lab-tests/${test.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-primary hover:text-teal-deep transition-colors"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openBookingModal([test])}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-teal-primary transition-colors"
          >
            Book Now
          </button>
          <button
            type="button"
            onClick={() => (inCart ? removeFromBookingCart(test.code) : addToBookingCart(test))}
            aria-label={inCart ? 'Remove from enquiry list' : 'Add to enquiry list'}
            title={inCart ? 'Added to enquiry list' : 'Add to multi-test enquiry'}
            className={`inline-flex items-center justify-center rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
              inCart
                ? 'border-accent-green bg-mint text-navy'
                : 'border-slate-200 bg-white text-ink-muted hover:border-teal-primary hover:text-teal-primary'
            }`}
          >
            {inCart ? <Check className="h-4 w-4 text-accent-green" /> : <Plus className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </article>
  );
};
