import { BRAND, DEFAULT_TIMINGS_PLACEHOLDER } from '../config/brand';
import type { DiagnosticDiscipline, LabTest } from '../types/catalog';

const STORAGE_OVERRIDES_KEY = 'qpd_catalog_overrides_v1';
const STORAGE_TIMINGS_KEY = 'qpd_lab_timings_v1';

export interface CatalogOverrides {
  updated: Record<string, LabTest>; // keyed by code
  added: LabTest[];
  deletedCodes: string[];
}

// Verified search aliases mapped strictly to terms/codes present in the PDF catalogue
const SEARCH_ALIASES: Record<string, string[]> = {
  cbc: ['complete blood count', 'ldhem0378', 'hemogram'],
  lft: ['liver function test', 'ldbio1294', 'ldbio0936', 'sgot', 'sgpt', 'bilirubin'],
  kft: ['kidney function test', 'renal function', 'ldbio1295', 'ldbio0904', 'creatinine', 'urea'],
  rft: ['kidney/renal function tests', 'rft mini', 'ldbio1295', 'ldbio1588'],
  sugar: ['blood glucose', 'fbs', 'ppbs', 'rbs', 'hba1c'],
  diabetes: ['hba1c', 'blood glucose', 'diabetic', 'glucose tolerance'],
  thyroid: ['tsh', 't3', 't4', 'ft3', 'ft4', 'thyroid profile', 'anti tpo'],
  tsh: ['thyroid stimulating hormone', 'ldimm1195', 'ldimm1193'],
  vitd: ['vitamin d', '25 - oh', 'ldimm1274'],
  'vitamin d': ['vitamin d, 25 - oh', 'ldimm1274'],
  'vitamin b12': ['vitamin b12 (cyanocobalamin)', 'ldimm1268'],
  b12: ['vitamin b12', 'cyanocobalamin', 'ldimm1268'],
  lipid: ['lipid profile', 'cholesterol', 'triglycerides', 'hdl', 'ldl'],
  hba1c: ['glycated haemoglobin', 'ldbio0634'],
  urine: ['complete urine examination', 'urine culture', 'microalbumin'],
  pcos: ['pcod/pcos', 'pcos', 'ldimu0178'],
  pcod: ['pcod/pcos', 'ldimu0178'],
  fever: ['fever', 'dengue', 'malaria', 'typhidot', 'widal'],
  dengue: ['dengue ns1', 'dengue antibody', 'dengue profile'],
  covid: ['sars cov-2', 'covid-19', 'ldmol1135'],
  esr: ['erythrocyte sedimentation rate', 'ldhem0504'],
  crp: ['c-reactive protein', 'ldbio0402', 'hscrp'],
  pt: ['prothombin time', 'pt/inr', 'ldcoa1107'],
  inr: ['prothombin time', 'pt/inr', 'ldcoa1107'],
  aptt: ['activated partial thromboplastin', 'ldcoa0031'],
  psa: ['prostate specific antigen', 'ldimm1097', 'ldimm1096'],
  amh: ['anti mullerian hormone', 'ldimm0169'],
};

export const DIAGNOSTIC_DISCIPLINES: {
  name: DiagnosticDiscipline;
  description: string;
  iconName: string;
}[] = [
  {
    name: 'Haematology',
    description: 'Blood counts, coagulation profiles, hemoglobin studies & peripheral smears',
    iconName: 'Droplet',
  },
  {
    name: 'Biochemistry',
    description: 'Liver, kidney, lipid, glucose, electrolytes, vitamins & metabolic panels',
    iconName: 'FlaskConical',
  },
  {
    name: 'Hormones & Endocrinology',
    description: 'Thyroid profiles, fertility hormones, cortisol, insulin & endocrine assays',
    iconName: 'Activity',
  },
  {
    name: 'Allergy Testing',
    description: 'Food, inhalant, dust, dander & comprehensive FEIA allergy panels',
    iconName: 'ShieldAlert',
  },
  {
    name: 'Immunology',
    description: 'Autoimmune markers, ANA, viral serology, infectious antibodies & markers',
    iconName: 'ShieldCheck',
  },
  {
    name: 'Microbiology',
    description: 'Automated aerobic/anaerobic cultures, AFB smears, MTB & susceptibility',
    iconName: 'Microscope',
  },
  {
    name: 'Histopathology',
    description: 'Biopsy tissue processing, surgical specimens & IHC marker panels',
    iconName: 'Layers',
  },
  {
    name: 'Cytology',
    description: 'PAP LBC screening, FNAC evaluation, fluid cytology & flowcytometry',
    iconName: 'ScanSearch',
  },
  {
    name: 'Molecular Diagnostics',
    description: 'Real-time PCR, FISH, karyotyping, NGS oncology & genetic panels',
    iconName: 'Dna',
  },
  {
    name: 'Clinical Packages',
    description: 'Preventive health screens, diabetic, cardiac, fever & wellness profiles',
    iconName: 'PackageCheck',
  },
  {
    name: 'Routine Pathology',
    description: 'Everyday urine, stool, occult blood & routine clinical microscopy',
    iconName: 'ClipboardCheck',
  },
  {
    name: 'Specialised Investigations',
    description: 'Targeted specialised diagnostic investigations & referral assays',
    iconName: 'Sparkles',
  },
];

export const PDF_CATEGORIES = [
  'Routine',
  'Basic Pathology',
  'Specialised',
  'Super Specialised',
  'Clinical Packages',
  'Lupikavach Packages',
  'Govt Test',
  'Client Specific',
] as const;

let cachedBaseCatalog: LabTest[] | null = null;

