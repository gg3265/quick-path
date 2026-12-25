import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearStoredOverrides,
  getLabTimings,
  getStoredOverrides,
  loadBaseCatalog,
  makeSlug,
  mergeWithOverrides,
  saveLabTimings,
  saveStoredOverrides,
  type CatalogOverrides,
} from '../services/catalogService';
import type { LabTest } from '../types/catalog';

interface CatalogContextValue {
  tests: LabTest[]; // enabled tests only (public view)
  allTests: LabTest[]; // all tests including disabled (admin view)
  loading: boolean;
  error: string | null;
  selectedForBooking: LabTest[];
  bookingModalOpen: boolean;
  openBookingModal: (initialTests?: LabTest[]) => void;
  closeBookingModal: () => void;
  addToBookingCart: (test: LabTest) => void;
  removeFromBookingCart: (code: string) => void;
  clearBookingCart: () => void;
  isInBookingCart: (code: string) => boolean;
  getTestBySlugOrCode: (slugOrCode: string) => LabTest | undefined;
  // Admin management methods
  addTest: (test: Omit<LabTest, 'serialNumber' | 'slug'>) => void;
  updateTest: (code: string, updates: Partial<LabTest>) => void;
  deleteTest: (code: string) => void;
  toggleTestVisibility: (code: string) => void;
  importRecords: (incoming: LabTest[]) => { added: number; updated: number };
  resetCatalogToSource: () => void;
  labTimings: string;
  updateLabTimings: (timings: string) => void;
}

