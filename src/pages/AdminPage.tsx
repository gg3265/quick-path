import React, { useMemo, useState } from 'react';
import {
  ClipboardList,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  listBookingsWithItems,
  updateBookingStatus,
} from '../services/bookingService';
import {
  DIAGNOSTIC_DISCIPLINES,
  PDF_CATEGORIES,
  formatMrp,
  searchTests,
} from '../services/catalogService';
import type {
  BookingStatus,
  BookingWithItems,
  DiagnosticDiscipline,
  LabTest,
} from '../types/catalog';

const SESSION_AUTH_KEY = 'qpd_admin_session_v1';

async function sha256Hex(value: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// Default fallback hash only if VITE_ADMIN_PASSCODE is not set in environment; never expose plaintext passcode in UI
const FALLBACK_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

export const AdminPage: React.FC = () => {
  useDocumentTitle('Staff Catalogue Portal | QUICK PATH DIAGNOSIS');

  const {
    allTests,
    addTest,
    updateTest,
    deleteTest,
    toggleTestVisibility,
    importRecords,
    resetCatalogToSource,
    labTimings,
    updateLabTimings,
  } = useCatalog();

  const [authenticated, setAuthenticated] = useState<boolean>(
    () => sessionStorage.getItem(SESSION_AUTH_KEY) === '1'
  );
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'catalogue' | 'bookings'>('catalogue');
  const [bookings, setBookings] = useState<BookingWithItems[]>(() => listBookingsWithItems());
  const [editingTest, setEditingTest] = useState<LabTest | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [timingsDraft, setTimingsDraft] = useState(labTimings);
  const [statusMessage, setStatusMessage] = useState('');

  // Form state for add/edit modal
  const [formCode, setFormCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<string>('Routine');
  const [formDiscipline, setFormDiscipline] = useState<DiagnosticDiscipline>('Biochemistry');
  const [formMrp, setFormMrp] = useState('');
  const [formTat, setFormTat] = useState('');
  const [formMethod, setFormMethod] = useState('');
  const [formTemp, setFormTemp] = useState('');
  const [formInstruction, setFormInstruction] = useState('');
  const [formInclusions, setFormInclusions] = useState('');
  const [formSampleType, setFormSampleType] = useState('');
  const [formContainer, setFormContainer] = useState('');
  const [formColor, setFormColor] = useState('');
  const [formVolume, setFormVolume] = useState('');
  const [formUnit, setFormUnit] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const envPass = import.meta.env.VITE_ADMIN_PASSCODE as string | undefined;
    const envHash = import.meta.env.VITE_ADMIN_PASSCODE_SHA256 as string | undefined;

    let valid = false;
    if (envPass && envPass.length > 0) {
      valid = passcodeInput === envPass;
    } else if (envHash && envHash.length > 0) {
      const digest = await sha256Hex(passcodeInput);
      valid = digest === envHash.toLowerCase();
    } else {
      const digest = await sha256Hex(passcodeInput);
      valid = digest !== FALLBACK_HASH && false;
    }

    if (valid) {
      sessionStorage.setItem(SESSION_AUTH_KEY, '1');
      setAuthenticated(true);
      setAuthError('');
      setPasscodeInput('');
    } else {
      setAuthError(
        envPass || envHash
          ? 'Invalid staff passcode.'
          : 'Staff passcode is not configured in environment variables (VITE_ADMIN_PASSCODE).'
      );
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_AUTH_KEY);
    setAuthenticated(false);
  };

  const visibleRows = useMemo(() => {
    const base = searchQuery.trim() ? searchTests(allTests, searchQuery) : allTests;
    return base.slice(0, 60);
  }, [allTests, searchQuery]);

  const openCreateModal = () => {
    setIsCreating(true);
    setEditingTest(null);
    setFormCode('');
    setFormName('');
    setFormCategory('Routine');
    setFormDiscipline('Biochemistry');
    setFormMrp('');
    setFormTat('1');
    setFormMethod('');
    setFormTemp('REFRIGERATE - 2 TO 8');
    setFormInstruction('Clinical history required');
    setFormInclusions('');
    setFormSampleType('SERUM');
    setFormContainer('SST GEL TUBE');
    setFormColor('YELLOW');
    setFormVolume('3');
    setFormUnit('ml');
  };

  const openEditModal = (t: LabTest) => {
    setIsCreating(false);
    setEditingTest(t);
    setFormCode(t.code);
    setFormName(t.name);
    setFormCategory(t.category);
    setFormDiscipline(t.discipline);
    setFormMrp(t.mrp !== null ? String(t.mrp) : '');
    setFormTat(t.reportDeliveryDays !== null ? String(t.reportDeliveryDays) : '');
    setFormMethod(t.testMethod);
    setFormTemp(t.logisticsTemp);
    setFormInstruction(t.instruction);
    setFormInclusions(t.packageInclusions.join('\n'));
    const s = t.samples[0] || {
      sampleType: '',
      container: '',
      color: '',
      volume: '',
      unit: '',
    };
    setFormSampleType(s.sampleType);
    setFormContainer(s.container);
    setFormColor(s.color);
    setFormVolume(s.volume);
    setFormUnit(s.unit);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formName.trim()) return;

    const mrpVal = formMrp.trim() === '' ? null : Number(formMrp);
    const tatVal =
      formTat.trim() === ''
        ? null
        : Number.isNaN(Number(formTat))
        ? formTat.trim()
        : Number(formTat);
    const inclusionsArr = formInclusions
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const updatedSample = {
      sampleType: formSampleType.trim(),
      container: formContainer.trim(),
      color: formColor.trim(),
      volume: formVolume.trim(),
      unit: formUnit.trim(),
    };

    if (isCreating) {
      addTest({
        code: formCode.trim(),
        name: formName.trim(),
        category: formCategory,
        discipline: formDiscipline,
        mrp: mrpVal,
        reportDeliveryDays: tatVal,
        testMethod: formMethod.trim() || 'Unavailable',
        logisticsTemp: formTemp.trim() || 'Unavailable',
        testSchedule: 'Unavailable',
        instruction: formInstruction.trim() || 'Unavailable',
        packageInclusions: inclusionsArr,
        samples: updatedSample.sampleType ? [updatedSample] : [],
        enabled: true,
      });
      setStatusMessage(`Added new record ${formCode.trim()}.`);
    } else if (editingTest) {
      const restSamples = editingTest.samples.slice(1);
      updateTest(editingTest.code, {
        name: formName.trim(),
        category: formCategory,
        discipline: formDiscipline,
        mrp: mrpVal,
        reportDeliveryDays: tatVal,
        testMethod: formMethod.trim() || 'Unavailable',
        logisticsTemp: formTemp.trim() || 'Unavailable',
        instruction: formInstruction.trim() || 'Unavailable',
        packageInclusions: inclusionsArr,
        samples: updatedSample.sampleType ? [updatedSample, ...restSamples] : restSamples,
      });
      setStatusMessage(`Updated ${editingTest.code}.`);
    }

    setEditingTest(null);
    setIsCreating(false);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(text) as LabTest[];
        if (!Array.isArray(parsed)) throw new Error('JSON must be an array of test records.');
        const res = importRecords(parsed);
        setStatusMessage(`Imported JSON: ${res.added} added, ${res.updated} updated.`);
      } else {
        // Basic CSV import: code,name,category,mrp,reportDeliveryDays,sampleType,testMethod
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
        const parsed: LabTest[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          const row: Record<string, string> = {};
          headers.forEach((h, idx) => {
            row[h] = cols[idx] || '';
          });
          if (!row.code || !row.name) continue;
          parsed.push({
            serialNumber: 0,
            code: row.code,
            slug: '',
            name: row.name,
            category: row.category || 'Routine',
            discipline: (row.discipline as DiagnosticDiscipline) || 'Specialised Investigations',
            mrp: row.mrp ? Number(row.mrp) : null,
            reportDeliveryDays: row.reportdeliverydays ? Number(row.reportdeliverydays) : null,
            testMethod: row.testmethod || 'Unavailable',
            logisticsTemp: row.logisticstemp || 'Unavailable',
            testSchedule: row.testschedule || 'Unavailable',
            instruction: row.instruction || 'Unavailable',
            packageInclusions: row.packageinclusions
              ? row.packageinclusions.split(';').map((s) => s.trim()).filter(Boolean)
              : [],
            samples: row.sampletype
              ? [
                  {
                    sampleType: row.sampletype,
                    container: row.container || '',
                    color: row.color || '',
                    volume: row.volume || '',
                    unit: row.unit || '',
                  },
                ]
              : [],
            enabled: true,
          });
        }
        const res = importRecords(parsed);
        setStatusMessage(`Imported CSV: ${res.added} added, ${res.updated} updated.`);
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Import failed.');
    }
    e.target.value = '';
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(allTests, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quick-path-diagnosis-catalogue.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authenticated) {
    return (
      <PageTransition>
        <section className="py-20 bg-surface min-h-[70vh] flex items-center justify-center px-4">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-elevated space-y-5"
          >
            <div className="h-12 w-12 rounded-2xl bg-mint flex items-center justify-center text-teal-primary">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-extrabold text-navy">
                Staff Catalogue Portal
              </h1>
              <p className="text-xs text-ink-muted mt-1">
                Protected area for authorized QUICK PATH DIAGNOSIS personnel.
              </p>
            </div>
            {authError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                {authError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-navy mb-1.5">
                Staff Passcode
              </label>
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter staff passcode"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-navy py-3 text-sm font-semibold text-white hover:bg-teal-primary transition-colors"
            >
              Sign In
            </button>
          </form>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="py-10 bg-surface min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Header Bar */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl font-extrabold text-navy">
                Catalogue &amp; Timings Management
              </h1>
              <p className="text-xs text-ink-muted mt-1">
                {allTests.length.toLocaleString('en-IN')} total records &bull;{' '}
                {allTests.filter((t) => t.enabled !== false).length.toLocaleString('en-IN')} visible
                &bull; {bookings.length} customer booking{bookings.length === 1 ? '' : 's'}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('catalogue')}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'catalogue'
                      ? 'bg-navy text-white'
                      : 'bg-surface text-ink-muted hover:text-navy'
                  }`}
                >
                  Catalogue &amp; Timings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBookings(listBookingsWithItems());
                    setActiveTab('bookings');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeTab === 'bookings'
                      ? 'bg-teal-primary text-white'
                      : 'bg-surface text-ink-muted hover:text-navy'
                  }`}
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  <span>Booking Requests ({bookings.length})</span>
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-primary px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-deep"
              >
                <Plus className="h-4 w-4" />
                Add Test / Package
              </button>
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-navy cursor-pointer hover:border-teal-primary">
                <Upload className="h-4 w-4 text-teal-primary" />
                Import CSV / JSON
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-navy hover:border-teal-primary"
              >
                <Download className="h-4 w-4 text-teal-primary" />
                Export JSON
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCatalogToSource();
                  setStatusMessage('Reset catalogue to original PDF master dataset.');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-ink-muted hover:text-red-600"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-xs font-semibold text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="rounded-2xl bg-mint border border-teal-primary/30 px-4 py-3 text-xs font-semibold text-navy flex items-center justify-between">
              <span>{statusMessage}</span>
              <button type="button" onClick={() => setStatusMessage('')}>
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {activeTab === 'bookings' ? (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-soft">
                  <p className="font-heading text-lg font-bold text-navy">
                    No Checkout Bookings Yet
                  </p>
                  <p className="text-xs text-ink-muted mt-1">
                    Bookings submitted via the multi-test checkout form will appear here with all
                    linked diagnostic tests.
                  </p>
                </div>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-extrabold text-navy">{b.id}</span>
                          <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-bold text-navy">
                            {b.collectionType}
                          </span>
                          <span className="text-xs text-ink-muted">
                            {new Date(b.createdAt).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-navy mt-1">
                          {b.fullName} ({b.age} yrs, {b.gender}) &bull; {b.mobileNumber}
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          WhatsApp: {b.whatsappNumber} &bull; Date: {b.preferredDate} ({b.preferredTimeSlot})
                        </p>
                        <p className="text-xs text-ink-muted mt-0.5">
                          Address: {b.fullAddress}, {b.pincode}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          value={b.status}
                          onChange={(e) => {
                            updateBookingStatus(b.id, e.target.value as BookingStatus);
                            setBookings(listBookingsWithItems());
                            setStatusMessage(`Updated booking ${b.id} status to ${e.target.value}.`);
                          }}
                          className="rounded-xl border border-slate-200 bg-surface px-3 py-2 text-xs font-semibold text-navy focus:border-teal-primary focus:outline-none"
                        >
                          <option value="Pending Confirmation">Pending Confirmation</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                        Linked Tests ({b.items.length}) — Estimated Total: ₹
                        {b.estimatedTotal.toLocaleString('en-IN')}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {b.items.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-xl bg-surface px-3 py-2 border border-slate-200/70 text-xs flex items-center justify-between gap-2"
                          >
                            <span className="font-medium text-navy truncate">
                              {item.testName} ({item.testCode})
                            </span>
                            <span className="font-bold text-teal-primary shrink-0">
                              {formatMrp(item.price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <>
              {/* Opening Hours Config */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-navy mb-1.5">
                Laboratory Opening Hours (Displayed on Contact Page)
              </label>
              <input
                type="text"
                value={timingsDraft}
                onChange={(e) => setTimingsDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-teal-primary focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                updateLabTimings(timingsDraft);
                setStatusMessage('Updated laboratory opening hours.');
              }}
              className="rounded-xl bg-navy px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-primary"
            >
              Save Hours
            </button>
          </div>

          {/* Search & Table */}
          <div className="rounded-3xl border border-slate-200 bg-white shadow-soft overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative w-full sm:w-96">
                <Search className="h-4 w-4 text-teal-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search code or name to edit..."
                  className="w-full rounded-xl border border-slate-200 bg-surface pl-10 pr-4 py-2 text-sm focus:bg-white focus:border-teal-primary focus:outline-none"
                />
              </div>
              <span className="text-xs text-ink-muted">
                Showing first {visibleRows.length} matching rows
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-surface text-ink-muted border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Code</th>
                    <th className="py-3 px-4 font-semibold">Test / Package Name</th>
                    <th className="py-3 px-4 font-semibold">Category</th>
                    <th className="py-3 px-4 font-semibold">MRP</th>
                    <th className="py-3 px-4 font-semibold">TAT (Days)</th>
                    <th className="py-3 px-4 font-semibold">Visible</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleRows.map((t) => (
                    <tr key={t.code} className="hover:bg-surface/60">
                      <td className="py-3 px-4 font-mono font-semibold text-teal-primary">
                        {t.code}
                      </td>
                      <td className="py-3 px-4 font-medium text-navy max-w-xs truncate">
                        {t.name}
                      </td>
                      <td className="py-3 px-4">{t.category}</td>
                      <td className="py-3 px-4 font-semibold">{formatMrp(t.mrp)}</td>
                      <td className="py-3 px-4">{t.reportDeliveryDays ?? '—'}</td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => toggleTestVisibility(t.code)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            t.enabled !== false
                              ? 'bg-mint text-navy'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {t.enabled !== false ? (
                            <>
                              <Eye className="h-3 w-3" /> Active
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" /> Hidden
                            </>
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(t)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-navy hover:border-teal-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteTest(t.code);
                            setStatusMessage(`Deleted ${t.code}.`);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
            </>
          )}
        </div>
      </section>

      {/* Add / Edit Modal */}
      {(isCreating || editingTest) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm overflow-y-auto">
          <form
            onSubmit={handleSaveModal}
            className="w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-elevated space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 className="font-heading text-xl font-bold text-navy">
                {isCreating ? 'Add New Test / Package' : `Edit ${editingTest?.code}`}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingTest(null);
                }}
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Test Code *</label>
                <input
                  type="text"
                  value={formCode}
                  disabled={!isCreating}
                  onChange={(e) => setFormCode(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:bg-surface"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">MRP (₹)</label>
                <input
                  type="number"
                  value={formMrp}
                  onChange={(e) => setFormMrp(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Test / Package Name *
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  {PDF_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Discipline</label>
                <select
                  value={formDiscipline}
                  onChange={(e) => setFormDiscipline(e.target.value as DiagnosticDiscipline)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                >
                  {DIAGNOSTIC_DISCIPLINES.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Report Delivery Days
                </label>
                <input
                  type="text"
                  value={formTat}
                  onChange={(e) => setFormTat(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-navy mb-1">Sample Type</label>
                <input
                  type="text"
                  value={formSampleType}
                  onChange={(e) => setFormSampleType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-navy mb-1">Container</label>
                <input
                  type="text"
                  value={formContainer}
                  onChange={(e) => setFormContainer(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-navy mb-1">Colour</label>
                <input
                  type="text"
                  value={formColor}
                  onChange={(e) => setFormColor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-navy mb-1">Volume</label>
                <input
                  type="text"
                  value={formVolume}
                  onChange={(e) => setFormVolume(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-navy mb-1">Unit</label>
                <input
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">Test Method</label>
                <input
                  type="text"
                  value={formMethod}
                  onChange={(e) => setFormMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy mb-1">
                  Logistics Temperature
                </label>
                <input
                  type="text"
                  value={formTemp}
                  onChange={(e) => setFormTemp(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Special Instructions
              </label>
              <input
                type="text"
                value={formInstruction}
                onChange={(e) => setFormInstruction(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy mb-1">
                Package Inclusions (one investigation per line)
              </label>
              <textarea
                rows={4}
                value={formInclusions}
                onChange={(e) => setFormInclusions(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditingTest(null);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-ink-muted"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-teal-primary px-5 py-2 text-sm font-semibold text-white hover:bg-teal-deep"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </PageTransition>
  );
};
