import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const FloatingMobileCartBar: React.FC = () => {
  const { cartCount, totalBDT, formatPrice, setIsCheckoutOpen } = useApp();
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > 420);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {cartCount > 0 && pastHero && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed bottom-4 inset-x-4 z-40 sm:hidden"
        >
          <button
            type="button"
            onClick={() => setIsCheckoutOpen(true)}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#140A0C]/95 backdrop-blur-xl text-white border border-[#FACC15]/40 shadow-[0_14px_40px_rgba(0,0,0,0.45)] flex items-center justify-between cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#C8102E] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <div className="text-left leading-tight">
                <span className="text-[10px] uppercase tracking-wider text-[#FACC15] font-bold block">
                  {cartCount} {cartCount === 1 ? 'Dish' : 'Dishes'} on Table
                </span>
                <span className="font-display text-lg tracking-wide">
                  {formatPrice(totalBDT)}
                </span>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#E2136E] text-white text-[11px] font-extrabold uppercase tracking-wider">
              bKash Pay <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
