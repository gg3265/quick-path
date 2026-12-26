import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Info, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export const CartToast: React.FC = () => {
  const { cartToast, cartCount, dismissCartToast } = useCatalog();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm"
    >
      <AnimatePresence>
        {cartToast && (
          <motion.div
            key={cartToast.timestamp}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-auto rounded-2xl bg-navy text-white border border-teal-primary/40 shadow-elevated p-4"
          >
            <div className="flex items-start gap-3">
              {cartToast.status === 'added' ? (
                <CheckCircle2 className="h-5 w-5 text-accent-green shrink-0 mt-0.5" />
              ) : (
                <Info className="h-5 w-5 text-mint shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-heading text-xs font-bold uppercase tracking-wider text-mint">
                  {cartToast.status === 'added' ? 'Added to Cart' : 'Already in Cart'}
                </p>
                <p className="text-sm font-semibold text-white truncate mt-0.5">
                  {cartToast.test.name}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-300">
                    {cartCount} {cartCount === 1 ? 'test' : 'tests'} in cart
                  </span>
                  <Link
                    to="/cart"
                    onClick={dismissCartToast}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-accent-green transition-colors"
                  >
                    <span>View Cart</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
              <button
                type="button"
                onClick={dismissCartToast}
                aria-label="Dismiss notification"
                className="p-1 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
