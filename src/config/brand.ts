export const BRAND = {
  name: 'QUICK PATH DIAGNOSIS',
  tagline: 'Clarity in Every Test. Confidence in Every Result.',
  heroHeadline: 'Your Health Deserves Clarity.',
  phoneDisplay: '+91 99871 99108',
  phoneHref: 'tel:+919987199108',
  whatsappNumber: '919987199108',
  whatsappBaseUrl: 'https://wa.me/919987199108',
  location: 'CRV9+3J9, Vasai-Virar, Maharashtra, India',
  googleMapsEmbedUrl:
    'https://maps.google.com/maps?q=CRV9%2B3J9,+Vasai-Virar,+Maharashtra,+India&t=&z=15&ie=UTF8&iwloc=&output=embed',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=CRV9%2B3J9+Vasai-Virar+Maharashtra+India',
  catalogueNotices: {
    tat: 'Indicated turnaround time (TAT) in the source catalogue is measured from NRL SRA (Sample Receipt & Accessioning) to reporting and is indicative only. Please confirm final reporting timelines with the laboratory.',
    pricing:
      'Displayed prices are catalogue MRP values and must be verified with QUICK PATH DIAGNOSIS before being treated as final customer quotations.',
    medicalDisclaimer:
      'Please consult your healthcare professional for test selection and preparation instructions. Test availability, final pricing and reporting timelines should be confirmed with the laboratory.',
  },
} as const;

export const DEFAULT_TIMINGS_PLACEHOLDER =
  'Timings are confirmed directly by the laboratory — call or WhatsApp +91 99871 99108 before visiting.';

export function buildWhatsAppUrl(message: string): string {
  return `${BRAND.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}
