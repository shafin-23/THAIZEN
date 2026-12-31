import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Minus,
  Trash2,
  Flame,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CuisineType, MenuCategory } from '../types';

const CATEGORIES: { id: MenuCategory | 'All'; label: string; thumb: string }[] = [
  { id: 'All', label: 'All Dishes', thumb: '/images/dish-tomyum.webp' },
  { id: 'Soups & Starters', label: 'Soups & Momos', thumb: '/images/dish-xiaolongbao.webp' },
  { id: 'Salads & Sizzlers', label: 'Cashew Salad & Sizzlers', thumb: '/images/dish-kungpao.webp' },
  { id: 'Fried Rice & Chowmein', label: 'Fried Rice & Noodles', thumb: '/images/dish-friedrice.webp' },
  { id: 'Curries & Wok Mains', label: 'Fried Chicken & Curries', thumb: '/images/dish-friedchicken.webp' },
  { id: 'Drinks & Mocktails', label: 'Thai Tea & Mocktails', thumb: '/images/drink-thaitea.webp' },
];

// Radial placement coordinates (%) for up to 6 dishes sitting on the live circular dining table
const PLATE_SLOTS = [
  { x: 50, y: 24 },
  { x: 75, y: 40 },
  { x: 73, y: 69 },
  { x: 27, y: 69 },
  { x: 25, y: 40 },
  { x: 50, y: 53 },
];

