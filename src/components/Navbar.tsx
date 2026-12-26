import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck2, MapPin, Menu, Phone, ShoppingCart, X } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/lab-tests', label: 'Lab Tests' },
  { to: '/packages', label: 'Health Packages' },
  { to: '/home-collection', label: 'Home Collection' },
  { to: '/contact', label: 'Contact' },
];

export const BrandLogo: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <Link to="/" className="flex items-center gap-3 group focus:outline-none">
    <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy via-navy-light to-teal-primary shadow-soft transition-transform duration-300 group-hover:scale-105">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M4 12H7.5L9.8 6.5L13.6 17.5L16.2 12H20"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19.5" cy="12" r="2" fill="#42B883" />
      </svg>
    </div>
    <div className="flex flex-col">
      <span
        className={`font-heading text-base sm:text-lg font-extrabold tracking-tight leading-none ${
          dark ? 'text-white' : 'text-navy'
        }`}
      >
        QUICK PATH
      </span>
      <span
        className={`text-[10px] font-semibold tracking-[0.22em] uppercase mt-1 ${
          dark ? 'text-mint' : 'text-teal-primary'
        }`}
      >
        DIAGNOSIS
      </span>
    </div>
  </Link>
);

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cartCount } = useCatalog();

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* A. Slim Announcement Bar */}
      <div className="bg-navy text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium tracking-wide text-mint/95 flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-green animate-pulse" />
            Your health journey starts with the right diagnostics.
          </p>
          <div className="hidden sm:flex items-center gap-5 text-white/80">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent-green" />
              Vasai-Virar, Maharashtra
            </span>
            <a
              href={BRAND.phoneHref}
              className="flex items-center gap-1.5 font-medium text-white hover:text-mint transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-accent-green" />
              {BRAND.phoneDisplay}
            </a>
          </div>
        </div>
      </div>

      {/* B. Sticky Glassmorphism Navigation */}
      <nav
        aria-label="Primary Navigation"
        className="glass-panel border-b border-slate-200/80 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <BrandLogo />

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap px-2.5 xl:px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-mint/70 text-navy font-semibold'
                      : 'text-ink-muted hover:text-navy hover:bg-slate-100/80'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right CTAs */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Link
              to="/cart"
              aria-label={`View diagnostic test cart (${cartCount} items)`}
              className={`relative whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                cartCount > 0
                  ? 'border-teal-primary/30 bg-mint text-navy hover:bg-teal-light'
                  : 'border-slate-200 bg-white text-navy hover:border-teal-primary hover:text-teal-primary'
              }`}
              title="Diagnostic Test Cart"
            >
              <ShoppingCart className="h-4 w-4 text-teal-primary shrink-0" />
              <span className="hidden xl:inline">Cart</span>
              <span
                className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold ${
                  cartCount > 0 ? 'bg-teal-primary text-white' : 'bg-slate-200 text-navy'
                }`}
              >
                {cartCount}
              </span>
            </Link>
            <a
              href={BRAND.phoneHref}
              className="whitespace-nowrap inline-flex items-center gap-2 px-3 xl:px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-navy text-sm font-semibold hover:border-teal-primary hover:text-teal-primary transition-all"
            >
              <Phone className="h-4 w-4 shrink-0" />
              <span>Call Now</span>
            </a>
            <Link
              to={cartCount > 0 ? '/cart' : '/lab-tests'}
              className="whitespace-nowrap inline-flex items-center gap-2 px-3.5 xl:px-4 py-2.5 rounded-xl bg-teal-primary text-white text-sm font-semibold shadow-sm hover:bg-teal-deep active:scale-[0.98] transition-all"
            >
              <CalendarCheck2 className="h-4 w-4 shrink-0" />
              <span>{cartCount > 0 ? 'Checkout' : 'Explore Tests'}</span>
            </Link>
          </div>

          {/* Mobile Hamburger & Cart */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              to="/cart"
              className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold ${
                cartCount > 0
                  ? 'border-teal-primary/30 bg-mint text-navy'
                  : 'border-slate-200 bg-white text-navy'
              }`}
              aria-label={`View diagnostic test cart (${cartCount} items)`}
            >
              <ShoppingCart className="h-4 w-4 text-teal-primary" />
              <span
                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                  cartCount > 0 ? 'bg-teal-primary text-white' : 'bg-slate-200 text-navy'
                }`}
              >
                {cartCount}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 rounded-xl border border-slate-200 bg-white text-navy hover:bg-slate-50"
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="lg:hidden border-t border-slate-200 bg-white overflow-hidden"
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-mint text-navy font-semibold'
                          : 'text-ink-muted hover:bg-surface hover:text-navy'
                      }`
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <div className="pt-3 mt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                  <a
                    href={BRAND.phoneHref}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-navy text-sm font-semibold"
                  >
                    <Phone className="h-4 w-4 text-teal-primary" />
                    Call Now
                  </a>
                  <Link
                    to={cartCount > 0 ? '/cart' : '/lab-tests'}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-primary text-white text-sm font-semibold"
                  >
                    <CalendarCheck2 className="h-4 w-4" />
                    <span>{cartCount > 0 ? `Cart (${cartCount})` : 'Explore Tests'}</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
};