const CatalogContext = createContext<CatalogContextValue | undefined>(undefined);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [baseCatalog, setBaseCatalog] = useState<LabTest[]>([]);
  const [overrides, setOverrides] = useState<CatalogOverrides>(() => getStoredOverrides());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedForBooking, setSelectedForBooking] = useState<LabTest[]>([]);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [labTimings, setLabTimingsState] = useState<string>(() => getLabTimings());

  useEffect(() => {
    let active = true;
    loadBaseCatalog()
      .then((data) => {
        if (!active) return;
        setBaseCatalog(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load diagnostic catalogue.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const allTests = useMemo(
    () => mergeWithOverrides(baseCatalog, overrides),
    [baseCatalog, overrides]
  );

  const tests = useMemo(() => allTests.filter((t) => t.enabled !== false), [allTests]);

  const updateOverrides = useCallback((updater: (prev: CatalogOverrides) => CatalogOverrides) => {
    setOverrides((prev) => {
      const next = updater(prev);
      saveStoredOverrides(next);
      return next;
    });
  }, []);

  const openBookingModal = useCallback((initialTests?: LabTest[]) => {
    if (initialTests && initialTests.length > 0) {
      setSelectedForBooking((prev) => {
        const map = new Map(prev.map((t) => [t.code, t]));
        for (const item of initialTests) {
          map.set(item.code, item);
        }
        return Array.from(map.values());
      });
    }
    setBookingModalOpen(true);
  }, []);

  const closeBookingModal = useCallback(() => {
    setBookingModalOpen(false);
  }, []);

  const addToBookingCart = useCallback((test: LabTest) => {
    setSelectedForBooking((prev) => {
      if (prev.some((t) => t.code === test.code)) return prev;
      return [...prev, test];
    });
  }, []);

  const removeFromBookingCart = useCallback((code: string) => {
    setSelectedForBooking((prev) => prev.filter((t) => t.code !== code));
  }, []);

  const clearBookingCart = useCallback(() => {
    setSelectedForBooking([]);
  }, []);

  const isInBookingCart = useCallback(
    (code: string) => selectedForBooking.some((t) => t.code === code),
    [selectedForBooking]
  );

  const getTestBySlugOrCode = useCallback(
    (slugOrCode: string) => {
      const lower = slugOrCode.toLowerCase();
      return tests.find(
        (t) => t.slug.toLowerCase() === lower || t.code.toLowerCase() === lower
      );
    },
    [tests]
  );

  const addTest = useCallback(
    (newTest: Omit<LabTest, 'serialNumber' | 'slug'>) => {
      const maxSno = allTests.reduce((m, t) => Math.max(m, t.serialNumber || 0), 0);
      const record: LabTest = {
        ...newTest,
        serialNumber: maxSno + 1,
        slug: makeSlug(newTest.code, newTest.name),
      };
      updateOverrides((prev) => ({
        ...prev,
        deletedCodes: prev.deletedCodes.filter((c) => c !== record.code),
        added: [...prev.added.filter((a) => a.code !== record.code), record],
      }));
    },
    [allTests, updateOverrides]
  );

  const updateTest = useCallback(
    (code: string, updates: Partial<LabTest>) => {
      const existing = allTests.find((t) => t.code === code);
      if (!existing) return;
      const merged: LabTest = {
        ...existing,
        ...updates,
        slug: updates.name || updates.code ? makeSlug(updates.code || existing.code, updates.name || existing.name) : existing.slug,
      };
      updateOverrides((prev) => {
        const isAdded = prev.added.some((a) => a.code === code);
        if (isAdded) {
          return {
            ...prev,
            added: prev.added.map((a) => (a.code === code ? merged : a)),
          };
        }
        return {
          ...prev,
          updated: {
            ...prev.updated,
            [code]: merged,
          },
        };
      });
    },
    [allTests, updateOverrides]
  );

  const deleteTest = useCallback(
    (code: string) => {
      updateOverrides((prev) => {
        const nextUpdated = { ...prev.updated };
        delete nextUpdated[code];
        return {
          updated: nextUpdated,
          added: prev.added.filter((a) => a.code !== code),
          deletedCodes: Array.from(new Set([...prev.deletedCodes, code])),
        };
      });
    },
    [updateOverrides]
  );

  const toggleTestVisibility = useCallback(
    (code: string) => {
      const existing = allTests.find((t) => t.code === code);
      if (!existing) return;
      updateTest(code, { enabled: existing.enabled === false });
    },
    [allTests, updateTest]
  );

  const importRecords = useCallback(
    (incoming: LabTest[]) => {
      const existingMap = new Map(allTests.map((t) => [t.code, t]));
      let addedCount = 0;
      let updatedCount = 0;
      let maxSno = allTests.reduce((m, t) => Math.max(m, t.serialNumber || 0), 0);

      updateOverrides((prev) => {
        const nextUpdated = { ...prev.updated };
        const nextAdded = [...prev.added];
        const deletedSet = new Set(prev.deletedCodes);

        for (const raw of incoming) {
          if (!raw.code || !raw.name) continue;
          const code = raw.code.trim();
          deletedSet.delete(code);

          const normalized: LabTest = {
            ...raw,
            code,
            serialNumber: raw.serialNumber || (existingMap.get(code)?.serialNumber ?? ++maxSno),
            slug: raw.slug || makeSlug(code, raw.name),
            enabled: raw.enabled !== false,
          };

          if (existingMap.has(code)) {
            const addedIdx = nextAdded.findIndex((a) => a.code === code);
            if (addedIdx >= 0) {
              nextAdded[addedIdx] = normalized;
            } else {
              nextUpdated[code] = normalized;
            }
            updatedCount++;
          } else {
            nextAdded.push(normalized);
            addedCount++;
          }
        }

        return {
          updated: nextUpdated,
          added: nextAdded,
          deletedCodes: Array.from(deletedSet),
        };
      });

      return { added: addedCount, updated: updatedCount };
    },
    [allTests, updateOverrides]
  );

  const resetCatalogToSource = useCallback(() => {
    clearStoredOverrides();
    setOverrides({ updated: {}, added: [], deletedCodes: [] });
  }, []);

  const updateLabTimings = useCallback((timings: string) => {
    saveLabTimings(timings);
    setLabTimingsState(getLabTimings());
  }, []);

  const value: CatalogContextValue = {
    tests,
    allTests,
    loading,
    error,
    selectedForBooking,
    bookingModalOpen,
    openBookingModal,
    closeBookingModal,
    addToBookingCart,
    removeFromBookingCart,
    clearBookingCart,
    isInBookingCart,
    getTestBySlugOrCode,
    addTest,
    updateTest,
    deleteTest,
    toggleTestVisibility,
    importRecords,
    resetCatalogToSource,
    labTimings,
    updateLabTimings,
  };

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
