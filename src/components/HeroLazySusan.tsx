import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Plus,
  Sparkles,
  RotateCw,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HeroLazySusan: React.FC = () => {
  const { menuItems, formatPrice, addToCart } = useApp();

  const wheelDishes = useMemo(() => {
    const picked = menuItems.filter((m) => m.inHeroWheel && m.available);
    return picked.length >= 4 ? picked.slice(0, 8) : menuItems.slice(0, 8);
  }, [menuItems]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [cumulativeRotation, setCumulativeRotation] = useState(0);

  const count = wheelDishes.length || 1;
  const stepAngle = 360 / count;
  const activeDish = wheelDishes[activeIndex] || wheelDishes[0];

  const selectDish = (targetIdx: number) => {
    const diff = ((targetIdx - activeIndex + count) % count);
    const shortest = diff > count / 2 ? diff - count : diff;
    setActiveIndex(targetIdx);
    setCumulativeRotation((prev) => prev - shortest * stepAngle);
  };

  const handleNext = () => selectDish((activeIndex + 1) % count);
  const handlePrev = () => selectDish((activeIndex - 1 + count) % count);

  if (!activeDish) return null;

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] w-full bg-[#C8102E] overflow-hidden flex flex-col justify-between pt-24 pb-0"
    >
      {/* Subtle atmospheric lighting & crimson texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 22% 35%, rgba(255,255,255,0.12) 0%, rgba(200,16,46,0) 52%), radial-gradient(circle at 80% 60%, rgba(90,4,18,0.5) 0%, rgba(200,16,46,0) 65%)',
        }}
      />

      {/* Main Split Stage */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-4 py-6 lg:py-8">
        {/* LEFT COLUMN — Editorial Dish Spotlight */}
        <div className="lg:col-span-5 flex flex-col items-start text-left order-2 lg:order-1">
          {/* Eyebrow */}
          <div className="flex flex-wrap items-center gap-2.5 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.26em] text-white/85">
              THAIZEN · CHINESE &amp; THAI
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/25 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-[#FACC15]">
              {activeDish.cuisine} Cuisine
            </span>
          </div>
          <p className="font-serif-editorial italic text-sm sm:text-base text-[#FACC15]/95 mb-3">
            “Authentic Taste, Unforgettable Moments”
          </p>

          {/* Index Counter */}
          <div className="flex items-center gap-3 mb-3">
            <span className="font-mono text-xs font-bold text-white/90">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <div className="w-16 h-[2px] bg-white/25 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#FACC15]"
                animate={{ width: `${((activeIndex + 1) / count) * 100}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-white/75">
              <Clock className="w-3 h-3" /> {activeDish.prepTime}
            </span>
          </div>

          {/* Animated Dish Typography */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDish.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.5rem] leading-[0.94] uppercase text-white drop-shadow-sm">
                {activeDish.name}
              </h1>

              <p className="mt-4 text-sm sm:text-base text-white/90 leading-relaxed max-w-md font-medium">
                {activeDish.description}
              </p>

              {/* Tasting Notes & Spice */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {activeDish.tastingNotes.map((note) => (
                  <span
                    key={note}
                    className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-xs font-semibold text-white"
                  >
                    {note}
                  </span>
                ))}
                {activeDish.spiceLevel > 0 && (
                  <span className="inline-flex items-center gap-0.5 px-3 py-1 rounded-full bg-black/25 text-[#FACC15] text-xs font-bold">
                    {Array.from({ length: activeDish.spiceLevel }).map((_, i) => (
                      <Flame key={i} className="w-3 h-3 fill-[#FACC15]" />
                    ))}
                    <span className="ml-1">Spice</span>
                  </span>
                )}
              </div>

              {/* Price + Add CTA */}
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/70 block">
                    Dish Price
                  </span>
                  <span className="font-display text-4xl sm:text-5xl text-white tracking-wide">
                    {formatPrice(activeDish.priceBDT)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      id: activeDish.id,
                      name: activeDish.name,
                      image: activeDish.image,
                      priceBDT: activeDish.priceBDT,
                      category: activeDish.category,
                      cuisine: activeDish.cuisine,
                    })
                  }
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-[#FACC15] text-[#140A0C] font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-black/25 transition-all active:scale-95 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  Add to My Table
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Spin Controls & Interactive Hint */}
          <div className="mt-8 pt-5 border-t border-white/20 w-full flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-white/80 font-medium">
              <RotateCw className="w-3.5 h-3.5 text-[#FACC15]" />
              <span>Spin the Lazy Susan — tap any dish to explore</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous dish"
                className="w-10 h-10 rounded-full bg-black/25 hover:bg-white hover:text-[#C8102E] border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next dish"
                className="w-10 h-10 rounded-full bg-black/25 hover:bg-white hover:text-[#C8102E] border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Interactive Rotating White Porcelain Lazy Susan Platter */}
        <div className="lg:col-span-7 relative flex items-center justify-center order-1 lg:order-2 py-2 sm:py-4">
          <div className="relative w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] xl:w-[590px] xl:h-[590px] flex items-center justify-center">
            {/* Soft Drop Shadow under Lazy Susan */}
            <div className="absolute inset-3 rounded-full bg-black/35 blur-2xl translate-y-4 pointer-events-none" />

            {/* White Porcelain Turntable Base */}
            <motion.div
              animate={{ rotate: cumulativeRotation }}
              transition={{ type: 'spring', stiffness: 65, damping: 16, mass: 1.1 }}
              className="relative w-full h-full rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#F9F7F4] to-[#EAE5DF] shadow-[inset_0_2px_20px_rgba(255,255,255,0.9),0_25px_70px_rgba(0,0,0,0.45)] border-[8px] sm:border-[12px] border-white/95"
            >
              {/* Inner decorative circular ring & typography */}
              <svg
                viewBox="0 0 400 400"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
              >
                <defs>
                  <path
                    id="lazySusanTextPath"
                    d="M 200,200 m -105,0 a 105,105 0 1,1 210,0 a 105,105 0 1,1 -210,0"
                  />
                </defs>
                <circle
                  cx="200"
                  cy="200"
                  r="118"
                  fill="none"
                  stroke="#C8102E"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <text
                  fill="#9B0B23"
                  fontSize="11.5"
                  fontWeight="700"
                  letterSpacing="5.5"
                >
                  <textPath href="#lazySusanTextPath">
                    THAIZEN • AUTHENTIC TASTE, UNFORGETTABLE MOMENTS • CHINESE &amp; THAI •
                  </textPath>
                </text>
              </svg>

              {/* Center Emblem Hub */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#FAF6F0] border border-[#C8102E]/15 shadow-inner flex flex-col items-center justify-center text-center pointer-events-none">
                <Sparkles className="w-4 h-4 text-[#C8102E] mb-0.5" />
                <span className="font-display text-sm sm:text-lg text-[#C8102E] leading-none tracking-wider">
                  THAIZEN
                </span>
                <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.2em] text-neutral-500 uppercase mt-0.5">
                  SPIN ME
                </span>
              </div>

              {/* Dishes placed around the Lazy Susan perimeter */}
              {wheelDishes.map((dish, idx) => {
                // Place index 0 at 180deg (left spotlight, facing text on desktop)
                const baseAngleDeg = 180 + idx * stepAngle;
                const rad = (baseAngleDeg * Math.PI) / 180;
                const radiusPct = 36.5; // % from center
                const leftPct = 50 + radiusPct * Math.cos(rad);
                const topPct = 50 + radiusPct * Math.sin(rad);
                const isActive = idx === activeIndex;

                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => selectDish(idx)}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      zIndex: isActive ? 30 : 10,
                    }}
                    aria-label={`Select ${dish.name}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none cursor-pointer"
                  >
                    {/* Counter-rotate image so plate always stays upright! */}
                    <motion.div
                      animate={{
                        rotate: -cumulativeRotation,
                        scale: isActive ? 1.28 : 0.86,
                      }}
                      whileHover={{ scale: isActive ? 1.32 : 1.0 }}
                      transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                      className="relative"
                    >
                      {/* Glowing Active Ring (matches the video's bright colored ring around active dish!) */}
                      {isActive && (
                        <motion.div
                          layoutId="heroActivePlateRing"
                          className="absolute -inset-2 sm:-inset-2.5 rounded-full pointer-events-none"
                          style={{
                            border: `4px solid ${dish.accentColor}`,
                            boxShadow: `0 0 28px ${dish.accentColor}88`,
                          }}
                        />
                      )}

                      <div className="w-[70px] h-[70px] sm:w-[106px] sm:h-[106px] xl:w-[126px] xl:h-[126px] rounded-full overflow-hidden bg-white shadow-xl border-2 border-white">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          width={160}
                          height={160}
                          fetchPriority={idx === 0 ? 'high' : 'auto'}
                          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>

                      {/* Mini label pill tucked cleanly inside plate rim */}
                      <div
                        className={`absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-extrabold shadow-md transition-opacity ${
                          isActive
                            ? 'bg-[#140A0C] text-white opacity-100'
                            : 'bg-white/95 text-[#140A0C] opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {dish.shortName}
                      </div>
                    </motion.div>
                  </button>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Quick Dish Selector Dots Bar (Mobile & Desktop) */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 pb-5 flex items-center justify-center gap-2 flex-wrap">
        {wheelDishes.map((dish, idx) => (
          <button
            key={dish.id}
            type="button"
            onClick={() => selectDish(idx)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              idx === activeIndex
                ? 'bg-white text-[#C8102E] shadow-md scale-105'
                : 'bg-black/20 text-white/80 hover:bg-black/35'
            }`}
          >
            {dish.shortName}
          </button>
        ))}
      </div>
    </section>
  );
};
