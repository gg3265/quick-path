import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { TestCard } from '../components/TestCard';
import { BRAND } from '../config/brand';
import { useCatalog } from '../context/CatalogContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  DIAGNOSTIC_DISCIPLINES,
  PDF_CATEGORIES,
  searchTests,
} from '../services/catalogService';

type SortOption = 'default' | 'price-asc' | 'price-desc' | 'name-asc' | 'tat-asc';
const PAGE_SIZE = 24;

const PRICE_PRESETS = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-500', label: 'Under ₹500', min: 0, max: 500 },
  { id: '500-1500', label: '₹500 – ₹1,500', min: 500, max: 1500 },
  { id: '1500-5000', label: '₹1,500 – ₹5,000', min: 1500, max: 5000 },
  { id: 'above-5000', label: '₹5,000 & Above', min: 5000, max: Infinity },
] as const;

export const LabTestsPage: React.FC = () => {
  useDocumentTitle(
    'Explore Lab Tests | QUICK PATH DIAGNOSIS Vasai-Virar',
    'Search and filter the complete diagnostic test catalogue at QUICK PATH DIAGNOSIS in Vasai-Virar. View test codes, sample requirements, indicative TAT, and catalogue MRP.'
  );

  const { tests, loading } = useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => searchParams.get('category') || 'All'
  );
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>(
    () => searchParams.get('discipline') || 'All'
  );
  const [pricePreset, setPricePreset] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params if navigated from homepage/footer links
  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const catParam = searchParams.get('category') || 'All';
    const discParam = searchParams.get('discipline') || 'All';
    setQuery(qParam);
    setSelectedCategory(catParam);
    setSelectedDiscipline(discParam);
    setPage(1);
  }, [searchParams]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tests) {
      map.set(t.category, (map.get(t.category) || 0) + 1);
    }
    return map;
  }, [tests]);

  const disciplineCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tests) {
      map.set(t.discipline, (map.get(t.discipline) || 0) + 1);
    }
    return map;
  }, [tests]);

  const filteredTests = useMemo(() => {
    let result = query.trim() ? searchTests(tests, query) : [...tests];

    if (selectedCategory !== 'All') {
      result = result.filter((t) => t.category === selectedCategory);
    }
    if (selectedDiscipline !== 'All') {
      result = result.filter((t) => t.discipline === selectedDiscipline);
    }

    const preset = PRICE_PRESETS.find((p) => p.id === pricePreset);
    if (preset && preset.id !== 'all') {
      result = result.filter((t) => {
        if (t.mrp === null || t.mrp === 0) return false;
        return t.mrp >= preset.min && t.mrp <= preset.max;
      });
    }

    if (sortBy === 'price-asc') {
      result.sort((a, b) => (a.mrp ?? Number.MAX_SAFE_INTEGER) - (b.mrp ?? Number.MAX_SAFE_INTEGER));
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => (b.mrp ?? -1) - (a.mrp ?? -1));
    } else if (sortBy === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'tat-asc') {
      result.sort((a, b) => {
        const ta = typeof a.reportDeliveryDays === 'number' ? a.reportDeliveryDays : 999;
        const tb = typeof b.reportDeliveryDays === 'number' ? b.reportDeliveryDays : 999;
        return ta - tb;
      });
    } else if (!query.trim()) {
      result.sort((a, b) => a.serialNumber - b.serialNumber);
    }

    return result;
  }, [tests, query, selectedCategory, selectedDiscipline, pricePreset, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTests.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedTests = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTests.slice(start, start + PAGE_SIZE);
  }, [filteredTests, safePage]);

  const resetAllFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedDiscipline('All');
    setPricePreset('all');
    setSortBy('default');
    setPage(1);
    setSearchParams({});
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedDiscipline !== 'All' ||
    pricePreset !== 'all';

  const handlePageChange = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const SidebarContent = () => (
    <div className="space-y-6">
      {/* Catalogue Category Filter */}
      <div>
        <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-navy mb-3">
          Catalogue Category
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setPage(1);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              selectedCategory === 'All'
                ? 'bg-teal-primary text-white font-semibold'
                : 'text-ink-muted hover:bg-surface hover:text-navy'
            }`}
          >
            <span>All Categories</span>
            <span className="opacity-80">{tests.length}</span>
          </button>
          {PDF_CATEGORIES.map((cat) => {
            const count = categoryCounts.get(cat) || 0;
            if (count === 0 && !loading) return null;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                  setMobileFiltersOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-teal-primary text-white font-semibold'
                    : 'text-ink-muted hover:bg-surface hover:text-navy'
                }`}
              >
                <span>{cat}</span>
                <span className="opacity-80">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="pt-5 border-t border-slate-200/80">
        <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-navy mb-3">
          Price Range (Catalogue MRP)
        </h3>
        <div className="space-y-1.5">
          {PRICE_PRESETS.map((preset) => (
            <label
              key={preset.id}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors ${
                pricePreset === preset.id
                  ? 'bg-mint/70 text-navy font-semibold'
                  : 'text-ink-muted hover:bg-surface'
              }`}
            >
              <input
                type="radio"
                name="pricePreset"
                checked={pricePreset === preset.id}
                onChange={() => {
                  setPricePreset(preset.id);
                  setPage(1);
                }}
                className="accent-teal-primary"
              />
              <span>{preset.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Diagnostic Discipline Filter */}
      <div className="pt-5 border-t border-slate-200/80">
        <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-navy mb-3">
          Diagnostic Disciplines
        </h3>
        <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              setSelectedDiscipline('All');
              setPage(1);
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
              selectedDiscipline === 'All'
                ? 'bg-navy text-white font-semibold'
                : 'text-ink-muted hover:bg-surface hover:text-navy'
            }`}
          >
            <span>All Disciplines</span>
            <span className="opacity-80">{tests.length}</span>
          </button>
          {DIAGNOSTIC_DISCIPLINES.map((disc) => {
            const count = disciplineCounts.get(disc.name) || 0;
            return (
              <button
                key={disc.name}
                type="button"
                onClick={() => {
                  setSelectedDiscipline(disc.name);
                  setPage(1);
                  setMobileFiltersOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors ${
                  selectedDiscipline === disc.name
                    ? 'bg-navy text-white font-semibold'
                    : 'text-ink-muted hover:bg-surface hover:text-navy'
                }`}
              >
                <span className="truncate pr-2">{disc.name}</span>
                <span className="opacity-80 shrink-0">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <PageTransition>
      {/* Page Header */}
      <section className="bg-white border-b border-slate-200/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-teal-primary">
                Complete Diagnostic Master Catalogue
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-navy mt-1.5">
                Explore Our Diagnostic Tests
              </h1>
              <p className="text-sm text-ink-muted mt-2 max-w-2xl">
                Showing{' '}
                <strong className="text-navy">
                  {loading ? '...' : filteredTests.length.toLocaleString('en-IN')}
                </strong>{' '}
                of{' '}
                <strong className="text-navy">
                  {loading ? '...' : tests.length.toLocaleString('en-IN')}
                </strong>{' '}
                diagnostic tests and clinical packages from our laboratory master catalogue.
              </p>
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-80">
                <Search className="h-4 w-4 text-teal-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search test name or exact code..."
                  aria-label="Filter tests by name or code"
                  className="w-full rounded-xl border border-slate-200 bg-surface pl-10 pr-9 py-2.5 text-sm text-ink focus:bg-white focus:border-teal-primary focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setPage(1);
                    }}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-navy"
                >
                  <Filter className="h-4 w-4 text-teal-primary" />
                  Filters
                </button>
                <div className="relative flex-1 sm:flex-initial">
                  <SlidersHorizontal className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as SortOption);
                      setPage(1);
                    }}
                    aria-label="Sort diagnostic tests"
                    className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm font-medium text-navy focus:border-teal-primary focus:outline-none"
                  >
                    <option value="default">Sort: Catalogue Order</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="name-asc">Alphabetical: A to Z</option>
                    <option value="tat-asc">Report Days: Fastest</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Catalogue Clarification Banner */}
          <div className="mt-6 flex items-start gap-3 rounded-2xl bg-mint/50 border border-teal-primary/20 px-4 py-3 text-xs text-navy">
            <Info className="h-4 w-4 text-teal-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {BRAND.catalogueNotices.tat} {BRAND.catalogueNotices.pricing}
            </p>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {query.trim() && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-navy text-white px-3 py-1 text-xs font-medium">
                  Query: &ldquo;{query}&rdquo;
                  <button type="button" onClick={() => setQuery('')}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              )}
              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-primary text-white px-3 py-1 text-xs font-medium">
                  Category: {selectedCategory}
                  <button type="button" onClick={() => setSelectedCategory('All')}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              )}
              {selectedDiscipline !== 'All' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint text-navy border border-teal-primary/30 px-3 py-1 text-xs font-semibold">
                  Discipline: {selectedDiscipline}
                  <button type="button" onClick={() => setSelectedDiscipline('All')}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              )}
              {pricePreset !== 'all' && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-surface text-navy border border-slate-300 px-3 py-1 text-xs font-medium">
                  Price: {PRICE_PRESETS.find((p) => p.id === pricePreset)?.label}
                  <button type="button" onClick={() => setPricePreset('all')}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-primary hover:underline ml-1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset all
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-10 bg-surface min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block lg:col-span-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-soft sticky top-28">
              <SidebarContent />
            </aside>

            {/* Test Cards Grid */}
            <div className="lg:col-span-9">
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-64 rounded-2xl border border-slate-200 bg-white animate-pulse"
                    />
                  ))}
                </div>
              ) : paginatedTests.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-soft">
                  <Search className="h-10 w-10 text-teal-primary/60 mx-auto mb-3" />
                  <h2 className="font-heading text-xl font-bold text-navy">
                    No matching tests found
                  </h2>
                  <p className="text-sm text-ink-muted mt-1.5 max-w-md mx-auto">
                    We could not find tests matching your current search or filters. Try clearing
                    filters or contact our laboratory team on WhatsApp for assistance.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-deep"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Show All Tests
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {paginatedTests.map((test) => (
                      <TestCard key={test.code} test={test} />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-soft">
                      <p className="text-xs text-ink-muted">
                        Page <strong className="text-navy">{safePage}</strong> of{' '}
                        <strong className="text-navy">{totalPages}</strong> (
                        {filteredTests.length.toLocaleString('en-IN')} tests)
                      </p>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => handlePageChange(safePage - 1)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy disabled:opacity-40 hover:border-teal-primary"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Prev
                        </button>
                        {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                          .filter(
                            (p) =>
                              p === 1 ||
                              p === totalPages ||
                              Math.abs(p - safePage) <= 1
                          )
                          .map((p, idx, arr) => {
                            const prevP = arr[idx - 1];
                            return (
                              <React.Fragment key={p}>
                                {prevP && p - prevP > 1 && (
                                  <span className="px-1.5 text-xs text-slate-400">...</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handlePageChange(p)}
                                  className={`h-9 min-w-[36px] px-2.5 rounded-xl text-xs font-semibold transition-colors ${
                                    p === safePage
                                      ? 'bg-teal-primary text-white'
                                      : 'border border-slate-200 text-navy hover:bg-surface'
                                  }`}
                                >
                                  {p}
                                </button>
                              </React.Fragment>
                            );
                          })}
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => handlePageChange(safePage + 1)}
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy disabled:opacity-40 hover:border-teal-primary"
                        >
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy/50 backdrop-blur-sm"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto shadow-elevated z-10">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200">
              <h2 className="font-heading text-base font-bold text-navy">Filter Tests</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1.5 rounded-lg bg-surface text-navy"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}
    </PageTransition>
  );
};
