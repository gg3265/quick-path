import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND } from '../config/brand';
import { DIAGNOSTIC_DISCIPLINES } from '../services/catalogService';
import { BrandLogo } from './Navbar';

export const Footer: React.FC = () => {
  const featuredCategories = DIAGNOSTIC_DISCIPLINES.slice(0, 8);

  return (
    <footer className="bg-navy text-white border-t border-navy-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="text-sm text-slate-300 leading-relaxed">
              Diagnostic laboratory and pathology testing services in Vasai-Virar, Maharashtra.
              Explore a comprehensive test catalogue with transparent test details and convenient
              booking assistance.
            </p>
            <p className="text-xs font-medium text-mint tracking-wide">{BRAND.tagline}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-mint mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/lab-tests" className="hover:text-white transition-colors">
                  Explore All Lab Tests
                </Link>
              </li>
              <li>
                <Link to="/packages" className="hover:text-white transition-colors">
                  Health Packages
                </Link>
              </li>
              <li>
                <Link to="/home-collection" className="hover:text-white transition-colors">
                  Home Sample Collection
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">
                  Location &amp; Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Diagnostic Categories */}
          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-mint mb-4">
              Test Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {featuredCategories.map((cat) => (
                <li key={cat.name}>
                  <Link
                    to={`/lab-tests?discipline=${encodeURIComponent(cat.name)}`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Location */}
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-mint">
              Contact &amp; Location
            </h3>
            <div className="space-y-3 text-sm text-slate-300">
              <a
                href={BRAND.phoneHref}
                className="flex items-start gap-2.5 hover:text-white transition-colors"
              >
                <Phone className="h-4 w-4 text-accent-green mt-0.5 shrink-0" />
                <span>{BRAND.phoneDisplay}</span>
              </a>
              <a
                href={BRAND.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2.5 hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-accent-green mt-0.5 shrink-0" />
                <span>WhatsApp Booking Enquiry</span>
              </a>
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-accent-green mt-0.5 shrink-0" />
                <span>{BRAND.location}</span>
              </div>
              <a
                href={BRAND.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-mint hover:underline pt-1"
              >
                Get Directions on Google Maps
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Catalogue Disclaimer & Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            {BRAND.catalogueNotices.pricing} {BRAND.catalogueNotices.tat}
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>
              &copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link to="/admin" className="hover:text-white transition-colors">
                Staff Portal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
