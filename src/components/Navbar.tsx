import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Globe,
  Menu,
  X,
  Flame,
  ChevronDown,
  User,
} from 'lucide-react';
import { CURRENCIES, useApp } from '../context/AppContext';
import { CurrencyCode } from '../types';

export const Navbar: React.FC = () => {
  const {
    currency,
    setCurrencyCode,
    cartCount,
    setIsCheckoutOpen,
    openOrderTracker,
    customer,
    settings,
  } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Home', href: '#hero' },
    { label: 'Build Table', href: '#build-table' },
    { label: 'Feasts', href: '#feasts' },
    { label: 'Menu Book', href: '#menu-book' },
    { label: 'Drinks', href: '#drinks' },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'py-2.5 bg-[#12080A]/90 backdrop-blur-xl border-b border-white/10 shadow-2xl'
          : 'py-4 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <a href="#hero" className="flex items-center gap-2 group shrink-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#C8102E] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
            <Flame className="w-4 h-4 sm:w-5 sm:h-5 fill-[#C8102E]" />
          </div>
          <div className="leading-none">
            <span className="font-display text-lg sm:text-2xl tracking-[0.09em] text-white block">
              {settings.restaurantName === 'THAIZEN' ? (
                <>
                  THAI<span className="text-[#FACC15]">ZEN</span>
                </>
              ) : (
                settings.restaurantName
              )}
            </span>
            <span className="text-[8px] sm:text-[9px] tracking-[0.18em] text-white/75 uppercase block">
              Chinese &amp; Thai Kitchen
            </span>
          </div>
        </a>

        {/* Center Floating Pill Nav (Desktop) */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-1 bg-black/30 backdrop-blur-md border border-white/15 rounded-full px-2 py-1.5"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-white/85 hover:text-white hover:bg-white/15 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Currency Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setCurrencyOpen((o) => !o)}
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full bg-black/35 hover:bg-black/55 border border-white/20 text-[11px] sm:text-xs font-bold text-white transition-colors cursor-pointer"
              aria-label="Select Currency"
            >
              <Globe className="w-3.5 h-3.5 text-[#FACC15] hidden sm:block" />
              <span>{currency.code}</span>
              <span className="text-[#FACC15]">{currency.symbol}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            <AnimatePresence>
              {currencyOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-40 rounded-2xl bg-[#1A0D10] border border-white/15 shadow-2xl p-1.5 z-50"
                >
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => {
                    const c = CURRENCIES[code];
                    const active = c.code === currency.code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setCurrencyCode(code);
                          setCurrencyOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#C8102E] text-white'
                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span>
                          {c.flag} {c.code}
                        </span>
                        <span className="font-mono">{c.symbol}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Optional Customer Track / Sign In */}
          <button
            type="button"
            onClick={() => openOrderTracker()}
            title="Track Order or Sign In (Optional)"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#FACC15]" />
            <span>{customer ? customer.name.split(' ')[0] : 'Track / Sign In'}</span>
          </button>

          {/* Book Now CTA */}
          <a
            href="#book-table"
            className="hidden md:inline-flex items-center px-4 py-2 rounded-full border border-white/35 bg-black/25 hover:bg-white hover:text-[#C8102E] text-xs font-bold uppercase tracking-wider text-white transition-all"
          >
            Book Table
          </a>

          {/* Order Now / Cart Yellow Pill CTA (Matches video!) */}
          <button
            type="button"
            onClick={() => setIsCheckoutOpen(true)}
            aria-label="Open Cart and Order Now"
            className="relative inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-[#FACC15] hover:bg-[#fde047] text-[#140A0C] text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-black/25 transition-transform active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Order Now</span>
            {cartCount > 0 && (
              <span className="min-w-[18px] sm:min-w-[20px] h-[18px] sm:h-5 px-1 sm:px-1.5 rounded-full bg-[#C8102E] text-white text-[10px] font-extrabold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="lg:hidden p-2 rounded-full bg-black/35 border border-white/20 text-white cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden bg-[#160A0D]/98 backdrop-blur-xl border-b border-white/10"
          >
            <div className="px-5 py-5 flex flex-col gap-2">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider text-white/90 hover:bg-white/10"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#book-table"
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-4 rounded-xl text-sm font-bold uppercase tracking-wider bg-[#C8102E] text-white text-center mt-1"
              >
                Book a Table
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openOrderTracker();
                }}
                className="py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-white/10 border border-white/15 flex items-center justify-center gap-2 mt-1 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#FACC15]" />
                {customer ? `${customer.name.split(' ')[0]}'s Account & Tracker` : 'Track Order / Sign In (Optional)'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