export async function loadBaseCatalog(): Promise<LabTest[]> {
  if (cachedBaseCatalog) return cachedBaseCatalog;
  const mod = await import('../data/catalog.json');
  cachedBaseCatalog = mod.default as LabTest[];
  return cachedBaseCatalog;
}

export function getStoredOverrides(): CatalogOverrides {
  try {
    const raw = localStorage.getItem(STORAGE_OVERRIDES_KEY);
    if (!raw) return { updated: {}, added: [], deletedCodes: [] };
    const parsed = JSON.parse(raw) as Partial<CatalogOverrides>;
    return {
      updated: parsed.updated || {},
      added: parsed.added || [],
      deletedCodes: parsed.deletedCodes || [],
    };
  } catch {
    return { updated: {}, added: [], deletedCodes: [] };
  }
}

export function saveStoredOverrides(overrides: CatalogOverrides): void {
  localStorage.setItem(STORAGE_OVERRIDES_KEY, JSON.stringify(overrides));
}

export function clearStoredOverrides(): void {
  localStorage.removeItem(STORAGE_OVERRIDES_KEY);
}

export function mergeWithOverrides(base: LabTest[], overrides: CatalogOverrides): LabTest[] {
  const deleted = new Set(overrides.deletedCodes);
  const merged = base
    .filter((item) => !deleted.has(item.code))
    .map((item) => overrides.updated[item.code] ?? item);

  const existingCodes = new Set(merged.map((m) => m.code));
  for (const added of overrides.added) {
    if (!deleted.has(added.code) && !existingCodes.has(added.code)) {
      merged.push(added);
    }
  }
  return merged;
}

export function getLabTimings(): string {
  try {
    return localStorage.getItem(STORAGE_TIMINGS_KEY) || DEFAULT_TIMINGS_PLACEHOLDER;
  } catch {
    return DEFAULT_TIMINGS_PLACEHOLDER;
  }
}

export function saveLabTimings(timings: string): void {
  localStorage.setItem(STORAGE_TIMINGS_KEY, timings.trim() || DEFAULT_TIMINGS_PLACEHOLDER);
}

export function searchTests(tests: LabTest[], query: string): LabTest[] {
  const q = query.trim().toLowerCase();
  if (!q) return tests;

  const aliasTerms = SEARCH_ALIASES[q] || [];
  const tokens = q.split(/\s+/).filter(Boolean);

  const scored: { test: LabTest; score: number }[] = [];

  for (const test of tests) {
    const codeLower = test.code.toLowerCase();
    const nameLower = test.name.toLowerCase();
    const catLower = test.category.toLowerCase();
    const discLower = test.discipline.toLowerCase();
    const inclText = test.packageInclusions.join(' ').toLowerCase();

    let score = 0;
    if (codeLower === q) score += 1000;
    else if (codeLower.startsWith(q)) score += 500;
    else if (codeLower.includes(q)) score += 250;

    if (nameLower === q) score += 900;
    else if (nameLower.startsWith(q)) score += 450;
    else if (nameLower.includes(q)) score += 220;

    // Token AND matching on name/code/inclusions/category
    if (score === 0 && tokens.length > 1) {
      const hay = `${codeLower} ${nameLower} ${catLower} ${discLower} ${inclText}`;
      if (tokens.every((t) => hay.includes(t))) {
        score += 160;
      }
    }

    // Alias matching
    if (score === 0 && aliasTerms.length > 0) {
      for (const alias of aliasTerms) {
        if (codeLower === alias || nameLower.includes(alias)) {
          score += 180;
          break;
        }
      }
    }

    // Inclusions or method/discipline partial match
    if (score === 0 && (inclText.includes(q) || catLower.includes(q) || discLower.includes(q))) {
      score += 80;
    }

    if (score > 0) {
      scored.push({ test, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.test.serialNumber - b.test.serialNumber);
  return scored.map((s) => s.test);
}

export function formatMrp(mrp: number | null): string {
  if (mrp === null || mrp === undefined) return 'Unavailable';
  if (mrp === 0) return 'Confirm with Lab';
  return `₹${mrp.toLocaleString('en-IN')}`;
}

export function formatTat(days: number | string | null): string {
  if (days === null || days === undefined || days === '') return 'Confirm with Lab';
  if (days === 0 || days === '0') return 'Same day / 0 days (NRL SRA)';
  if (days === 1 || days === '1') return '1 Day (NRL SRA)';
  return `${days} Days (NRL SRA)`;
}

export function getPrimarySampleSummary(test: LabTest): string {
  if (!test.samples || test.samples.length === 0) return 'Unavailable';
  const first = test.samples[0].sampleType;
  if (test.samples.length === 1) return first || 'Unavailable';
  return `${first} (+${test.samples.length - 1} more)`;
}

export function getContainerColorHex(colorName: string): string {
  const c = colorName.toLowerCase();
  if (c.includes('lavender') || c.includes('purple')) return '#8B5CF6';
  if (c.includes('yellow')) return '#EAB308';
  if (c.includes('sky blue') || c.includes('blue')) return '#38BDF8';
  if (c.includes('green')) return '#22C55E';
  if (c.includes('grey') || c.includes('gray')) return '#94A3B8';
  if (c.includes('red')) return '#EF4444';
  if (c.includes('white')) return '#E2E8F0';
  return '#CBD5E1';
}

export function makeSlug(code: string, name: string): string {
  return `${code}-${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/, '');
}

export function buildSingleTestWhatsAppMessage(test: LabTest): string {
  return [
    `Hello ${BRAND.name},`,
    `I would like to enquire about the following diagnostic investigation:`,
    `• Test/Package: ${test.name}`,
    `• Code: ${test.code}`,
    `• Catalogue MRP: ${formatMrp(test.mrp)}`,
    `Please share availability, final charges, and preparation instructions.`,
  ].join('\n');
}
