import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Sparkles, Coffee, CupSoda } from 'lucide-react';
import { DRINKS_SHOWCASE } from '../data/menuData';
import { useApp } from '../context/AppContext';

export const DrinksShowcase: React.FC = () => {
  const { formatPrice, addToCart } = useApp();
  const [filter, setFilter] = useState<'All' | 'Mocktail & Tea' | 'Coffee'>('All');

  const visibleDrinks =
    filter === 'All'
      ? DRINKS_SHOWCASE
      : DRINKS_SHOWCASE.filter((d) => d.drinkType === filter);

  return (
    <section
      id="drinks"
      className="relative py-20 sm:py-28 bg-[#FAF7F2] text-[#171112] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Bold Oversized Headline + Filter Pills */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.28em] text-[#C8102E]">
              <Sparkles className="w-3.5 h-3.5" /> 100% Halal Mocktails, Thai Tea &amp; Barista Coffee
            </span>
            <h2 className="mt-2 font-display text-6xl sm:text-7xl lg:text-8xl uppercase leading-[0.88] text-[#C8102E]">
              WILDLY
              <br />
              <span className="text-[#171112]">DELICIOUS.</span>
            </h2>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4">
            <p className="text-sm text-neutral-600 max-w-sm lg:text-right">
              Zero-proof Chili Mango Coolers, chilled Lychee Mojitos, Chiang Mai Thai Iced Tea, and
              freshly pulled Arabica Iced Lattes &amp; Cold Coffee.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'All', label: 'All Drinks (8)', icon: Sparkles },
                  { id: 'Mocktail & Tea', label: 'Mocktails & Thai Tea', icon: CupSoda },
                  { id: 'Coffee', label: 'Barista Coffee', icon: Coffee },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      active
                        ? 'bg-[#C8102E] text-white shadow-md'
                        : 'bg-white text-neutral-700 border border-neutral-200 hover:border-[#C8102E]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tilted Editorial Numbered Drink & Coffee Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {visibleDrinks.map((drink, idx) => {
            const tilt = idx % 2 === 0 ? '-1.2deg' : '1.2deg';
            return (
              <motion.div
                key={drink.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -8, rotate: 0 }}
                transition={{ duration: 0.35 }}
                style={{ rotate: tilt }}
                className="group relative rounded-[1.8rem] overflow-hidden bg-[#140B0D] text-white shadow-2xl border border-black/10 aspect-[3/4.1] flex flex-col justify-between p-5"
              >
                <img
                  src={drink.image}
                  alt={drink.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/35" />

                {/* Top Badge & Index */}
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-full backdrop-blur-md text-[10px] font-bold uppercase tracking-wider ${
                      drink.drinkType === 'Coffee'
                        ? 'bg-amber-950/80 text-[#FACC15] border border-[#FACC15]/30'
                        : 'bg-black/55 text-white/90'
                    }`}
                  >
                    {drink.drinkType === 'Coffee' ? '☕ Coffee' : drink.cuisine}
                  </span>
                  <span className="font-display text-4xl text-[#FACC15] drop-shadow">
                    {drink.number}
                  </span>
                </div>

                {/* Bottom Details */}
                <div className="relative z-10">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#FACC15]">
                    {drink.subtitle}
                  </span>
                  <h3 className="font-display text-3xl uppercase tracking-wide leading-none mt-1">
                    {drink.name}
                  </h3>
                  <p className="mt-2 text-xs text-white/75 line-clamp-2">{drink.notes}</p>

                  <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between">
                    <span className="font-display text-2xl text-white">
                      {formatPrice(drink.priceBDT)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          id: drink.id,
                          name: drink.name,
                          image: drink.image,
                          priceBDT: drink.priceBDT,
                          category: 'Drinks & Mocktails',
                          cuisine: drink.cuisine,
                        })
                      }
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#C8102E] hover:bg-[#FACC15] hover:text-[#140A0C] text-white text-[11px] font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[3]" /> Add
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
