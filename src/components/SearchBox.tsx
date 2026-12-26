import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Search, ShoppingCart, Sparkles, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { formatMrp, searchTests } from '../services/catalogService';

// Verified shortcuts present in the PDF catalogue
const VERIFIED_SHORTCUTS = [
  { label: 'CBC', query: 'LDHEM0378', display: 'Complete Blood Count (CBC)' },
  { label: 'Thyroid Profile', query: 'Thyroid Profile Total', display: 'Thyroid Profile Total' },
  { label: 'Vitamin D', query: 'LDIMM1274', display: 'Vitamin D, 25 - OH' },
  { label: 'HbA1c', query: 'LDBIO0634', display: 'HbA1c (Glycated Haemoglobin)' },
  { label: 'Lipid Profile', query: 'LDBIO1796', display: 'LIPID PROFILE' },
  { label: 'Liver Function (LFT)', query: 'LDBIO1294', display: 'Liver Function Test' },
  { label: 'Kidney Function (KFT)', query: 'LDBIO1295', display: 'Kidney Function Test' },
];

export const SearchBox: React.FC = () => {
  const { tests, addToCart, isInCart } = useCatalog();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return searchTests(tests, query).slice(0, 8);
  }, [tests, query]);

  // Verify shortcuts actually exist in current enabled catalogue
  const availableShortcuts = useMemo(() => {
    if (tests.length === 0) return VERIFIED_SHORTCUTS;
    return VERIFIED_SHORTCUTS.filter((sc) =>
      tests.some(
        (t) =>
          t.code.toLowerCase() === sc.query.toLowerCase() ||
          t.name.toLowerCase().includes(sc.query.toLowerCase())
      )
    );
  }, [tests]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const submitSearch = (targetQuery?: string) => {
    const q = (targetQuery ?? query).trim();
    setOpen(false);
    if (q) {
      navigate(`/lab-tests?q=${encodeURIComponent(q)}`);
    } else {
      navigate('/lab-tests');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIdx((prev) => (prev + 1 < suggestions.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 >= 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (open && activeIdx >= 0 && suggestions[activeIdx]) {
        setOpen(false);
        navigate(`/lab-tests/${suggestions[activeIdx].slug}`);
      } else {
        submitSearch();
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIdx(-1);
    }
  };

  return (
    <div ref={wrapperRef} className="relative max-w-3xl mx-auto">
      <div className="relative flex items-center rounded-2xl border-2 border-slate-200 bg-white p-1.5 sm:p-2 shadow-elevated focus-within:border-teal-primary transition-colors">
        <Search className="h-5 w-5 text-teal-primary ml-3 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIdx(-1);
          }}
          onFocus={() => query.trim() && setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search CBC, Thyroid, Vitamin D, HbA1c or test code..."
          aria-label="Search diagnostic tests by name, alias, or test code"
          className="w-full bg-transparent px-3 py-2.5 text-sm sm:text-base text-ink placeholder:text-slate-400 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
              setActiveIdx(-1);
            }}
            aria-label="Clear search"
            className="p-2 text-slate-400 hover:text-navy transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="button"
          onClick={() => submitSearch()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-teal-primary px-4 sm:px-6 py-2.5 sm:py-3 text-sm font-semibold text-white hover:bg-teal-deep transition-colors shrink-0"
        >
          <span>Search</span>
          <ArrowRight className="h-4 w-4 hidden sm:inline" />
        </button>
      </div>

      {/* Live Suggestions Dropdown */}
      {open && query.trim().length > 0 && (
        <div className="absolute left-0 right-0 mt-2 z-30 rounded-2xl border border-slate-200 bg-white shadow-elevated overflow-hidden">
          {suggestions.length > 0 ? (
            <>
              <ul role="listbox" className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {suggestions.map((item, idx) => {
                  const added = isInCart(item.code);
                  return (
                    <li
                      key={item.code}
                      className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
                        idx === activeIdx ? 'bg-mint/60' : 'hover:bg-surface'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          navigate(`/lab-tests/${item.slug}`);
                        }}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="text-sm font-semibold text-navy truncate">{item.name}</p>
                        <p className="text-xs text-ink-muted flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-teal-primary">{item.code}</span>
                          <span>&bull;</span>
                          <span>{item.category}</span>
                        </p>
                      </button>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-heading text-sm font-bold text-navy">
                          {formatMrp(item.mrp)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(item);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                            added
                              ? 'border border-accent-green bg-mint text-navy'
                              : 'bg-teal-primary text-white hover:bg-teal-deep'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-accent-green" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-3.5 w-3.5" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => submitSearch()}
                className="w-full px-4 py-2.5 bg-surface text-xs font-semibold text-teal-primary hover:bg-mint/50 border-t border-slate-100 flex items-center justify-center gap-1.5"
              >
                View all matching results in catalogue
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <div className="px-4 py-6 text-center">
              <p className="text-sm font-medium text-navy">
                No direct matches found for &ldquo;{query}&rdquo;.
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Try searching by partial test name or exact code, or browse the complete catalogue.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Verified Popular Shortcuts */}
      {availableShortcuts.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted mr-1">
            <Sparkles className="h-3.5 w-3.5 text-teal-primary" />
            Popular:
          </span>
          {availableShortcuts.map((sc) => (
            <button
              key={sc.label}
              type="button"
              onClick={() => {
                const match = tests.find(
                  (t) =>
                    t.code.toLowerCase() === sc.query.toLowerCase() ||
                    t.name.toLowerCase().includes(sc.query.toLowerCase())
                );
                if (match) {
                  navigate(`/lab-tests/${match.slug}`);
                } else {
                  submitSearch(sc.label);
                }
              }}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-navy hover:border-teal-primary hover:bg-mint/40 transition-colors"
            >
              {sc.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
