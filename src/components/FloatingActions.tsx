import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Phone, ShoppingCart } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';

export const FloatingActions: React.FC = () => {
  const { pathname } = useLocation();
  const { cartCount } = useCatalog();
  const hideCartPill = pathname === '/cart' || pathname === '/checkout';

  const generalWhatsApp = buildWhatsAppUrl(
    `Hello ${BRAND.name}, I would like to enquire about diagnostic tests and booking.`
  );

  return (
    <>
      {/* Selected Tests Quick Cart Pill (hidden on Cart and Checkout pages to avoid overlap) */}
      {cartCount > 0 && !hideCartPill && (
        <div className="fixed bottom-20 md:bottom-24 right-4 sm:right-6 z-30">
          <Link
            to="/cart"
            className="flex items-center gap-2.5 rounded-full bg-navy text-white px-4 py-3 text-xs sm:text-sm font-semibold shadow-elevated border border-white/15 hover:bg-teal-primary transition-all"
          >
            <ShoppingCart className="h-4 w-4 text-accent-green" />
            <span>
              View Cart ({cartCount} test{cartCount > 1 ? 's' : ''})
            </span>
          </Link>
        </div>
      )}

      {/* Desktop & Tablet Floating WhatsApp Button */}
      <a
        href={generalWhatsApp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with QUICK PATH DIAGNOSIS"
        className="hidden md:flex fixed bottom-6 right-6 z-30 items-center gap-2.5 rounded-full bg-[#25D366] text-white px-4 py-3 shadow-elevated hover:scale-105 transition-transform font-semibold text-sm"
      >
        <MessageCircle className="h-5 w-5" />
        <span>WhatsApp Us</span>
      </a>

      {/* Mobile Bottom Sticky Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 flex items-center gap-2 shadow-lg">
        <a
          href={BRAND.phoneHref}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-navy"
        >
          <Phone className="h-4 w-4 text-teal-primary" />
          Call
        </a>
        <a
          href={generalWhatsApp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] py-2.5 text-xs font-semibold text-white"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>
        <Link
          to={cartCount > 0 ? '/cart' : '/lab-tests'}
          className="flex-[1.3] flex items-center justify-center gap-1.5 rounded-xl bg-teal-primary py-2.5 text-xs font-semibold text-white"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>{cartCount > 0 ? `Cart (${cartCount})` : 'Add Tests'}</span>
        </Link>
      </div>
    </>
  );
};
