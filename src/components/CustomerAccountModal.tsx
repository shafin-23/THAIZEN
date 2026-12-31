import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  PackageSearch,
  User,
  CheckCircle2,
  Clock,
  Flame,
  Truck,
  RotateCcw,
  CalendarDays,
  LogOut,
  Save,
  Sparkles,
  Search,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  subscribeOrders,
  subscribeReservations,
  updateReservationStatus,
} from '../services/database';
import { OrderRecord, OrderStatus, ReservationRecord } from '../types';

const STATUS_STEPS: { key: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'Pending Verification', label: 'bKash Verify', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'Preparing', label: 'Cooking', icon: Flame },
  { key: 'Out for Delivery', label: 'On The Way', icon: Truck },
  { key: 'Completed', label: 'Delivered', icon: CheckCircle2 },
];

function getStepIndex(status: OrderStatus): number {
  const idx = STATUS_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

export const CustomerAccountModal: React.FC = () => {
  const {
    isAccountOpen,
    setIsAccountOpen,
    accountDefaultTab,
    trackedOrderCode,
    setTrackedOrderCode,
    customer,
    signInCustomerEmail,
    signUpCustomerEmail,
    signInCustomerGoogle,
    updateCustomerProfile,
    signOutCustomer,
    formatPrice,
    formatBDT,
    replaceCartWithItems,
    setIsCheckoutOpen,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'track' | 'account'>(accountDefaultTab);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);

  // Auth form fields
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Profile edit
  const [profilePhone, setProfilePhone] = useState('');
  const [profileAddress, setProfileAddress] = useState('');

  useEffect(() => {
    setTab(accountDefaultTab);
  }, [accountDefaultTab, isAccountOpen]);

  useEffect(() => {
    if (!isAccountOpen) return;
    const u1 = subscribeOrders(setOrders);
    const u2 = subscribeReservations(setReservations);
    return () => {
      u1();
      u2();
    };
  }, [isAccountOpen]);

  useEffect(() => {
    if (customer) {
      setProfilePhone(customer.phone || '');
      setProfileAddress(customer.address || '');
    }
  }, [customer]);

  // Orders matching track query (Order ID or Phone) or customer
  const matchedTrackOrders = useMemo(() => {
    const q = trackedOrderCode.trim().toLowerCase();
    if (q) {
      return orders.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerPhone.replace(/[^\d]/g, '').includes(q.replace(/[^\d]/g, '')) ||
          o.bkashTrxId.toLowerCase().includes(q)
      );
    }
    if (customer) {
      const cleanPhone = customer.phone.replace(/[^\d]/g, '');
      const mine = orders.filter(
        (o) =>
          o.customerEmail.toLowerCase() === customer.email.toLowerCase() ||
          (cleanPhone && o.customerPhone.replace(/[^\d]/g, '') === cleanPhone)
      );
      if (mine.length > 0) return mine;
    }
    return orders.slice(0, 2);
  }, [orders, trackedOrderCode, customer]);

  const myReservations = useMemo(() => {
    if (!customer) return [];
    const cleanPhone = customer.phone.replace(/[^\d]/g, '');
    return reservations.filter(
      (r) =>
        r.guestEmail.toLowerCase() === customer.email.toLowerCase() ||
        (cleanPhone && r.guestPhone.replace(/[^\d]/g, '') === cleanPhone)
    );
  }, [reservations, customer]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authMode === 'login') {
        await signInCustomerEmail(emailInput.trim(), passwordInput);
      } else {
        await signUpCustomerEmail(
          nameInput.trim() || 'Guest',
          emailInput.trim(),
          passwordInput,
          phoneInput.trim()
        );
      }
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed. Please check credentials.');
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isAccountOpen && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAccountOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 18 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#140B0D] text-white border border-white/15 shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#140B0D]/95 backdrop-blur-xl border-b border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#FACC15]">
                  Guest-Friendly · Optional Account
                </span>
                <h3 className="font-display text-2xl sm:text-3xl tracking-wide">
                  TRACK ORDER &amp; MY ACCOUNT
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAccountOpen(false)}
                aria-label="Close Account Modal"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#C8102E] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-6 pt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setTab('track')}
                className={`flex-1 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  tab === 'track'
                    ? 'bg-[#C8102E] text-white shadow-lg'
                    : 'bg-white/6 text-white/70 hover:text-white'
                }`}
              >
                <PackageSearch className="w-4 h-4" /> Live Order Tracker
              </button>
              <button
                type="button"
                onClick={() => setTab('account')}
                className={`flex-1 py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  tab === 'account'
                    ? 'bg-[#C8102E] text-white shadow-lg'
                    : 'bg-white/6 text-white/70 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />{' '}
                {customer ? `${customer.name.split(' ')[0]}'s Account` : 'Sign In (Optional)'}
              </button>
            </div>

            <div className="p-6">
              {/* TAB 1: LIVE ORDER TRACKER (Works without login!) */}
              {tab === 'track' && (
                <div className="space-y-5">
                  <div className="relative">
                    <Search className="w-4 h-4 text-white/45 absolute left-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={trackedOrderCode}
                      onChange={(e) => setTrackedOrderCode(e.target.value)}
                      placeholder="Search by Order ID (e.g. THZ-8491), Phone, or bKash TrxID..."
                      className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm text-white placeholder:text-white/40"
                    />
                  </div>

                  {matchedTrackOrders.length === 0 ? (
                    <div className="rounded-2xl bg-white/5 border border-white/10 p-8 text-center text-sm text-white/60">
                      {trackedOrderCode.trim()
                        ? `No order found for “${trackedOrderCode}”. Double-check your Order ID or phone number.`
                        : 'No orders placed yet! Add dishes to your table and place an order to track it live here.'}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {matchedTrackOrders.map((ord) => {
                        const stepIdx = getStepIndex(ord.status);
                        const isCancelled = ord.status === 'Cancelled';
                        return (
                          <div
                            key={ord.id}
                            className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-display text-2xl text-white">
                                  {ord.orderNumber}
                                </span>
                                <span className="ml-2 text-xs text-white/60">
                                  {ord.customerName} · {ord.orderType}
                                </span>
                              </div>
                              <span
                                className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                  isCancelled
                                    ? 'bg-red-500/20 text-red-300'
                                    : ord.paymentVerified
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-[#E2136E]/25 text-[#ff70ae]'
                                }`}
                              >
                                {ord.status}
                              </span>
                            </div>

                            {/* 5-Step Progress Tracker */}
                            {!isCancelled && (
                              <div className="grid grid-cols-5 gap-1.5 pt-1">
                                {STATUS_STEPS.map((st, idx) => {
                                  const Icon = st.icon;
                                  const done = idx <= stepIdx;
                                  return (
                                    <div key={st.key} className="flex flex-col items-center text-center">
                                      <div
                                        className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                                          done
                                            ? 'bg-[#C8102E] border-[#FACC15] text-white shadow'
                                            : 'bg-white/5 border-white/15 text-white/35'
                                        }`}
                                      >
                                        <Icon className="w-3.5 h-3.5" />
                                      </div>
                                      <span
                                        className={`mt-1.5 text-[9px] sm:text-[10px] font-bold leading-tight ${
                                          done ? 'text-white' : 'text-white/40'
                                        }`}
                                      >
                                        {st.label}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Items + Reorder CTA */}
                            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                              <div className="text-xs text-white/75 space-y-0.5">
                                {ord.items.map((it, i) => (
                                  <span key={i} className="block">
                                    {it.quantity}× {it.name}
                                  </span>
                                ))}
                                <span className="text-[11px] text-[#FACC15] font-bold block mt-1">
                                  Total: {formatPrice(ord.totalBDT)} ({formatBDT(ord.totalBDT)}) ·{' '}
                                  {ord.paymentMethod === 'Cash (Dine-In)'
                                    ? 'Pay Cash at Restaurant'
                                    : `TrxID: ${ord.bkashTrxId}`}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  replaceCartWithItems(ord.items);
                                  setIsAccountOpen(false);
                                  setIsCheckoutOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-[#fde047] text-[#140A0C] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" /> 1-Click Reorder
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: OPTIONAL CUSTOMER ACCOUNT */}
              {tab === 'account' && (
                <div>
                  {!customer ? (
                    <div className="max-w-md mx-auto space-y-5">
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-xs text-white/75 leading-relaxed">
                        <strong className="text-[#FACC15]">Signing in is 100% optional!</strong> You
                        can always order or book as a guest. Sign in to auto-fill delivery details,
                        view past orders, 1-click reorder &amp; manage your table reservations.
                      </div>

                      <button
                        type="button"
                        onClick={() => signInCustomerGoogle()}
                        className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-neutral-100 text-[#140A0C] font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#C8102E]" />
                        <span>Continue with Google</span>
                      </button>

                      <div className="flex items-center gap-3 text-[10px] uppercase tracking-widest text-white/40">
                        <div className="flex-1 h-px bg-white/10" />
                        <span>or use email</span>
                        <div className="flex-1 h-px bg-white/10" />
                      </div>

                      <form onSubmit={handleAuthSubmit} className="space-y-3">
                        {authMode === 'signup' && (
                          <>
                            <input
                              type="text"
                              required
                              placeholder="Full Name *"
                              value={nameInput}
                              onChange={(e) => setNameInput(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/40 outline-none"
                            />
                            <input
                              type="tel"
                              required
                              placeholder="Phone / WhatsApp *"
                              value={phoneInput}
                              onChange={(e) => setPhoneInput(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/40 outline-none"
                            />
                          </>
                        )}
                        <input
                          type="email"
                          required
                          placeholder="Email Address *"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/40 outline-none"
                        />
                        <input
                          type="password"
                          required
                          minLength={6}
                          placeholder="Password (min 6 chars) *"
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-white/40 outline-none"
                        />

                        {authError && (
                          <p className="text-xs text-red-400 bg-red-500/10 rounded-xl p-2.5">
                            {authError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="w-full py-3 rounded-xl bg-[#C8102E] hover:bg-[#9B0B23] text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                        >
                          {authBusy
                            ? 'Please wait...'
                            : authMode === 'login'
                            ? 'Sign In with Email'
                            : 'Create Customer Account'}
                        </button>
                      </form>

                      <p className="text-center text-xs text-white/60">
                        {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                        <button
                          type="button"
                          onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                          className="text-[#FACC15] font-bold underline cursor-pointer"
                        >
                          {authMode === 'login' ? 'Sign Up' : 'Sign In'}
                        </button>
                      </p>
                    </div>
                  ) : (
                    /* SIGNED-IN CUSTOMER DASHBOARD */
                    <div className="space-y-6">
                      {/* Profile Header & Auto-Fill Info */}
                      <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">
                              Signed In · Auto-Fill Enabled
                            </span>
                            <h4 className="font-display text-3xl text-white">{customer.name}</h4>
                            <p className="text-xs text-white/60">{customer.email}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => signOutCustomer()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-bold cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" /> Sign Out
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="tel"
                            placeholder="Saved Phone / bKash"
                            value={profilePhone}
                            onChange={(e) => setProfilePhone(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-xs text-white outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Saved Delivery Address"
                            value={profileAddress}
                            onChange={(e) => setProfileAddress(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-xs text-white outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateCustomerProfile({
                              phone: profilePhone.trim(),
                              address: profileAddress.trim(),
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5 text-[#FACC15]" /> Save Auto-Fill Details
                        </button>
                      </div>

                      {/* My Upcoming Table Reservations */}
                      <div>
                        <h4 className="font-condensed text-xl tracking-wider uppercase text-[#FACC15] mb-3 flex items-center gap-2">
                          <CalendarDays className="w-4 h-4" /> My Table Reservations ({myReservations.length})
                        </h4>
                        {myReservations.length === 0 ? (
                          <p className="text-xs text-white/55 bg-white/5 rounded-xl p-4">
                            No table reservations linked to your email/phone yet.
                          </p>
                        ) : (
                          <div className="space-y-2.5">
                            {myReservations.map((res) => (
                              <div
                                key={res.id}
                                className="rounded-xl bg-white/5 border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                              >
                                <div>
                                  <span className="font-extrabold text-[#FACC15]">
                                    {res.bookingCode}
                                  </span>{' '}
                                  · <strong>{res.date}</strong> at <strong>{res.timeSlot}</strong> (
                                  {res.guests} Guests · {res.seatingZone})
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 font-bold text-[10px]">
                                    {res.status}
                                  </span>
                                  {res.status !== 'Cancelled' && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        updateReservationStatus(res.id, 'Cancelled');
                                        showToast(`Reservation ${res.bookingCode} cancelled`);
                                      }}
                                      className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 font-bold cursor-pointer"
                                    >
                                      <XCircle className="w-3.5 h-3.5" /> Cancel
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
