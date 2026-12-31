import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GALLERY_PANELS } from '../data/menuData';

export const DiningAccordion: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section className="py-20 sm:py-24 bg-[#FAF7F2] text-[#171112]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Heading (Matches video 00:19!) */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs font-extrabold uppercase tracking-[0.28em] text-[#C8102E]">
            Authentic Taste, Unforgettable Moments
          </span>
          <h2 className="mt-2 font-display text-5xl sm:text-6xl uppercase tracking-wide text-[#C8102E]">
            DINING AT THAIZEN
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            Hover or tap any slice to step inside our Chinese &amp; Thai kitchen, fire pit, and velvet lantern dining room.
          </p>
        </div>

        {/* Desktop Expanding Horizontal Slice Accordion */}
        <div className="hidden md:flex gap-3 h-[470px] w-full">
          {GALLERY_PANELS.map((panel, idx) => {
            const isActive = idx === activeIdx;
            return (
              <motion.div
                key={panel.id}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
                animate={{ flexGrow: isActive ? 4.4 : 0.85 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative rounded-3xl overflow-hidden cursor-pointer shadow-xl group min-w-[68px]"
                style={{ flexBasis: 0 }}
              >
                <img
                  src={panel.image}
                  alt={panel.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 transition-opacity duration-300 ${
                    isActive
                      ? 'bg-gradient-to-t from-black/85 via-black/25 to-transparent'
                      : 'bg-black/45 hover:bg-black/30'
                  }`}
                />

                {/* Vertical Rotated Label when Collapsed */}
                {!isActive && (
                  <div className="absolute inset-0 flex items-center justify-center p-2">
                    <span className="font-condensed text-lg tracking-[0.22em] text-white/90 uppercase whitespace-nowrap -rotate-90">
                      {panel.title}
                    </span>
                  </div>
                )}

                {/* Rich Overlay when Expanded */}
                {isActive && (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.14, duration: 0.3 }}
                    className="absolute bottom-0 inset-x-0 p-7 text-white"
                  >
                    <span className="inline-block px-3 py-1 rounded-full bg-[#C8102E] text-[10px] font-extrabold uppercase tracking-widest mb-2.5">
                      {panel.tag}
                    </span>
                    <h3 className="font-display text-4xl uppercase tracking-wide">
                      {panel.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-white/85 max-w-md">{panel.caption}</p>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Mobile Interactive Vertical Card Accordion */}
        <div className="md:hidden space-y-3">
          {GALLERY_PANELS.map((panel, idx) => {
            const isActive = idx === activeIdx;
            return (
              <div
                key={panel.id}
                onClick={() => setActiveIdx(idx)}
                className={`relative rounded-2xl overflow-hidden transition-all duration-400 cursor-pointer shadow-md ${
                  isActive ? 'h-64' : 'h-20'
                }`}
              >
                <img
                  src={panel.image}
                  alt={panel.title}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
                <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-2xl tracking-wide">{panel.title}</h3>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#C8102E]">
                      {panel.tag}
                    </span>
                  </div>
                  {isActive && (
                    <p className="mt-1 text-xs text-white/85 leading-relaxed">{panel.caption}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
