import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  MessageCircle,
  Mail,
  Sparkles,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  createReservation,
  SEATING_ZONE_CAPACITIES,
  subscribeReservations,
} from '../services/database';
import {
  buildReservationWhatsAppUrl,
  sendReservationEmailNotification,
} from '../services/notifications';
import { ReservationRecord } from '../types';

export const TIME_SLOTS = [
  '12:30 PM',
  '01:30 PM',
  '02:30 PM',
  '06:30 PM',
  '07:30 PM',
  '08:30 PM',
  '09:30 PM',
];

export const SEATING_ZONES = [
  { id: 'Lantern Courtyard', desc: 'Warm glowing silk lanterns & family dining', capacity: 16 },
  { id: 'Chef’s Wok Counter', desc: 'Front-row seats to live wok fire cooking', capacity: 8 },
  { id: 'Private Tatami Suite', desc: 'Intimate booth for families & VIP groups', capacity: 12 },
  { id: 'Skyline Terrace', desc: 'Breezy outdoor lounge dining under stars', capacity: 16 },
];

const OCCASIONS = ['Casual Dining', 'Date Night', 'Birthday Dinner', 'Anniversary', 'Business Lunch'];

export const BookTableSection: React.FC = () => {
  const { settings, customer, showToast } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState('07:30 PM');
  const [guests, setGuests] = useState(4);
  const [seatingZone, setSeatingZone] = useState(SEATING_ZONES[0].id);
  const [occasion, setOccasion] = useState('Date Night');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<ReservationRecord | null>(null);
  const [emailStatus, setEmailStatus] = useState<string>('');
  const [allReservations, setAllReservations] = useState<ReservationRecord[]>([]);

  useEffect(() => {
    return subscribeReservations(setAllReservations);
  }, []);

  // Auto-fill when signed-in customer opens page
  useEffect(() => {
    if (!customer) return;
    if (!guestName && customer.name) setGuestName(customer.name);
    if (!guestPhone && customer.phone) setGuestPhone(customer.phone);
    if (!guestEmail && customer.email) setGuestEmail(customer.email);
  }, [customer, guestName, guestPhone, guestEmail]);

  const blockedSet = useMemo(() => new Set(settings.blockedSlots || []), [settings.blockedSlots]);

  const getZoneAvailability = (targetDate: string, targetSlot: string, zoneId: string) => {
    const cap = SEATING_ZONE_CAPACITIES[zoneId] || 16;
    const blockKey = `${targetDate}|${targetSlot}|${zoneId}`;
    if (blockedSet.has(blockKey)) {
      return { capacity: cap, booked: cap, remaining: 0, isBlocked: true };
    }
    const booked = allReservations
      .filter(
        (r) =>
          r.status !== 'Cancelled' &&
          r.date === targetDate &&
          r.timeSlot === targetSlot &&
          r.seatingZone === zoneId
      )
      .reduce((sum, r) => sum + (Number(r.guests) || 0), 0);
    return {
      capacity: cap,
      booked,
      remaining: Math.max(0, cap - booked),
      isBlocked: false,
    };
  };

  const getSlotSummary = (targetSlot: string) => {
    const totalRemaining = SEATING_ZONES.reduce(
      (sum, z) => sum + getZoneAvailability(date, targetSlot, z.id).remaining,
      0
    );
    const hasZoneForParty = SEATING_ZONES.some(
      (z) => getZoneAvailability(date, targetSlot, z.id).remaining >= guests
    );
    return { totalRemaining, hasZoneForParty };
  };

  const currentZoneAvail = getZoneAvailability(date, timeSlot, seatingZone);
  const canBookCurrent = currentZoneAvail.remaining >= guests;

  // Suggest next available zone or slot when current is FULL
  const suggestedAlternative = useMemo(() => {
    if (canBookCurrent) return null;
    // First try another zone at the same time
    for (const z of SEATING_ZONES) {
      if (z.id === seatingZone) continue;
      if (getZoneAvailability(date, timeSlot, z.id).remaining >= guests) {
        return { type: 'zone' as const, timeSlot, seatingZone: z.id };
      }
    }
    // Otherwise try another time slot today
    for (const slot of TIME_SLOTS) {
      for (const z of SEATING_ZONES) {
        if (getZoneAvailability(date, slot, z.id).remaining >= guests) {
          return { type: 'slot' as const, timeSlot: slot, seatingZone: z.id };
        }
      }
    }
    return null;
  }, [canBookCurrent, date, timeSlot, seatingZone, guests, allReservations, blockedSet]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canBookCurrent) {
      showToast('Selected zone/slot is full for your party size. Please pick an available option.');
      return;
    }
    if (!guestName.trim() || !guestPhone.trim()) {
      showToast('Please enter your name and phone number');
      return;
    }

    setSubmitting(true);
    const code = `TBL-${Math.floor(1000 + Math.random() * 9000)}`;
    const record: ReservationRecord = {
      id: `res-${Date.now()}`,
      bookingCode: code,
      guestName: guestName.trim(),
      guestPhone: guestPhone.trim(),
      guestEmail: guestEmail.trim() || 'guest@thaizenkitchen.com',
      date,
      timeSlot,
      guests,
      seatingZone,
      occasion,
      specialRequest: specialRequest.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    try {
      await createReservation(record);
      const emailRes = await sendReservationEmailNotification(record, settings);
      setEmailStatus(emailRes.message);
      setConfirmedBooking(record);
      showToast(`Table reserved! Code: ${code}`);
    } catch {
      showToast('Could not complete reservation — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="book-table"
      className="relative py-20 sm:py-28 bg-[#FAF7F2] text-[#171112]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#C8102E] text-white text-[11px] font-extrabold uppercase tracking-[0.22em] shadow-md mb-3">
            Live Seat Availability
          </span>
          <h2 className="font-display text-5xl sm:text-6xl uppercase tracking-wide text-[#171112]">
            BOOK A <span className="text-[#C8102E]">TABLE</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-neutral-600">
            Real-time seat tracking per dining zone — instant confirmation &amp; automatic FULL protection.
          </p>
        </div>

        {/* Luxury Dark Split Card */}
        <div className="rounded-[2rem] overflow-hidden bg-[#160D0F] text-white shadow-[0_32px_90px_rgba(20,10,12,0.3)] border border-white/10 grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT EDITORIAL MOOD PANEL + LIVE SUMMARY */}
          <div className="lg:col-span-5 relative min-h-[320px] lg:min-h-[600px] flex flex-col justify-between p-6 sm:p-8 overflow-hidden">
            <img
              src="/images/booking-mood.webp"
              alt="Candlelit evening dining at THAIZEN"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12080A] via-[#12080A]/55 to-[#C8102E]/35" />

            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-[10px] font-bold uppercase tracking-widest text-[#FACC15]">
                <Sparkles className="w-3 h-3" /> Live Capacity Check
              </span>
              <h3 className="mt-4 font-display text-4xl uppercase leading-none">
                YOUR TABLE AWAITS
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-white/80 max-w-xs">
                {settings.address} · {settings.openingHours}
              </p>
            </div>

            {/* Live Selected Table Preview Ticket */}
            <div className="relative z-10 mt-6 rounded-2xl bg-black/65 backdrop-blur-xl border border-white/15 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#FACC15] font-bold">
                  Live Reservation Summary
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                    !canBookCurrent
                      ? 'bg-red-500/25 text-red-300'
                      : currentZoneAvail.remaining <= 5
                      ? 'bg-amber-500/25 text-amber-300'
                      : 'bg-emerald-500/25 text-emerald-300'
                  }`}
                >
                  {currentZoneAvail.remaining === 0
                    ? 'TABLE FULL'
                    : `${currentZoneAvail.remaining}/${currentZoneAvail.capacity} seats free`}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-white/50 block text-[10px] uppercase">Date</span>
                  <span className="font-bold text-white">{date}</span>
                </div>
                <div>
                  <span className="text-white/50 block text-[10px] uppercase">Time</span>
                  <span className="font-bold text-[#FACC15]">{timeSlot}</span>
                </div>
                <div>
                  <span className="text-white/50 block text-[10px] uppercase">Party Size</span>
                  <span className="font-bold text-white">{guests} Guests</span>
                </div>
                <div>
                  <span className="text-white/50 block text-[10px] uppercase">Zone</span>
                  <span className="font-bold text-white truncate block">{seatingZone}</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT INTERACTIVE FORM OR CONFIRMATION */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10">
            {confirmedBooking ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col justify-center items-center text-center py-6"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-9 h-9 text-emerald-400" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#FACC15]">
                  Booking Saved to Firebase
                </span>
                <h3 className="mt-2 font-display text-4xl uppercase">
                  TABLE RESERVED · {confirmedBooking.bookingCode}
                </h3>
                <p className="mt-2 text-sm text-white/75 max-w-md">
                  We have reserved a table for <strong>{confirmedBooking.guests} guests</strong> in{' '}
                  <strong>{confirmedBooking.seatingZone}</strong> on{' '}
                  <strong>{confirmedBooking.date}</strong> at{' '}
                  <strong>{confirmedBooking.timeSlot}</strong>.
                </p>

                {emailStatus && (
                  <p className="mt-3 text-[11px] text-white/55 inline-flex items-center gap-1.5 bg-white/5 px-3 py-1.5 rounded-full">
                    <Mail className="w-3.5 h-3.5 text-[#FACC15]" /> {emailStatus}
                  </p>
                )}

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={buildReservationWhatsAppUrl(confirmedBooking, settings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-[#081C0E] font-extrabold text-xs uppercase tracking-wider shadow-lg transition-transform active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Booking on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedBooking(null);
                      setSpecialRequest('');
                    }}
                    className="px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Book Another Table
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Date + Guests */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70 mb-2">
                      <Calendar className="w-3.5 h-3.5 text-[#FACC15]" /> Select Date
                    </label>
                    <input
                      type="date"
                      min={todayStr}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70 mb-2">
                      <Users className="w-3.5 h-3.5 text-[#FACC15]" /> Guests ({guests})
                    </label>
                    <div className="flex items-center gap-1.5">
                      {[2, 4, 6, 8, 10].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setGuests(num)}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                            guests === num
                              ? 'bg-[#C8102E] text-white shadow'
                              : 'bg-white/8 text-white/75 hover:bg-white/15'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Time Slots with Live Availability Indicators */}
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70 mb-2">
                    <Clock className="w-3.5 h-3.5 text-[#FACC15]" /> Preferred Time Slot
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const summary = getSlotSummary(slot);
                      const isFullAll = !summary.hasZoneForParty;
                      const active = timeSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#FACC15] text-[#140A0C] shadow-md'
                              : isFullAll
                              ? 'bg-red-500/15 text-red-300/70 border border-red-500/30 line-through'
                              : 'bg-white/8 text-white/80 hover:bg-white/15'
                          }`}
                        >
                          <span>{slot}</span>
                          {isFullAll && (
                            <span className="text-[9px] uppercase font-extrabold no-underline">
                              FULL
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Seating Zone with Live Remaining Seats / FULL Badge */}
                <div>
                  <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/70 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-[#FACC15]" /> Choose Seating Zone (Live Capacity)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SEATING_ZONES.map((z) => {
                      const avail = getZoneAvailability(date, timeSlot, z.id);
                      const isFull = avail.remaining === 0;
                      const tooSmall = !isFull && avail.remaining < guests;
                      const active = seatingZone === z.id;
                      return (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => setSeatingZone(z.id)}
                          className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                            isFull
                              ? active
                                ? 'bg-red-950/50 border-red-500 text-white/70'
                                : 'bg-red-950/25 border-red-500/30 text-white/55 hover:border-red-500/50'
                              : active
                              ? 'bg-[#C8102E]/25 border-[#C8102E] text-white'
                              : 'bg-white/5 border-white/10 text-white/75 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold">{z.id}</span>
                            {isFull ? (
                              <span className="px-2 py-0.5 rounded-full bg-red-500/25 text-red-300 text-[9px] font-extrabold uppercase">
                                TABLE FULL
                              </span>
                            ) : tooSmall ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-300 text-[9px] font-extrabold uppercase">
                                Only {avail.remaining} left
                              </span>
                            ) : avail.remaining <= 5 ? (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-300 text-[9px] font-extrabold uppercase">
                                Only {avail.remaining} left!
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-extrabold uppercase">
                                {avail.remaining}/{avail.capacity} free
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-white/60 block mt-0.5">{z.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live TABLE FULL Warning + Smart 1-Click Alternative Switch */}
                {!canBookCurrent && (
                  <div className="rounded-2xl bg-red-500/15 border border-red-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <p className="font-extrabold text-red-200">
                          {currentZoneAvail.remaining === 0
                            ? `${seatingZone} is FULL at ${timeSlot}!`
                            : `Only ${currentZoneAvail.remaining} seats left in ${seatingZone} (need ${guests}).`}
                        </p>
                        <p className="text-white/70 mt-0.5">
                          {suggestedAlternative
                            ? `Good news: ${suggestedAlternative.seatingZone} is open at ${suggestedAlternative.timeSlot}!`
                            : 'All zones are full for this date — please choose another date or call us on WhatsApp.'}
                        </p>
                      </div>
                    </div>
                    {suggestedAlternative && (
                      <button
                        type="button"
                        onClick={() => {
                          setTimeSlot(suggestedAlternative.timeSlot);
                          setSeatingZone(suggestedAlternative.seatingZone);
                        }}
                        className="shrink-0 inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#FACC15] text-[#140A0C] text-[11px] font-extrabold uppercase tracking-wider cursor-pointer"
                      >
                        Switch Now <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* Guest Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                    className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-xs sm:text-sm text-white placeholder:text-white/40"
                  />
                  <input
                    type="tel"
                    placeholder="Phone / WhatsApp *"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    required
                    className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-xs sm:text-sm text-white placeholder:text-white/40"
                  />
                  <input
                    type="email"
                    placeholder="Email (for receipt)"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-xs sm:text-sm text-white placeholder:text-white/40"
                  />
                </div>

                {/* Occasion + Notes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-[#241619] border border-white/15 focus:border-[#FACC15] outline-none text-xs sm:text-sm text-white"
                  >
                    {OCCASIONS.map((o) => (
                      <option key={o} value={o}>
                        Occasion: {o}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Special request (allergies, high chair...)"
                    value={specialRequest}
                    onChange={(e) => setSpecialRequest(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-xs sm:text-sm text-white placeholder:text-white/40"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !canBookCurrent}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#C8102E] to-[#E11D48] hover:from-[#FACC15] hover:to-[#FACC15] hover:text-[#140A0C] text-white font-extrabold text-xs sm:text-sm uppercase tracking-widest shadow-xl transition-all active:scale-[0.99] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {!canBookCurrent
                    ? 'Selected Table Zone is Full — Switch Above'
                    : submitting
                    ? 'Confirming Reservation...'
                    : 'Confirm Table Reservation →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
