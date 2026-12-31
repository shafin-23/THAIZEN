import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { HomePage } from './pages/HomePage';

// Lazy-load Admin Dashboard & Firebase Admin code for blazing fast storefront load times!
const AdminPage = lazy(() => import('./pages/AdminPage'));

const ToastOverlay: React.FC = () => {
  const { toastMessage } = useApp();
  return (
    <AnimatePresence>
      {toastMessage && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.95 }}
          className="fixed bottom-5 right-5 z-[120] max-w-sm px-4 py-3 rounded-2xl bg-[#160D0F] text-white border border-[#FACC15]/40 shadow-2xl flex items-center gap-2.5 text-xs font-bold"
        >
          <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" />
          <span>{toastMessage}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#0D0A0B] flex items-center justify-center text-white font-display text-2xl tracking-widest">
              LOADING THAIZEN...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
        <ToastOverlay />
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
