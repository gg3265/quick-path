import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  HeartHandshake,
  MessageCircle,
  Microscope,
  Phone,
  ShoppingCart,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { BRAND, buildWhatsAppUrl } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const AboutPage: React.FC = () => {
  useDocumentTitle(
    'About Us | QUICK PATH DIAGNOSIS Vasai-Virar',
    'Learn about QUICK PATH DIAGNOSIS in Vasai-Virar, Maharashtra—our patient-first diagnostic philosophy, transparent test catalogue, and laboratory services.'
  );

  const { tests, cartCount } = useCatalog();

  const whatsappUrl = buildWhatsAppUrl(
    `Hello ${BRAND.name}, I would like to connect with your diagnostic laboratory team.`
  );

  return (
    <PageTransition>
      {/* Editorial Header */}
      <section className="bg-white border-b border-slate-200/80 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3.5 py-1.5 text-xs font-bold text-navy">
                About {BRAND.name}
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy leading-tight">
                Diagnostics Designed for <span className="text-gradient-teal">Clarity</span> and
                Patient Confidence.
              </h1>
              <p className="text-base text-ink-muted leading-relaxed">
                {BRAND.name} is a diagnostic laboratory and pathology testing centre serving
                patients, families, and healthcare professionals in Vasai-Virar, Maharashtra. We
                aim to make accessing laboratory investigations clear, approachable, and well
                guided.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/lab-tests"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal-primary px-6 py-3.5 text-sm font-semibold text-white hover:bg-teal-deep transition-colors"
                >
                  <span>Explore Lab Tests</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={cartCount > 0 ? '/cart' : '/packages'}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-navy hover:border-teal-primary"
                >
                  <ShoppingCart className="h-4 w-4 text-teal-primary" />
                  <span>{cartCount > 0 ? `View Cart (${cartCount})` : 'Health Packages'}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-3xl overflow-hidden shadow-elevated border border-slate-200 aspect-[3/4]">
                  <img
                    src="/images/hero-lab.jpg"
                    alt="Diagnostic laboratory environment at QUICK PATH DIAGNOSIS"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-3xl overflow-hidden shadow-elevated border border-slate-200 aspect-[3/4] mt-8">
                  <img
                    src="/images/lab-precision.jpg"
                    alt="Diagnostic sample collection containers"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Approach & Philosophy */}
      <section className="py-16 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ClipboardList,
                title: 'Our Approach to Diagnostics',
                desc: 'We provide clear upfront information on every investigation—sample types, container specifications, methodologies, special instructions, and indicative turnaround timelines.',
              },
              {
                icon: HeartHandshake,
                title: 'Patient-First Service Philosophy',
                desc: 'From first-time routine checkups to doctor-prescribed specialised panels, our team helps patients understand test requirements and navigate booking effortlessly.',
              },
              {
                icon: Microscope,
                title: 'Structured Laboratory Services',
                desc: `Our catalogue spans ${tests.length > 0 ? tests.length.toLocaleString('en-IN') : 'comprehensive'} investigations across haematology, biochemistry, endocrinology, allergy testing, microbiology, histopathology, and molecular diagnostics.`,
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft space-y-3"
              >
                <div className="h-11 w-11 rounded-2xl bg-mint flex items-center justify-center text-teal-primary">
                  <card.icon className="h-5 w-5" />
                </div>
                <h2 className="font-heading text-xl font-bold text-navy">{card.title}</h2>
                <p className="text-sm text-ink-muted leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-surface p-8 sm:p-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-navy mb-6">
              Supporting Every Healthcare Journey in Vasai-Virar
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                'Individuals seeking specific diagnostic blood or urine tests',
                'Families planning routine preventive health checkups',
                'Patients with doctor-prescribed pathology investigations',
                'Residents looking for convenient testing access in Vasai-Virar',
                'Clinicians and healthcare professionals referring specialised tests',
                'Patients requiring transparent sample preparation guidance',
              ].map((point) => (
                <div key={point} className="flex items-start gap-3 bg-white rounded-2xl p-4 border border-slate-200/70">
                  <CheckCircle2 className="h-5 w-5 text-accent-green shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-navy">{point}</span>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-heading text-base font-bold text-navy">
                  Have questions about a specific test?
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Speak with {BRAND.name} directly on phone or WhatsApp.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={BRAND.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy-light"
                >
                  <Phone className="h-4 w-4" />
                  {BRAND.phoneDisplay}
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
