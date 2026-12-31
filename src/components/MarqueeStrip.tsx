import React from 'react';

interface MarqueeStripProps {
  items?: string[];
  variant?: 'crimson' | 'dark' | 'gold';
  reverse?: boolean;
}

const DEFAULT_ITEMS = [
  'THAIZEN — AUTHENTIC TASTE, UNFORGETTABLE MOMENTS',
  '100% HALAL CHINESE & THAI KITCHEN',
  'THAI THICK SOUP & CASHEW NUT SALAD',
  'CHICKEN & PRAWN FRIED RICE',
  'CRISPY CHINESE FRIED CHICKEN',
  'SIZZLING BEEF CHILI ONION',
  'INSTANT bKash CHECKOUT',
];

export const MarqueeStrip: React.FC<MarqueeStripProps> = ({
  items = DEFAULT_ITEMS,
  variant = 'crimson',
  reverse = false,
}) => {
  const styles = {
    crimson: 'bg-[#9E0B22] text-white border-y border-white/15',
    dark: 'bg-[#120A0C] text-white/90 border-y border-white/10',
    gold: 'bg-[#FACC15] text-[#140A0C] border-y border-black/10',
  }[variant];

  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className={`w-full overflow-hidden py-2.5 select-none ${styles}`}>
      <div className={reverse ? 'animate-marquee-reverse' : 'animate-marquee'}>
        {repeated.map((text, idx) => (
          <div key={idx} className="flex items-center shrink-0">
            <span className="font-condensed text-sm sm:text-base tracking-[0.18em] uppercase px-5">
              {text}
            </span>
            <span className="text-[10px] opacity-60">✦</span>
          </div>
        ))}
      </div>
    </div>
  );
};