export const SetYourTable: React.FC = () => {
  const {
    menuItems,
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    formatPrice,
    formatBDT,
    subtotalBDT,
    vatBDT,
    totalBDT,
    settings,
    currency,
    setIsCheckoutOpen,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory | 'All'>('All');
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineType | 'All'>('All');

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (!item.available) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedCuisine !== 'All' && item.cuisine !== selectedCuisine) return false;
      return true;
    });
  }, [menuItems, selectedCategory, selectedCuisine]);

  const getQty = (id: string) => cart.find((c) => c.id === id)?.quantity || 0;
  const visiblePlates = cart.slice(0, 6);

  return (
    <section
      id="build-table"
      className="relative py-16 sm:py-24 bg-[#F7F3EE] text-[#171112] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.26em] text-[#C8102E] mb-2">
              <UtensilsCrossed className="w-3.5 h-3.5" /> Interactive Order Builder
            </span>
            <h2 className="font-display text-5xl sm:text-6xl uppercase tracking-tight leading-[0.95] text-[#171112]">
              SET YOUR OWN <span className="text-[#C8102E]">TABLE</span>
            </h2>
          </div>

          {/* Cuisine Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            {(['All', 'Chinese', 'Thai', 'Fusion'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCuisine(c)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  selectedCuisine === c
                    ? 'bg-[#C8102E] text-white shadow-md'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:border-[#C8102E]'
                }`}
              >
                {c === 'All' ? 'All Cuisines' : c}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column Interactive Workspace (Matches video 00:13 - 00:16!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: LIVE INTERACTIVE CIRCULAR TABLE */}
          <div className="lg:col-span-4 flex flex-col items-center">
            <div className="relative w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] rounded-full bg-gradient-to-br from-white via-[#FAF7F3] to-[#EBE4DB] border-[10px] border-white shadow-[0_24px_60px_rgba(20,10,12,0.14)] flex items-center justify-center">
              {/* Subtle crimson inner ring */}
              <div className="absolute inset-5 rounded-full border border-dashed border-[#C8102E]/25 pointer-events-none" />

              {cart.length === 0 ? (
                <div className="text-center px-8">
                  <Sparkles className="w-8 h-8 text-[#C8102E]/50 mx-auto mb-2" />
                  <p className="font-display text-2xl text-neutral-400 uppercase">
                    Empty Table
                  </p>
                  <p className="text-xs text-neutral-500 mt-1">
                    Tap <span className="font-bold text-[#C8102E]">+</span> on any Chinese or Thai dish to place it here!
                  </p>
                </div>
              ) : (
                <AnimatePresence>
                  {visiblePlates.map((item, idx) => {
                    const slot = PLATE_SLOTS[idx % PLATE_SLOTS.length];
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ scale: 0, rotate: -45, opacity: 0 }}
                        animate={{ scale: 1, rotate: 0, opacity: 1 }}
                        exit={{ scale: 0, rotate: 35, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                        style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 group"
                      >
                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-white p-1 shadow-xl border-2 border-[#C8102E]/20">
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-cover rounded-full"
                          />
                          <span className="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#C8102E] text-white text-[11px] font-extrabold flex items-center justify-center shadow">
                            ×{item.quantity}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}

              {cart.length > 6 && (
                <div className="absolute bottom-4 px-3 py-1 rounded-full bg-[#171112] text-white text-[11px] font-bold shadow-lg">
                  +{cart.length - 6} more dishes
                </div>
              )}
            </div>

            <p className="mt-4 text-xs text-neutral-500 font-medium text-center">
              Live Table Preview · Dishes appear on your Lazy Susan as you order
            </p>
          </div>

          {/* CENTER: SCROLLABLE MENU PICKER */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-neutral-200/80 shadow-sm p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-neutral-100">
              <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-500">
                {selectedCategory === 'All' ? 'Full Menu' : selectedCategory} ({filteredMenu.length})
              </span>
              <span className="text-[11px] font-semibold text-[#C8102E]">
                Tap + to add to table
              </span>
            </div>

            <div className="space-y-3 max-h-[430px] overflow-y-auto pr-1">
              {filteredMenu.map((item) => {
                const qty = getQty(item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex items-center gap-3.5 p-2.5 rounded-2xl border transition-all ${
                      qty > 0
                        ? 'bg-[#FFF5F6] border-[#C8102E]/40 shadow-sm'
                        : 'bg-[#FAF8F6] border-transparent hover:border-neutral-200'
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      width={64}
                      height={64}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover bg-white shadow shrink-0 border border-neutral-100"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-bold text-sm text-[#171112] truncate">
                          {item.name}
                        </h3>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                            item.cuisine === 'Thai'
                              ? 'bg-emerald-100 text-emerald-800'
                              : item.cuisine === 'Chinese'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {item.cuisine}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-extrabold text-sm text-[#C8102E]">
                          {formatPrice(item.priceBDT)}
                        </span>
                        {item.spiceLevel > 0 && (
                          <span className="inline-flex items-center">
                            {Array.from({ length: item.spiceLevel }).map((_, i) => (
                              <Flame key={i} className="w-3 h-3 text-orange-500 fill-orange-500" />
                            ))}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Add / Stepper */}
                    <div className="shrink-0">
                      {qty === 0 ? (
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
                          aria-label={`Add ${item.name}`}
                          className="w-9 h-9 rounded-full bg-[#C8102E] hover:bg-[#9B0B23] text-white flex items-center justify-center shadow-md active:scale-90 transition-all cursor-pointer"
                        >
                          <Plus className="w-4 h-4 stroke-[2.8]" />
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-white border border-[#C8102E]/30 rounded-full p-1 shadow-sm">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center text-[#171112] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-extrabold w-4 text-center">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label="Increase quantity"
                            className="w-6 h-6 rounded-full bg-[#C8102E] text-white flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: LIVE "YOUR TABLE" RECEIPT CARD (Matches video!) */}
          <div className="lg:col-span-3">
            <div className="rounded-3xl overflow-hidden shadow-xl border border-[#C8102E]/20 bg-white sticky top-24">
              {/* Branded Crimson Header */}
              <div className="bg-gradient-to-r from-[#C8102E] to-[#E11D48] px-5 py-4 text-white flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/80 block">
                    Live Order Bill
                  </span>
                  <h3 className="font-display text-2xl tracking-wider leading-none mt-0.5">
                    YOUR TABLE
                  </h3>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>

              {/* Line Items */}
              <div className="p-4 sm:p-5">
                {cart.length === 0 ? (
                  <p className="text-xs text-neutral-500 text-center py-8">
                    No items added yet. Pick your favorites from the menu!
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[240px] overflow-y-auto pr-1">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-2 text-xs pb-2.5 border-b border-dashed border-neutral-200"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#171112] truncate">{item.name}</p>
                          <p className="text-neutral-500">
                            {item.quantity} × {formatPrice(item.priceBDT)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-extrabold text-[#171112]">
                            {formatPrice(item.priceBDT * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-neutral-400 hover:text-[#C8102E] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Totals */}
                <div className="mt-4 pt-3 border-t border-neutral-200 space-y-1.5 text-xs">
                  <div className="flex justify-between text-neutral-600">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatPrice(subtotalBDT)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600">
                    <span>VAT ({settings.vatPercent}%)</span>
                    <span className="font-semibold">{formatPrice(vatBDT)}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-neutral-200">
                    <span className="font-extrabold uppercase tracking-wider text-neutral-800">
                      Total
                    </span>
                    <div className="text-right">
                      <span className="font-display text-3xl text-[#C8102E] block leading-none">
                        {formatPrice(totalBDT)}
                      </span>
                      {currency.code !== 'BDT' && (
                        <span className="text-[10px] font-semibold text-neutral-500">
                          ≈ {formatBDT(totalBDT)} for bKash
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Checkout CTA */}
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => setIsCheckoutOpen(true)}
                  className="mt-5 w-full py-3.5 px-4 rounded-2xl bg-[#171112] hover:bg-[#C8102E] disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
                >
                  <span>Pay with bKash</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className="mt-2 text-[10px] text-center text-neutral-400">
                  Instant WhatsApp &amp; Email order confirmation
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM CATEGORY ICON DOCK (Matches the video's bottom dish tabs!) */}
        <div className="mt-8 bg-white rounded-2xl border border-neutral-200 p-2.5 shadow-sm overflow-x-auto no-scrollbar">
          <div className="flex items-center justify-start sm:justify-center gap-2 min-w-max">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C8102E] text-white shadow-md'
                      : 'bg-neutral-50 hover:bg-neutral-100 text-neutral-700'
                  }`}
                >
                  <img
                    src={cat.thumb}
                    alt={cat.label}
                    loading="lazy"
                    className="w-7 h-7 rounded-full object-cover border border-white/70"
                  />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
