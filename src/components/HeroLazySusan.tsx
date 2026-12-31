import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  Plus,
  Sparkles,
  RotateCw,
  Clock,
  Pause,
  Play,
  MoveHorizontal,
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
  const [autoSpin, setAutoSpin] = useState(true);
  const [holdUntil, setHoldUntil] = useState<number>(0);
  const [isHoveringHero, setIsHoveringHero] = useState(false);
  const [dragOffsetDeg, setDragOffsetDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  // Pause auto-spin for 12 seconds after user clicks/interacts, then gracefully resume!
  const holdAfterInteraction = useCallback((ms = 12000) => {
    setHoldUntil(Date.now() + ms);
  }, []);

  const count = wheelDishes.length || 1;
  const stepAngle = 360 / count;
  const activeDish = wheelDishes[activeIndex] || wheelDishes[0];

  const selectDish = useCallback(
    (targetIdx: number, fromUser = false) => {
      if (fromUser) holdAfterInteraction(12000);
      const normalized = ((targetIdx % count) + count) % count;
      setActiveIndex((prevIdx) => {
        const diff = (normalized - prevIdx + count) % count;
        const shortest = diff > count / 2 ? diff - count : diff;
        setCumulativeRotation((prevRot) => prevRot - shortest * stepAngle);
        return normalized;
      });
    },
    [count, stepAngle, holdAfterInteraction]
  );

  const handleNext = useCallback(
    (fromUser = false) => {
      if (fromUser) holdAfterInteraction(12000);
      setActiveIndex((prevIdx) => {
        const next = (prevIdx + 1) % count;
        setCumulativeRotation((prevRot) => prevRot - stepAngle);
        return next;
      });
    },
    [count, stepAngle, holdAfterInteraction]
  );

  const handlePrev = useCallback(
    (fromUser = false) => {
      if (fromUser) holdAfterInteraction(12000);
      setActiveIndex((prevIdx) => {
        const prev = (prevIdx - 1 + count) % count;
        setCumulativeRotation((prevRot) => prevRot + stepAngle);
        return prev;
      });
    },
    [count, stepAngle, holdAfterInteraction]
  );

  // Unhurried auto-orbit (7.5s per dish; holds for 12s after any click/tap, then smoothly resumes!)
  useEffect(() => {
    if (!autoSpin || isHoveringHero || isDragging) return;
    const now = Date.now();
    const waitMs = holdUntil > now ? holdUntil - now : 7500;
    const timer = setTimeout(() => {
      setHoldUntil(0);
      handleNext(false);
    }, waitMs);
    return () => clearTimeout(timer);
  }, [autoSpin, isHoveringHero, isDragging, holdUntil, activeIndex, handleNext]);

  // Keyboard ArrowLeft / ArrowRight support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        handleNext(true);
      } else if (e.key === 'ArrowLeft') {
        handlePrev(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  // Pointer drag-to-spin handlers (works smoothly with both mouse & touch!)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY, active: true };
    setIsDragging(true);
    setDragOffsetDeg(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const combined = dx * 0.16 - dy * 0.12;
    setDragOffsetDeg(Math.max(-35, Math.min(35, combined)));
  };

  const handlePointerEnd = () => {
    if (!dragStartRef.current.active) return;
    dragStartRef.current.active = false;
    setIsDragging(false);
    if (dragOffsetDeg < -7) {
      handleNext(true);
    } else if (dragOffsetDeg > 7) {
      handlePrev(true);
    }
    setDragOffsetDeg(0);
  };

  if (!activeDish) return null;

  const totalRotation = cumulativeRotation + dragOffsetDeg;

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] w-full bg-[#C8102E] overflow-hidden flex flex-col justify-between pt-24 pb-0"
    >
      {/* Dynamic Color-Reactive Atmospheric Stage Lighting */}
      <motion.div
        animate={{
          background: `radial-gradient(circle at 74% 52%, ${activeDish.accentColor}44 0%, rgba(200,16,46,0) 56%), radial-gradient(circle at 20% 30%, rgba(255,255,255,0.14) 0%, rgba(200,16,46,0) 50%), radial-gradient(circle at 82% 85%, rgba(70,4,16,0.58) 0%, rgba(200,16,46,0) 62%)`,
        }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Subtle floating decorative ambient ring in background */}
      <div className="hidden lg:block absolute right-[-12%] top-1/2 -translate-y-1/2 w-[920px] h-[920px] rounded-full border border-white/10 pointer-events-none" />
      <div className="hidden lg:block absolute right-[-16%] top-1/2 -translate-y-1/2 w-[1040px] h-[1040px] rounded-full border border-white/[0.06] pointer-events-none" />

      {/* Main Split Stage */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-4 py-4 lg:py-6">
        {/* LEFT COLUMN — Editorial Dish Spotlight */}
        <div
          onMouseEnter={() => setIsHoveringHero(true)}
          onMouseLeave={() => setIsHoveringHero(false)}
          className="lg:col-span-5 flex flex-col items-start text-left order-2 lg:order-1 z-20"
        >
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

          {/* Index Counter & Prep Time */}
          <div className="flex items-center gap-3 mb-3">
            <span className="font-mono text-xs font-bold text-white/90">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <div className="w-20 h-[3px] bg-white/20 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#FACC15]"
                animate={{ width: `${((activeIndex + 1) / count) * 100}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-white/80">
              <Clock className="w-3 h-3" /> {activeDish.prepTime}
            </span>
          </div>

          {/* Animated Dish Typography */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDish.id}
              initial={{ opacity: 0, y: 22, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -16, filter: 'blur(4px)' }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <h1 className="font-display text-5xl sm:text-6xl xl:text-[4.6rem] leading-[0.93] uppercase text-white drop-shadow-sm">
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
                    className="px-3 py-1 rounded-full bg-white/14 backdrop-blur-sm border border-white/20 text-xs font-semibold text-white"
                  >
                    {note}
                  </span>
                ))}
                {activeDish.spiceLevel > 0 && (
                  <span className="inline-flex items-center gap-0.5 px-3 py-1 rounded-full bg-black/30 text-[#FACC15] text-xs font-bold">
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

          {/* Spin Controls, Auto-Orbit Toggle & Interactive Hint */}
          <div className="mt-7 pt-5 border-t border-white/20 w-full flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-white/85 font-medium">
              <MoveHorizontal className="w-4 h-4 text-[#FACC15]" />
              <span>Drag, swipe, or tap any plate to spin</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoSpin((s) => !s)}
                aria-label={autoSpin ? 'Pause auto spin' : 'Start auto spin'}
                title={autoSpin ? 'Pause auto-spin' : 'Resume auto-spin'}
                className={`h-10 px-3 rounded-full border text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer ${
                  autoSpin
                    ? 'bg-[#FACC15]/20 border-[#FACC15]/50 text-[#FACC15]'
                    : 'bg-black/25 border-white/25 text-white/75 hover:text-white'
                }`}
              >
                {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{autoSpin ? 'Auto' : 'Paused'}</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrev(true)}
                aria-label="Previous dish"
                className="w-10 h-10 rounded-full bg-black/25 hover:bg-white hover:text-[#C8102E] border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handleNext(true)}
                aria-label="Next dish"
                className="w-10 h-10 rounded-full bg-black/25 hover:bg-white hover:text-[#C8102E] border border-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — Oversized Cinematic White Porcelain Lazy Susan Platter */}
        <div
          onMouseEnter={() => setIsHoveringHero(true)}
          onMouseLeave={() => {
            setIsHoveringHero(false);
            handlePointerEnd();
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          className="lg:col-span-7 relative flex items-center justify-center order-1 lg:order-2 py-2 sm:py-4 select-none touch-pan-y cursor-grab active:cursor-grabbing"
        >
          {/* Dramatic Entrance Wrapper (glides & settles like video 00:03 -> 00:04!) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.78, rotate: -65 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-[328px] h-[328px] sm:w-[460px] sm:h-[460px] lg:w-[600px] lg:h-[600px] xl:w-[700px] xl:h-[700px] lg:translate-x-[10%] xl:translate-x-[14%] flex items-center justify-center"
          >
            {/* Dynamic Colored Spotlight Halo Behind Platter */}
            <motion.div
              animate={{
                backgroundColor: activeDish.accentColor,
                scale: isDragging ? 1.04 : [1, 1.06, 1],
              }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-8 rounded-full opacity-25 blur-3xl pointer-events-none"
            />

            {/* Deep Realistic Table Drop Shadow */}
            <div className="absolute inset-3 rounded-full bg-black/45 blur-3xl translate-y-6 pointer-events-none" />

            {/* White Porcelain Turntable Base */}
            <motion.div
              animate={{ rotate: totalRotation }}
              transition={
                isDragging
                  ? { type: 'tween', duration: 0.04 }
                  : { type: 'spring', stiffness: 36, damping: 16, mass: 1.35 }
              }
              className="relative w-full h-full rounded-full bg-gradient-to-br from-[#FFFFFF] via-[#FAF7F2] to-[#E6DFD6] shadow-[inset_0_4px_26px_rgba(255,255,255,0.95),inset_0_-10px_30px_rgba(140,120,105,0.16),0_30px_80px_rgba(0,0,0,0.48)] border-[9px] sm:border-[14px] border-white/95"
            >
              {/* Subtle Porcelain Rim Grooves */}
              <div className="absolute inset-3 sm:inset-5 rounded-full border border-black/[0.06] pointer-events-none" />
              <div className="absolute inset-[18%] rounded-full border border-[#C8102E]/10 pointer-events-none" />

              {/* Independently Slow-Spinning Circular Engraved Typography */}
              <svg
                viewBox="0 0 400 400"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-40 animate-spin-slow"
              >
                <defs>
                  <path
                    id="lazySusanTextPath"
                    d="M 200,200 m -102,0 a 102,102 0 1,1 204,0 a 102,102 0 1,1 -204,0"
                  />
                </defs>
                <circle
                  cx="200"
                  cy="200"
                  r="116"
                  fill="none"
                  stroke="#C8102E"
                  strokeWidth="0.9"
                  strokeDasharray="3 7"
                />
                <text
                  fill="#9B0B23"
                  fontSize="9.2"
                  fontWeight="700"
                  letterSpacing="3.4"
                >
                  <textPath href="#lazySusanTextPath">
                    THAIZEN • AUTHENTIC TASTE, UNFORGETTABLE MOMENTS • CHINESE &amp; THAI •
                  </textPath>
                </text>
              </svg>

              {/* Center Emblem Hub (counter-rotates so logo stays readable!) */}
              <motion.div
                animate={{ rotate: -totalRotation }}
                transition={
                  isDragging
                    ? { type: 'tween', duration: 0.04 }
                    : { type: 'spring', stiffness: 36, damping: 16, mass: 1.35 }
                }
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32 rounded-full bg-gradient-to-br from-[#FFFDF9] to-[#F2EAE0] border border-[#C8102E]/20 shadow-[inset_0_2px_10px_rgba(255,255,255,0.9),0_8px_24px_rgba(0,0,0,0.08)] flex flex-col items-center justify-center text-center pointer-events-none"
              >
                <Sparkles className="w-4 h-4 text-[#C8102E] mb-0.5" />
                <span className="font-display text-sm sm:text-xl text-[#C8102E] leading-none tracking-wider">
                  THAIZEN
                </span>
                <span className="inline-flex items-center gap-1 text-[8px] sm:text-[9px] font-bold tracking-[0.18em] text-neutral-500 uppercase mt-1">
                  <RotateCw className="w-2.5 h-2.5" /> SPIN
                </span>
              </motion.div>

              {/* Dishes Orbiting Around the Lazy Susan Perimeter */}
              {wheelDishes.map((dish, idx) => {
                // Index 0 sits at 180deg (front-left spotlight right next to the title!)
                const baseAngleDeg = 180 + idx * stepAngle;
                const rad = (baseAngleDeg * Math.PI) / 180;
                const radiusPct = 37.5;
                const leftPct = 50 + radiusPct * Math.cos(rad);
                const topPct = 50 + radiusPct * Math.sin(rad);
                const isActive = idx === activeIndex;

                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      selectDish(idx, true);
                    }}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      zIndex: isActive ? 40 : 12,
                    }}
                    aria-label={`Select ${dish.name}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none cursor-pointer"
                  >
                    {/* Counter-rotate plate so food always remains upright + spring depth zoom! */}
                    <motion.div
                      animate={{
                        rotate: -totalRotation,
                        scale: isActive ? 1.42 : 0.84,
                        opacity: isActive ? 1 : 0.88,
                      }}
                      whileHover={{
                        scale: isActive ? 1.46 : 0.98,
                        opacity: 1,
                      }}
                      transition={
                        isDragging
                          ? { type: 'tween', duration: 0.04 }
                          : { type: 'spring', stiffness: 105, damping: 15 }
                      }
                      className="relative"
                    >
                      {/* Outer Rotating Dashed Spotlight Ring + Soft Pulse for Active Plate */}
                      {isActive && (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                            className="absolute -inset-3 sm:-inset-4 rounded-full pointer-events-none"
                            style={{
                              border: `2px dashed ${dish.accentColor}`,
                              opacity: 0.85,
                            }}
                          />
                          <motion.div
                            layoutId="heroActivePlateRing"
                            className="absolute -inset-1.5 sm:-inset-2 rounded-full pointer-events-none"
                            style={{
                              border: `3.5px solid ${dish.accentColor}`,
                              boxShadow: `0 0 34px ${dish.accentColor}99`,
                            }}
                          />
                        </>
                      )}

                      {/* Porcelain Dish Plate */}
                      <div
                        className={`w-[68px] h-[68px] sm:w-[104px] sm:h-[104px] lg:w-[132px] lg:h-[132px] xl:w-[148px] xl:h-[148px] rounded-full overflow-hidden bg-white border-[3px] border-white transition-shadow duration-300 ${
                          isActive
                            ? 'shadow-[0_20px_42px_rgba(0,0,0,0.42)]'
                            : 'shadow-[0_10px_22px_rgba(0,0,0,0.22)]'
                        }`}
                      >
                        <img
                          src={dish.image}
                          alt={dish.name}
                          width={180}
                          height={180}
                          draggable={false}
                          fetchPriority={idx === 0 ? 'high' : 'auto'}
                          className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-500 pointer-events-none"
                        />
                      </div>

                      {/* Crisp Floating Dish Pill */}
                      <div
                        className={`absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-extrabold shadow-lg transition-all ${
                          isActive
                            ? 'bg-[#140A0C] text-[#FACC15] opacity-100 scale-100'
                            : 'bg-white/95 text-[#140A0C] opacity-0 group-hover:opacity-100 scale-95'
                        }`}
                      >
                        {dish.shortName}
                      </div>
                    </motion.div>
                  </button>
                );
              })}
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Quick Dish Selector Pills Bar (Mobile & Desktop) */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 pb-5 flex items-center justify-center gap-2 flex-wrap">
        {wheelDishes.map((dish, idx) => (
          <button
            key={dish.id}
            type="button"
            onClick={() => selectDish(idx, true)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
              idx === activeIndex
                ? 'bg-white text-[#C8102E] shadow-md scale-105'
                : 'bg-black/25 text-white/85 hover:bg-black/40'
            }`}
          >
            {dish.shortName}
          </button>
        ))}
      </div>
    </section>
  );
};
