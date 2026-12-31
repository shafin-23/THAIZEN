import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onComplete, 550);
    }, 1750);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => {
            setVisible(false);
            onComplete();
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#090405] cursor-pointer overflow-hidden select-none"
          aria-label="Loading THAIZEN"
        >
          {/* Radial crimson ember glow */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1.15, opacity: 0.85 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute w-[480px] h-[480px] rounded-full blur-3xl pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(200,16,46,0.45) 0%, rgba(120,10,20,0.18) 45%, rgba(9,4,5,0) 75%)',
            }}
          />

          {/* Animated Wok + Flame Emblem */}
          <div className="relative flex flex-col items-center">
            <motion.svg
              viewBox="0 0 260 150"
              className="w-60 sm:w-72 h-auto overflow-visible"
              initial="hidden"
              animate="visible"
            >
              {/* Rising flame inside wok */}
              <motion.path
                d="M128 84 C112 72, 114 48, 128 32 C133 46, 144 48, 142 36 C154 50, 156 72, 138 84 Z"
                fill="url(#wokFlameGrad)"
                initial={{ scale: 0, opacity: 0, originY: '84px', originX: '132px' }}
                animate={{ scale: [0, 1.12, 1], opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.65, ease: 'easeOut' }}
                className="animate-flicker"
              />
              {/* Floating ember sparks */}
              {[
                { cx: 118, cy: 26, delay: 0.6 },
                { cx: 145, cy: 18, delay: 0.72 },
                { cx: 132, cy: 12, delay: 0.82 },
              ].map((s, idx) => (
                <motion.circle
                  key={idx}
                  cx={s.cx}
                  cy={s.cy}
                  r="2.4"
                  fill="#FACC15"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: [0, 1, 0], y: -18 }}
                  transition={{ delay: s.delay, duration: 1, repeat: Infinity }}
                />
              ))}

              {/* Wok pan curve */}
              <motion.path
                d="M66 86 C70 116, 102 126, 130 126 C158 126, 190 116, 194 86 Z"
                fill="#FFFFFF"
                initial={{ pathLength: 0, opacity: 0, y: 12 }}
                animate={{ pathLength: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              />
              {/* Wok long handle */}
              <motion.path
                d="M188 86 L232 62"
                stroke="#FFFFFF"
                strokeWidth="7"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.25, duration: 0.45, ease: 'easeOut' }}
              />
              {/* Helper handle */}
              <motion.path
                d="M68 86 C56 85, 52 79, 57 74"
                stroke="#FFFFFF"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
              />

              <defs>
                <linearGradient id="wokFlameGrad" x1="130" y1="84" x2="130" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#C8102E" />
                  <stop offset="55%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#FACC15" />
                </linearGradient>
              </defs>
            </motion.svg>

            {/* Brand Title Reveal */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.55 }}
              className="text-center -mt-3 px-4"
            >
              <div className="flex items-baseline justify-center">
                <span className="font-display text-5xl sm:text-7xl tracking-[0.12em] text-white">
                  THAI<span className="text-[#FACC15]">ZEN</span>
                </span>
              </div>
              <p className="mt-2 font-serif-editorial italic text-base sm:text-lg text-white/85 tracking-wide">
                Authentic Taste, Unforgettable Moments
              </p>
              <p className="mt-1 text-[10px] tracking-[0.34em] text-white/45 uppercase font-semibold">
                HALAL CHINESE &amp; THAI KITCHEN
              </p>
            </motion.div>

            {/* Progress bar */}
            <div className="mt-8 w-44 h-[2px] bg-white/15 rounded-full overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full bg-gradient-to-r from-[#C8102E] via-[#F97316] to-[#FACC15]"
              />
            </div>
            <p className="mt-3 text-[10px] tracking-[0.24em] text-white/40 uppercase">
              Firing up the wok · Tap to skip
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
