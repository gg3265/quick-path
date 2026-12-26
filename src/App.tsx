import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { BookingModal } from './components/BookingModal';
import { CartToast } from './components/CartToast';
import { FloatingActions } from './components/FloatingActions';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { CatalogProvider } from './context/CatalogContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BookingSuccessPage } from './pages/BookingSuccessPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { HomeCollectionPage } from './pages/HomeCollectionPage';
import { HomePage } from './pages/HomePage';
import { LabTestsPage } from './pages/LabTestsPage';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { PackagesPage } from './pages/PackagesPage';
import { TestDetailPage } from './pages/TestDetailPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppRoutes: React.FC = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<HomePage />} />
        <Route path="/lab-tests" element={<LabTestsPage />} />
        <Route path="/lab-tests/:slug" element={<TestDetailPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/booking-success/:bookingId" element={<BookingSuccessPage />} />
        <Route path="/home-collection" element={<HomeCollectionPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </AnimatePresence>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <CatalogProvider>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-surface text-ink pb-16 md:pb-0">
          <Navbar />
          <main className="flex-1">
            <AppRoutes />
          </main>
          <Footer />
          <BookingModal />
          <CartToast />
          <FloatingActions />
        </div>
      </CatalogProvider>
    </BrowserRouter>
  );
}

export default App;
