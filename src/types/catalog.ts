export interface SampleRequirement {
  sampleType: string;
  container: string;
  color: string;
  volume: string;
  unit: string;
}

export type PdfCategory =
  | 'Routine'
  | 'Basic Pathology'
  | 'Specialised'
  | 'Super Specialised'
  | 'Clinical Packages'
  | 'Lupikavach Packages'
  | 'Govt Test'
  | 'Client Specific'
  | 'Unavailable';

export type DiagnosticDiscipline =
  | 'Haematology'
  | 'Biochemistry'
  | 'Hormones & Endocrinology'
  | 'Allergy Testing'
  | 'Immunology'
  | 'Microbiology'
  | 'Histopathology'
  | 'Cytology'
  | 'Molecular Diagnostics'
  | 'Specialised Investigations'
  | 'Clinical Packages'
  | 'Routine Pathology';

export interface LabTest {
  serialNumber: number;
  code: string;
  slug: string;
  name: string;
  packageInclusions: string[];
  samples: SampleRequirement[];
  logisticsTemp: string;
  testSchedule: string;
  reportDeliveryDays: number | string | null;
  testMethod: string;
  instruction: string;
  mrp: number | null;
  category: string;
  discipline: DiagnosticDiscipline;
  enabled: boolean;
}

export type CollectionMethod = 'Visit Laboratory' | 'Enquire About Home Collection';

export interface BookingDraft {
  patientName: string;
  mobile: string;
  selectedTests: LabTest[];
  collectionMethod: CollectionMethod;
  preferredDate: string;
  area: string;
  notes: string;
  prescriptionFileName?: string;
}
