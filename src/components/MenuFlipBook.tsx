import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, BookOpen, Plus, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface BookSpread {
  id: string;
  pageNumber: string;
  title: string;
  subtitle: string;
  leftImage: string;
  leftQuote: string;
  leftCaption: string;
  categoryFilter: string[];
}

const SPREADS: BookSpread[] = [
  {
    id: 'cover',
    pageNumber: 'COVER',
    title: 'THE MENU',
    subtitle: 'Chinese & Thai Kitchen',
    leftImage: '/images/feast-dimsum.webp',
    leftQuote: '“Fire, spice, and craft passed across generations.”',
    leftCaption: 'Tap to open the tasting book',
    categoryFilter: [],
  },
  {
    id: 'soups-salads',
    pageNumber: '01',
    title: 'SOUPS, MOMOS & SALADS',
    subtitle: 'Thai Thick Soup, Cashew Nut Salad, Chicken Momos & Chili Wontons',
    leftImage: '/images/feast-dimsum.webp',
    leftQuote: 'Every great Dhaka Chinese-Thai feast starts with Thai Thick Soup & Cashew Salad.',
    leftCaption: 'Starters & Soups · 100% Halal',
    categoryFilter: ['Soups & Starters', 'Salads & Sizzlers'],
  },
  {
    id: 'rice-noodles',
    pageNumber: '02',
    title: 'FRIED RICE & NOODLES',
    subtitle: 'Chicken & Prawn Fried Rice, Bangkok Pad Thai & Special Chowmein',
    leftImage: '/images/feast-wok.webp',
    leftQuote: 'High-flame smoky wok tossing with generous prawns, chicken & aromatics.',
    leftCaption: 'Wok Classics · Family Favorites',
    categoryFilter: ['Fried Rice & Chowmein'],
  },
  {
    id: 'mains-mocktails',
    pageNumber: '03',
    title: 'CURRIES, FRIED CHICKEN & BAR',
    subtitle: 'Crispy Chinese Fried Chicken, Thai Green Curry, Mixed Veg & Mocktails',
    leftImage: '/images/feast-thai.webp',
    leftQuote: 'Golden crisp fried chicken, velvety Thai curry & chilled zero-proof coolers.',
    leftCaption: 'Mains & Zero-Proof Bar',
    categoryFilter: ['Curries & Wok Mains', 'Drinks & Mocktails'],
  },
];

