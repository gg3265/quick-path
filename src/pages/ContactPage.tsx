import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ContactPage: React.FC = () => {
  useDocumentTitle(
    'Contact & Location | QUICK PATH DIAGNOSIS Vasai-Virar',
    'Visit or contact QUICK PATH DIAGNOSIS at CRV9+3J9, Vasai-Virar, Maharashtra, India. Call +91 99871 99108 or message us on WhatsApp.'
  );

  const { labTimings } = useCatalog();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [subject, setSubject] = useState('General Test Enquiry');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || mobile.replace(/\D/g, '').length < 10 || !message.trim()) {
      setError('Please enter your name, a valid 10-digit mobile number, and your enquiry message.');
      return;
    }
    setError('');
    const waMsg = [
      `Hello ${BRAND.name},`,
      `*Contact Enquiry (${subject})*`,
      `*Name:* ${name.trim()}`,
      `*Mobile:* ${mobile.trim()}`,
      `*Message:* ${message.trim()}`,
    ].join('\n');
    window.open(buildWhatsAppUrl(waMsg), '_blank', 'noopener,noreferrer');
  };

  return (
    <PageTransition>
      <section className="bg-white border-b border-slate-200/80 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
            Location &amp; Support
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-navy mt-1.5">
            Contact {BRAND.name}
          </h1>
          <p className="text-sm sm:text-base text-ink-muted mt-2 max-w-2xl">
            Reach out for test availability, pricing verification, home sample collection enquiries,
            or directions to our Vasai-Virar diagnostic centre.
          </p>
        </div>
      </section>

      <section className="py-12 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Contact Info + Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <h2 className="font-heading text-xl font-bold text-navy">{BRAND.name}</h2>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-mint flex items-center justify-center text-teal-primary shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Phone / WhatsApp
                    </p>
                    <a
                      href={BRAND.phoneHref}
                      className="font-heading text-lg font-bold text-navy hover:text-teal-primary"
                    >
                      {BRAND.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-mint flex items-center justify-center text-teal-primary shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Location
                    </p>
                    <p className="text-sm font-semibold text-navy mt-0.5">{BRAND.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="h-10 w-10 rounded-xl bg-mint flex items-center justify-center text-teal-primary shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Laboratory Hours
                    </p>
                    <p className="text-xs sm:text-sm text-ink mt-0.5 leading-relaxed">{labTimings}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <a
                  href={BRAND.phoneHref}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy px-4 py-3 text-xs font-semibold text-white hover:bg-navy-light"
                >
                  <Phone className="h-4 w-4" />
                  Call Now
                </a>
                <a
                  href={buildWhatsAppUrl(`Hello ${BRAND.name}, I would like to get in touch.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-3 text-xs font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={BRAND.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-3 text-xs font-semibold text-navy hover:border-teal-primary"
                >
                  <Navigation className="h-4 w-4 text-teal-primary" />
                  Directions
                </a>
              </div>
            </div>

            {/* Interactive Google Map */}
            <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-soft flex flex-col min-h-[360px]">
              <iframe
                title="QUICK PATH DIAGNOSIS Vasai-Virar Location Map"
                src={BRAND.googleMapsEmbedUrl}
                className="w-full flex-1 min-h-[340px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="px-5 py-3 bg-white border-t border-slate-100 flex items-center justify-between text-xs text-ink-muted">
                <span>Location Pin: {BRAND.location}</span>
                <a
                  href={BRAND.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal-primary hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Enquiry Form */}
          <form
            onSubmit={handleSubmit}
            className="max-w-3xl mx-auto rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-soft space-y-5"
          >
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-navy">Send an Enquiry</h2>
              <p className="text-xs text-ink-muted mt-1">
                Submit your question and continue directly in WhatsApp with {BRAND.name}.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">Your Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">Enquiry Topic</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none bg-white"
              >
                <option value="General Test Enquiry">General Test Enquiry</option>
                <option value="Price & Quotation Confirmation">Price &amp; Quotation Confirmation</option>
                <option value="Home Sample Collection">Home Sample Collection</option>
                <option value="Doctor / Clinic Collaboration">Doctor / Clinic Collaboration</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">Message *</label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share the test name, code, or question..."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-6 py-3 text-sm font-semibold text-white hover:bg-teal-deep transition-colors"
            >
              <Send className="h-4 w-4" />
              Send Enquiry via WhatsApp
            </button>
          </form>
        </div>
      </section>
    </PageTransition>
  );
};
