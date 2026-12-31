import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Plus, Users, CheckCircle2 } from 'lucide-react';
import { FEAST_PACKS } from '../data/menuData';
import { useApp } from '../context/AppContext';

export const FeastCombos: React.FC = () => {
  const { formatPrice, addToCart } = useApp();

  return (
    <section id="feasts" className="relative bg-[#0B0708] text-white py-20 sm:py-28 overflow-hidden">
      {/* Dramatic Atmospheric Wok Fire Backdrop */}
      <div className="absolute top-0 inset-x-0 h-[440px] pointer-events-none overflow-hidden">
        <img
          src="/images/feast-wok.webp"
          alt="Wok fire cooking"
          loading="lazy"
          className="w-full h-full object-cover opacity-35 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0708]/70 via-[#0B0708]/75 to-[#0B0708]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0708] via-transparent to-[#0B0708]/80" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        {/* Editorial Heading (Matches video 00:17!) */}
        <div className="max-w-2xl mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8102E]/25 border border-[#C8102E]/40 text-[#FACC15] text-xs font-bold uppercase tracking-widest mb-4">
            <Flame className="w-3.5 h-3.5 fill-[#FACC15]" />
            Curated Chef Feasts
          </div>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.94] tracking-wide">
            CLEAN FLAVOURS,{' '}
            <span className="text-[#FACC15]">FIERCE FIRE,</span>{' '}
            HONEST INGREDIENTS
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/70 max-w-xl leading-relaxed">
            Built for sharing across the table. From hand-folded Shanghainese dim sum towers to
            Bangkok night market spreads — save up to 18% with our chef-curated feast boxes.
          </p>
        </div>

        {/* 4 Feast Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEAST_PACKS.map((pack, idx) => (
            <motion.article
              key={pack.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.08, duration: 0.45 }}
              className="group bg-[#161012] rounded-3xl overflow-hidden border border-white/10 hover:border-[#C8102E]/70 transition-all duration-300 flex flex-col shadow-2xl"
            >
              {/* Photo */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={pack.image}
                  alt={pack.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#161012] via-transparent to-black/30" />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-full bg-[#FACC15] text-[#140A0C] text-[10px] font-extrabold uppercase tracking-wider shadow">
                    {pack.tag}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                    {pack.cuisine}
                  </span>
                </div>
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 text-white/90 text-[10px] font-bold">
                  <Users className="w-3 h-3 text-[#FACC15]" /> {pack.serves}
                </span>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-2xl tracking-wide text-white leading-tight">
                    {pack.name}
                  </h3>
                  <p className="text-xs text-white/60 mt-1">{pack.subtitle}</p>

                  <ul className="mt-4 space-y-1.5">
                    {pack.includes.map((inc) => (
                      <li
                        key={inc}
                        className="flex items-center gap-2 text-[11px] text-white/80"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C8102E] shrink-0" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Price & Add Button */}
                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-white/40 line-through block">
                      {formatPrice(pack.originalPriceBDT)}
                    </span>
                    <span className="font-display text-2xl text-[#FACC15]">
                      {formatPrice(pack.priceBDT)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({
                        id: pack.id,
                        name: pack.name,
                        image: pack.image,
                        priceBDT: pack.priceBDT,
                        category: 'Feast Pack',
                        cuisine: pack.cuisine,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C8102E] hover:bg-white hover:text-[#C8102E] text-white text-xs font-extrabold uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3]" /> Add
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