export const MenuFlipBook: React.FC = () => {
  const { menuItems, formatPrice, addToCart, settings } = useApp();
  const [spreadIdx, setSpreadIdx] = useState(0);
  const [direction, setDirection] = useState(1);

  const current = SPREADS[spreadIdx];
  const isCover = spreadIdx === 0;

  const goNext = () => {
    if (spreadIdx < SPREADS.length - 1) {
      setDirection(1);
      setSpreadIdx((s) => s + 1);
    }
  };

  const goPrev = () => {
    if (spreadIdx > 0) {
      setDirection(-1);
      setSpreadIdx((s) => s - 1);
    }
  };

  const pageItems = menuItems.filter(
    (m) => m.available && current.categoryFilter.includes(m.category)
  );

  return (
    <section
      id="menu-book"
      className="relative py-20 sm:py-28 bg-[#F4EFEA] text-[#171112] overflow-hidden"
    >
      {/* Subtle watermark Chinese characters in background (matches video 00:21!) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.045]"
      >
        <span className="text-[260px] sm:text-[380px] font-serif font-bold text-[#171112] tracking-widest">
          菜单
        </span>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.28em] text-[#C8102E]">
            <BookOpen className="w-3.5 h-3.5" /> Interactive 3D Tasting Book
          </span>
          <h2 className="mt-1.5 font-display text-5xl sm:text-6xl uppercase text-[#C8102E]">
            OPEN THE BOOK
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-neutral-600">
            Flip through our curated Chinese &amp; Thai spreads and add dishes straight to your table.
          </p>
        </div>

        {/* 3D Book Container */}
        <div className="perspective-1500 flex justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            {isCover ? (
              /* CLOSED LUXURY HARDCOVER MENU BOOK (Matches video 00:21!) */
              <motion.div
                key="book-cover"
                initial={{ rotateY: -20, opacity: 0, scale: 0.94 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                exit={{ rotateY: -85, opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onClick={goNext}
                className="relative w-[300px] sm:w-[360px] h-[440px] sm:h-[490px] rounded-r-2xl rounded-l-md bg-[#1C1416] text-white shadow-[18px_24px_50px_rgba(0,0,0,0.35)] border-l-[14px] border-[#0E090A] cursor-pointer group flex flex-col items-center justify-between p-8 text-center"
              >
                {/* Gold inner border */}
                <div className="absolute inset-4 rounded-xl border border-[#FACC15]/30 pointer-events-none" />
                <div className="absolute inset-6 rounded-lg border border-white/10 pointer-events-none" />

                <span className="text-[10px] tracking-[0.35em] text-[#FACC15] uppercase font-bold pt-2">
                  EST. 2026 · BANANI
                </span>

                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-[#C8102E] flex items-center justify-center shadow-lg shadow-[#C8102E]/40 mb-4 group-hover:scale-110 transition-transform">
                    <Flame className="w-8 h-8 text-[#FACC15] fill-[#FACC15]" />
                  </div>
                  <span className="font-display text-4xl tracking-[0.12em]">
                    THAI<span className="text-[#FACC15]">ZEN</span>
                  </span>
                  <div className="w-12 h-[1px] bg-[#FACC15]/60 my-3" />
                  <h3 className="font-serif-editorial italic text-3xl sm:text-4xl text-white">
                    The Menu
                  </h3>
                  <p className="mt-2 text-[11px] italic font-serif-editorial text-[#FACC15]/90">
                    Authentic Taste, Unforgettable Moments
                  </p>
                </div>

                <div className="pb-2">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C8102E] group-hover:bg-[#FACC15] group-hover:text-[#140A0C] text-white text-xs font-extrabold uppercase tracking-wider transition-colors">
                    Open Menu Book <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </motion.div>
            ) : (
              /* OPEN 2-PAGE SPREAD (Matches video 00:22 - 00:23!) */
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ rotateY: direction > 0 ? 35 : -35, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={{ rotateY: direction > 0 ? -35 : 35, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden shadow-[0_30px_70px_rgba(20,10,12,0.22)] border border-neutral-300 bg-white"
              >
                {/* LEFT EDITORIAL PHOTO PAGE */}
                <div className="relative min-h-[260px] md:min-h-[480px] bg-[#140B0D] text-white overflow-hidden">
                  <img
                    src={current.leftImage}
                    alt={current.title}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/20" />

                  {/* Book spine shadow */}
                  <div className="hidden md:block absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/50 to-transparent pointer-events-none" />

                  <div className="absolute top-5 left-5">
                    <span className="px-3 py-1 rounded-full bg-[#C8102E] text-[10px] font-extrabold uppercase tracking-widest">
                      Chapter {current.pageNumber}
                    </span>
                  </div>

                  <div className="absolute bottom-6 inset-x-6">
                    <p className="font-serif-editorial italic text-xl sm:text-2xl text-[#FACC15] leading-snug">
                      {current.leftQuote}
                    </p>
                    <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-white/70">
                      {current.leftCaption}
                    </p>
                  </div>
                </div>

                {/* RIGHT PRINTED MENU PAGE */}
                <div className="relative p-6 sm:p-8 bg-[#FFFDF9] flex flex-col justify-between">
                  {/* Spine subtle shading */}
                  <div className="hidden md:block absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/[0.06] to-transparent pointer-events-none" />

                  <div>
                    <div className="flex items-baseline justify-between border-b-2 border-[#C8102E] pb-3 mb-5">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-neutral-400">
                          SECTION {current.pageNumber}
                        </span>
                        <h3 className="font-display text-3xl sm:text-4xl text-[#C8102E] tracking-wide">
                          {current.title}
                        </h3>
                      </div>
                      <span className="font-serif-editorial italic text-sm text-neutral-500">
                        THAIZEN
                      </span>
                    </div>

                    <p className="text-xs text-neutral-500 mb-5">{current.subtitle}</p>

                    <div className="space-y-4">
                      {pageItems.map((item) => (
                        <div
                          key={item.id}
                          className="group flex items-start justify-between gap-3 pb-3 border-b border-dashed border-neutral-200"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-sm text-[#171112] group-hover:text-[#C8102E] transition-colors">
                                {item.name}
                              </h4>
                              <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600">
                                {item.cuisine}
                              </span>
                            </div>
                            <p className="text-[11px] text-neutral-500 mt-0.5 line-clamp-2">
                              {item.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="font-extrabold text-sm text-[#C8102E]">
                              {formatPrice(item.priceBDT)}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                addToCart({
                                  id: item.id,
                                  name: item.name,
                                  image: item.image,
                                  priceBDT: item.priceBDT,
                                  category: item.category,
                                  cuisine: item.cuisine,
                                })
                              }
                              title={`Add ${item.name} to table`}
                              className="w-7 h-7 rounded-full bg-[#171112] hover:bg-[#C8102E] text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-3 flex items-center justify-between text-[11px] text-neutral-400 font-semibold">
                    <span>All prices exclude {settings.vatPercent}% VAT</span>
                    <span>
                      Page {spreadIdx} of {SPREADS.length - 1}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Book Controls Bar */}
        <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={goPrev}
            disabled={spreadIdx === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-neutral-300 hover:border-[#C8102E] disabled:opacity-40 text-xs font-bold text-[#171112] shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" /> Prev Page
          </button>

          <div className="flex items-center gap-1.5">
            {SPREADS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setDirection(idx > spreadIdx ? 1 : -1);
                  setSpreadIdx(idx);
                }}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  idx === spreadIdx
                    ? 'bg-[#C8102E] text-white shadow'
                    : 'bg-white text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                {idx === 0 ? 'Cover' : s.pageNumber}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={spreadIdx === SPREADS.length - 1}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C8102E] hover:bg-[#9B0B23] disabled:opacity-40 text-xs font-bold text-white shadow-sm transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            Next Page <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
