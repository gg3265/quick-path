import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearStoredCart,
  getStoredCart,
  saveStoredCart,
} from '../services/bookingService';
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

export interface CartToastState {
  test: LabTest;
  status: 'added' | 'already_in_cart';
  timestamp: number;
}

interface CatalogContextValue {
  tests: LabTest[]; // enabled tests only (public view)
  allTests: LabTest[]; // all tests including disabled (admin view)
  loading: boolean;
  error: string | null;
  selectedForBooking: LabTest[];
  cartItems: LabTest[];
  cartCount: number;
  cartToast: CartToastState | null;
  dismissCartToast: () => void;
  bookingModalOpen: boolean;
  openBookingModal: (initialTests?: LabTest[]) => void;
  closeBookingModal: () => void;
  addToCart: (test: LabTest) => 'added' | 'duplicate';
  removeFromCart: (code: string) => void;
  clearCart: () => void;
  isInCart: (code: string) => boolean;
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
  const [selectedForBooking, setSelectedForBooking] = useState<LabTest[]>(() => getStoredCart());
  const [cartToast, setCartToast] = useState<CartToastState | null>(null);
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

  // Persist cart items to localStorage whenever selectedForBooking changes
  useEffect(() => {
    saveStoredCart(selectedForBooking);
  }, [selectedForBooking]);

  // Sync cart item details/MRP against freshly loaded/updated catalog
  useEffect(() => {
    if (tests.length === 0) return;
    setSelectedForBooking((prev) => {
      if (prev.length === 0) return prev;
      const byCode = new Map(tests.map((t) => [t.code.toLowerCase(), t]));
      let changed = false;
      const next = prev
        .map((item) => {
          const fresh = byCode.get(item.code.toLowerCase());
          if (!fresh) return item;
          if (fresh.mrp !== item.mrp || fresh.name !== item.name || fresh.slug !== item.slug) {
            changed = true;
            return fresh;
          }
          return item;
        })
        .filter((item) => {
          const fresh = allTests.find((t) => t.code.toLowerCase() === item.code.toLowerCase());
          if (fresh && fresh.enabled === false) {
            changed = true;
            return false;
          }
          return true;
        });
      return changed ? next : prev;
    });
  }, [tests, allTests]);

  // Auto-dismiss cart toast after 3.5s
  useEffect(() => {
    if (!cartToast) return;
    const timer = window.setTimeout(() => {
      setCartToast(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [cartToast]);

  const dismissCartToast = useCallback(() => {
    setCartToast(null);
  }, []);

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
        const map = new Map(prev.map((t) => [t.code.toLowerCase(), t]));
        for (const item of initialTests) {
          map.set(item.code.toLowerCase(), item);
        }
        return Array.from(map.values());
      });
    }
    setBookingModalOpen(true);
  }, []);

  const closeBookingModal = useCallback(() => {
    setBookingModalOpen(false);
  }, []);

  const addToCart = useCallback(
    (test: LabTest): 'added' | 'duplicate' => {
      const exists = selectedForBooking.some(
        (t) => t.code.toLowerCase() === test.code.toLowerCase()
      );
      if (exists) {
        setCartToast({ test, status: 'already_in_cart', timestamp: Date.now() });
        return 'duplicate';
      }
      setSelectedForBooking((prev) => {
        if (prev.some((t) => t.code.toLowerCase() === test.code.toLowerCase())) {
          return prev;
        }
        return [...prev, test];
      });
      setCartToast({ test, status: 'added', timestamp: Date.now() });
      return 'added';
    },
    [selectedForBooking]
  );

  const removeFromCart = useCallback((code: string) => {
    const lower = code.toLowerCase();
    setSelectedForBooking((prev) => prev.filter((t) => t.code.toLowerCase() !== lower));
  }, []);

  const clearCart = useCallback(() => {
    setSelectedForBooking([]);
    clearStoredCart();
  }, []);

  const isInCart = useCallback(
    (code: string) => selectedForBooking.some((t) => t.code.toLowerCase() === code.toLowerCase()),
    [selectedForBooking]
  );

  const addToBookingCart = useCallback(
    (test: LabTest) => {
      addToCart(test);
    },
    [addToCart]
  );

  const removeFromBookingCart = removeFromCart;
  const clearBookingCart = clearCart;
  const isInBookingCart = isInCart;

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
    cartItems: selectedForBooking,
    cartCount: selectedForBooking.length,
    cartToast,
    dismissCartToast,
    bookingModalOpen,
    openBookingModal,
    closeBookingModal,
    addToCart,
    removeFromCart,
    clearCart,
    isInCart,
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
