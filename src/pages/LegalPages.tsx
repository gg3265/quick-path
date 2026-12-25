import React from 'react';
import { PageTransition } from '../components/PageTransition';
import { BRAND } from '../config/brand';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const PrivacyPolicyPage: React.FC = () => {
  useDocumentTitle(
    'Privacy Policy | QUICK PATH DIAGNOSIS',
    'Privacy policy explaining how QUICK PATH DIAGNOSIS handles test enquiry forms and patient information.'
  );

  return (
    <PageTransition>
      <section className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <h1 className="font-heading text-3xl font-extrabold text-navy">Privacy Policy</h1>
          <p className="text-sm text-ink-muted leading-relaxed">
            {BRAND.name} respects patient confidentiality and privacy. This website serves as a
            diagnostic test information catalogue and WhatsApp-assisted enquiry portal.
          </p>
          <div className="space-y-4 text-sm text-ink leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-navy">
              1. Information You Provide
            </h2>
            <p>
              When you fill out a test booking or home collection enquiry form, the information you
              enter (such as your name, mobile number, selected tests, preferred date, and locality)
              is formatted client-side inside your browser to open a direct WhatsApp message to{' '}
              {BRAND.phoneDisplay}. We do not place personal health information into public URLs or
              public analytics events.
            </p>
            <h2 className="font-heading text-lg font-bold text-navy">
              2. Prescription Files
            </h2>
            <p>
              Optional prescription files selected in the booking modal are not uploaded to any
              third-party web server by this site; you are prompted to attach the file directly
              within your encrypted WhatsApp conversation with our laboratory team.
            </p>
            <h2 className="font-heading text-lg font-bold text-navy">3. Contact Us</h2>
            <p>
              For privacy questions, please contact {BRAND.name} at {BRAND.phoneDisplay} or visit{' '}
              {BRAND.location}.
            </p>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};

export const TermsPage: React.FC = () => {
  useDocumentTitle(
    'Terms & Conditions | QUICK PATH DIAGNOSIS',
    'Terms and conditions governing catalogue MRP values, turnaround timelines, and diagnostic test enquiries at QUICK PATH DIAGNOSIS.'
  );

  return (
    <PageTransition>
      <section className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <h1 className="font-heading text-3xl font-extrabold text-navy">
            Terms &amp; Conditions
          </h1>
          <div className="space-y-4 text-sm text-ink leading-relaxed">
            <h2 className="font-heading text-lg font-bold text-navy">
              1. Catalogue Pricing &amp; Availability
            </h2>
            <p>
              {BRAND.catalogueNotices.pricing} Test availability, methodology, and sample
              collection requirements are subject to confirmation by {BRAND.name}.
            </p>
            <h2 className="font-heading text-lg font-bold text-navy">
              2. Turnaround Time (TAT)
            </h2>
            <p>{BRAND.catalogueNotices.tat}</p>
            <h2 className="font-heading text-lg font-bold text-navy">
              3. Booking &amp; Home Collection Enquiries
            </h2>
            <p>
              Submitting an enquiry via WhatsApp or our website forms does not constitute a
              confirmed appointment. All bookings, home sample collection coverage in Vasai-Virar,
              and final quotations require direct confirmation from our laboratory team.
            </p>
            <h2 className="font-heading text-lg font-bold text-navy">
              4. Medical Disclaimer
            </h2>
            <p>{BRAND.catalogueNotices.medicalDisclaimer}</p>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
