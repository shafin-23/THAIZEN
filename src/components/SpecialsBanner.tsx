import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

const MOOD_SLIDES = [
  {
    id: 'mood-1',
    eyebrow: 'Dhaka’s #1 Soup',
    headline: 'THAI THICK SOUP',
    tag: 'PRAWN & CHICKEN · LEMONGRASS · CRISPY WONTONS',
    dishId: 'thai-thick-soup',
    priceBDT: 480,
    image: '/images/dish-tomyum.webp',
  },
  {
    id: 'mood-2',
    eyebrow: 'Crowd Favorite',
    headline: 'THAI CASHEW NUT SALAD',
    tag: 'CRISPY CHICKEN · ROASTED CASHEWS · SWEET CHILI LIME',
    dishId: 'thai-cashew-salad',
    priceBDT: 560,
    image: '/images/dish-kungpao.webp',
  },
  {
    id: 'mood-3',
    eyebrow: 'Golden & Juicy',
    headline: 'CRISPY CHINESE FRIED CHICKEN',
    tag: '6 PCS · FIVE-SPICE MARINATED · SWEET CHILI DIP',
    dishId: 'crispy-chinese-chicken',
    priceBDT: 520,
    image: '/images/dish-friedchicken.webp',
  },
  {
    id: 'mood-4',
    eyebrow: 'Smoky Wok Classic',
    headline: 'CHICKEN & PRAWN FRIED RICE',
    tag: 'WOK-TOSSED · EGG & TIGER PRAWNS · FAMILY FAVORITE',
    dishId: 'special-fried-rice',
    priceBDT: 440,
    image: '/images/dish-friedrice.webp',
  },
];

export const SpecialsBanner: React.FC = () => {
  const { formatPrice, addToCart } = useApp();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % MOOD_SLIDES.length);
    }, 3800);
    return () => clearInterval(id);
  }, []);

  const active = MOOD_SLIDES[index];

  return (
    <section className="relative pt-16 sm:pt-24 pb-0 bg-[#F7F3EE] overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Sleek Crimson Floating Showcase Card (Matches video 00:28 - 00:31!) */}
        <div className="relative rounded-[2.2rem] bg-gradient-to-br from-[#C8102E] via-[#B40D27] to-[#8C081D] text-white p-7 sm:p-12 shadow-[0_30px_80px_rgba(200,16,46,0.32)] overflow-hidden">
          {/* Decorative glow */}
          <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#FACC15]/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 items-center gap-8">
            {/* Left Animated Typography */}
            <div className="md:col-span-7">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 text-[#FACC15] text-[10px] font-extrabold uppercase tracking-[0.25em] mb-4">
                <Sparkles className="w-3 h-3" /> Tonight’s Highlight
              </span>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="font-serif-editorial italic text-2xl sm:text-3xl text-[#FACC15]">
                    {active.eyebrow}
                  </p>
                  <h3 className="mt-1 font-display text-4xl sm:text-6xl uppercase leading-[0.94] tracking-wide">
                    {active.headline}
                  </h3>
                  <p className="mt-3 text-xs font-bold tracking-[0.22em] text-white/75 uppercase">
                    {active.tag}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <span className="font-display text-3xl text-white">
                      {formatPrice(active.priceBDT)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: active.dishId,
                          name: active.headline,
                          image: active.image,
                          priceBDT: active.priceBDT,
                          category: 'Chef Special',
                        })
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#FACC15] text-[#140A0C] font-extrabold text-xs uppercase tracking-wider shadow-lg transition-all cursor-pointer"
                    >
                      Order Special <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Progress Pills */}
              <div className="mt-7 flex items-center gap-2">
                {MOOD_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Show ${s.headline}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === index ? 'w-10 bg-[#FACC15]' : 'w-2.5 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Right Rotating Plate Visual */}
            <div className="md:col-span-5 flex justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ scale: 0.78, rotate: -30, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.78, rotate: 30, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 120, damping: 16 }}
                  className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full p-2.5 bg-white/15 backdrop-blur-sm shadow-2xl"
                >
                  <img
                    src={active.image}
                    alt={active.headline}
                    loading="lazy"
                    className="w-full h-full object-cover rounded-full border-4 border-white shadow-xl"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom "EVERY NIGHT HAS A MOOD" Bold Banner (Matches video 00:28!) */}
      <div className="mt-12 bg-[#C8102E] py-4 border-y border-white/15">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-white">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#FACC15]">
            AT THAIZEN THIS WEEK
          </span>
          <span className="font-display text-3xl sm:text-4xl uppercase tracking-wider text-center">
            EVERY NIGHT HAS A MOOD.
          </span>
          <a
            href="#book-table"
            className="text-xs font-extrabold uppercase tracking-wider underline underline-offset-4 hover:text-[#FACC15]"
          >
            Reserve Tonight →
          </a>
        </div>
      </div>
    </section>
  );
};
