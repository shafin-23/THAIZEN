import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Copy,
  Check,
  ShieldCheck,
  MessageCircle,
  Mail,
  Lock,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  CreditCard,
  Smartphone,
  QrCode,
  Download,
  ZoomIn,
  Banknote,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createOrder } from '../services/database';
import {
  buildOrderWhatsAppUrl,
  sendOrderEmailNotification,
} from '../services/notifications';
import { OrderRecord } from '../types';

const OTHER_GATEWAYS = [
  { id: 'Nagad', label: 'Nagad', badge: 'Coming Soon', color: 'from-orange-500 to-red-500' },
  { id: 'Rocket', label: 'Rocket', badge: 'Coming Soon', color: 'from-purple-600 to-fuchsia-600' },
  { id: 'Card', label: 'Visa / Mastercard', badge: 'Coming Soon', color: 'from-blue-600 to-indigo-700' },
  { id: 'Stripe', label: 'Stripe Global', badge: 'Coming Soon', color: 'from-violet-600 to-blue-600' },
];

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    updateQuantity,
    removeFromCart,
    clearCart,
    subtotalBDT,
    vatBDT,
    totalBDT,
    formatPrice,
    formatBDT,
    currency,
    settings,
    customer,
    openOrderTracker,
    showToast,
  } = useApp();

  const [orderType, setOrderType] = useState<'Delivery' | 'Pickup' | 'Dine-In Preorder'>('Delivery');
  const [paymentChoice, setPaymentChoice] = useState<'bKash' | 'Cash (Dine-In)'>('bKash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [bkashSenderNumber, setBkashSenderNumber] = useState('');
  const [bkashTrxId, setBkashTrxId] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrZoomed, setQrZoomed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [emailStatus, setEmailStatus] = useState('');

  // Auto-fill delivery details if customer is optionally signed in
  useEffect(() => {
    if (!customer) return;
    if (!customerName && customer.name) setCustomerName(customer.name);
    if (!customerPhone && customer.phone) setCustomerPhone(customer.phone);
    if (!customerEmail && customer.email) setCustomerEmail(customer.email);
    if (!deliveryAddress && customer.address) setDeliveryAddress(customer.address);
    if (!bkashSenderNumber && customer.phone) setBkashSenderNumber(customer.phone);
  }, [customer, isCheckoutOpen]);

  // Switch back to bKash automatically if customer leaves Dine-In Preorder
  useEffect(() => {
    if (orderType !== 'Dine-In Preorder' && paymentChoice === 'Cash (Dine-In)') {
      setPaymentChoice('bKash');
    }
  }, [orderType, paymentChoice]);

  const isCashDineIn = orderType === 'Dine-In Preorder' && paymentChoice === 'Cash (Dine-In)';

  const handleCopyBkash = () => {
    navigator.clipboard.writeText(settings.bkashNumber.replace(/[^0-9]/g, ''));
    setCopied(true);
    showToast('bKash number copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    let cleanSender = 'CASH-DINE-IN';
    let cleanTrxId = 'PAY-AT-TABLE';

    if (!isCashDineIn) {
      const cleanDigits = bkashSenderNumber.replace(/[^\d]/g, '');
      if (cleanDigits.length < 11) {
        showToast('Please enter a valid 11-digit sender bKash number');
        return;
      }
      if (bkashTrxId.trim().length < 6) {
        showToast('Please enter your valid bKash Transaction ID (TrxID)');
        return;
      }
      cleanSender = cleanDigits;
      cleanTrxId = bkashTrxId.trim().toUpperCase();
    }

    setSubmitting(true);
    const orderNum = `THZ-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: OrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || 'customer@thaizenkitchen.com',
      deliveryAddress:
        orderType === 'Delivery'
          ? deliveryAddress.trim()
          : `${orderType} — ${settings.address}`,
      orderType,
      notes: notes.trim(),
      items: [...cart],
      subtotalBDT,
      vatBDT,
      totalBDT,
      displayCurrency: currency.code,
      paymentMethod: isCashDineIn ? 'Cash (Dine-In)' : 'bKash',
      bkashSenderNumber: cleanSender,
      bkashTrxId: cleanTrxId,
      paymentVerified: false,
      status: isCashDineIn ? 'Confirmed' : 'Pending Verification',
      createdAt: new Date().toISOString(),
    };

    try {
      await createOrder(newOrder);
      const emailRes = await sendOrderEmailNotification(newOrder, settings);
      setEmailStatus(emailRes.message);
      setPlacedOrder(newOrder);
      clearCart();
      showToast(`Order ${orderNum} submitted!`);
    } catch {
      showToast('Error placing order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setIsCheckoutOpen(false);
    if (placedOrder) {
      setTimeout(() => {
        setPlacedOrder(null);
        setBkashSenderNumber('');
        setBkashTrxId('');
      }, 300);
    }
  };

  return (
    <AnimatePresence>
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Modal Sheet */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#140B0D] text-white border border-white/15 shadow-2xl"
          >
            {/* Header */}
            <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#140B0D]/95 backdrop-blur-xl border-b border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#FACC15]">
                  THAIZEN · Online Checkout
                </span>
                <h3 className="font-display text-2xl sm:text-3xl tracking-wide">
                  {placedOrder ? 'ORDER CONFIRMED' : 'COMPLETE YOUR ORDER'}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close checkout"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#C8102E] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {placedOrder ? (
              /* SUCCESS STATE WITH WHATSAPP & EMAIL STATUS */
              <div className="p-6 sm:p-10 text-center max-w-xl mx-auto">
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto mb-5">
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                    placedOrder.paymentMethod === 'Cash (Dine-In)'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-[#E2136E]/20 text-[#ff6ea8]'
                  }`}
                >
                  {placedOrder.paymentMethod === 'Cash (Dine-In)'
                    ? 'Dine-In · Pay Cash at Restaurant'
                    : `bKash TrxID: ${placedOrder.bkashTrxId}`}
                </span>
                <h4 className="mt-3 font-display text-4xl uppercase">
                  ORDER #{placedOrder.orderNumber} RECEIVED!
                </h4>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  {placedOrder.paymentMethod === 'Cash (Dine-In)' ? (
                    <>
                      Your Dine-In preorder has been confirmed in our live kitchen dashboard! Please
                      pay <strong>{formatBDT(placedOrder.totalBDT)}</strong> in cash at the counter
                      or table when you dine at THAIZEN.
                    </>
                  ) : (
                    <>
                      Your order has been logged in our live Firebase kitchen dashboard. Our team is
                      verifying your bKash Send Money transaction ({formatBDT(placedOrder.totalBDT)})
                      from <strong>{placedOrder.bkashSenderNumber}</strong>.
                    </>
                  )}
                </p>

                {emailStatus && (
                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/8 text-xs text-white/75">
                    <Mail className="w-3.5 h-3.5 text-[#FACC15]" />
                    <span>{emailStatus}</span>
                  </div>
                )}

                <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={buildOrderWhatsAppUrl(placedOrder, settings)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-[#071D0E] font-extrabold text-xs uppercase tracking-wider shadow-lg"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Receipt on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const code = placedOrder.orderNumber;
                      handleClose();
                      openOrderTracker(code);
                    }}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#FACC15] hover:bg-[#fde047] text-[#140A0C] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                  >
                    Track Live Status →
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : cart.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-display text-3xl text-white/50">YOUR TABLE IS EMPTY</p>
                <p className="text-sm text-white/60 mt-2">
                  Add some Chinese or Thai dishes from the Lazy Susan or Table Builder first!
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-5 px-6 py-3 rounded-full bg-[#C8102E] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer"
                >
                  Explore Menu
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceOrder} className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* LEFT COLUMN: CUSTOMER DETAILS + PAYMENT METHODS */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Order Mode */}
                  <div className="grid grid-cols-3 gap-2">
                    {(['Delivery', 'Pickup', 'Dine-In Preorder'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setOrderType(type);
                          if (type === 'Dine-In Preorder') {
                            setPaymentChoice('Cash (Dine-In)');
                          } else {
                            setPaymentChoice('bKash');
                          }
                        }}
                        className={`py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          orderType === type
                            ? 'bg-[#C8102E] text-white shadow'
                            : 'bg-white/8 text-white/70 hover:bg-white/12'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  {/* Contact Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm text-white placeholder:text-white/40"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone / WhatsApp *"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm text-white placeholder:text-white/40"
                    />
                    <input
                      type="email"
                      placeholder="Email Address (for confirmation)"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm text-white placeholder:text-white/40 sm:col-span-2"
                    />
                    {orderType === 'Delivery' && (
                      <input
                        type="text"
                        required
                        placeholder="Full Delivery Address (House, Road, Area) *"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm text-white placeholder:text-white/40 sm:col-span-2"
                      />
                    )}
                    <input
                      type="text"
                      placeholder="Spice preference or cooking notes (optional)"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm text-white placeholder:text-white/40 sm:col-span-2"
                    />
                  </div>

                  {/* PAYMENT GATEWAY SELECTOR */}
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-[0.2em] text-white/75 mb-3 flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-[#FACC15]" /> Select Payment Method
                    </h4>

                    {/* DINE-IN EXCLUSIVE: CONTINUE WITH CASH OPTION */}
                    {orderType === 'Dine-In Preorder' && (
                      <div className="mb-3 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPaymentChoice('Cash (Dine-In)')}
                          className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            isCashDineIn
                              ? 'border-emerald-400 bg-emerald-500/15 text-white shadow-lg'
                              : 'border-white/15 bg-white/5 text-white/70 hover:border-white/30'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-xl bg-emerald-500/25 text-emerald-300 flex items-center justify-center shrink-0">
                            <Banknote className="w-5 h-5" />
                          </div>
                          <div>
                            <span className="text-xs font-extrabold block">Continue with Cash</span>
                            <span className="text-[10px] text-white/60">Pay at restaurant table</span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentChoice('bKash')}
                          className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            !isCashDineIn
                              ? 'border-[#E2136E] bg-[#E2136E]/20 text-white shadow-lg'
                              : 'border-white/15 bg-white/5 text-white/70 hover:border-white/30'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-xl bg-[#E2136E] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                            bK
                          </div>
                          <div>
                            <span className="text-xs font-extrabold block">Pay with bKash</span>
                            <span className="text-[10px] text-white/60">Prepay via QR / Send Money</span>
                          </div>
                        </button>
                      </div>
                    )}

                    {isCashDineIn ? (
                      <div className="rounded-2xl border-2 border-emerald-400/70 bg-gradient-to-br from-emerald-500/15 via-[#122019] to-[#0E1713] p-5 space-y-2.5 shadow-lg">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-sm text-white flex items-center gap-2">
                            <Banknote className="w-5 h-5 text-emerald-400" />
                            Pay Cash at THAIZEN (Dine-In)
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 text-[10px] font-extrabold uppercase">
                            NO PREPAYMENT NEEDED
                          </span>
                        </div>
                        <p className="text-xs text-white/80 leading-relaxed">
                          We’ll start preparing your freshly wok-tossed dishes right away. Simply pay{' '}
                          <strong className="text-[#FACC15]">{formatBDT(totalBDT)}</strong> in cash
                          at your table or counter when you dine in!
                        </p>
                        <p className="text-[11px] text-emerald-300/80">
                          Tip: Add your table number or arrival time in the notes field above.
                        </p>
                      </div>
                    ) : (
                    /* ACTIVE WORKABLE GATEWAY: bKash Send Money */
                    <div className="rounded-2xl border-2 border-[#E2136E] bg-gradient-to-br from-[#E2136E]/20 via-[#2A0E1C] to-[#1A0B12] p-4 sm:p-5 shadow-lg">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-xl bg-[#E2136E] text-white font-extrabold flex items-center justify-center shadow">
                            bK
                          </div>
                          <div>
                            <span className="font-extrabold text-sm text-white flex items-center gap-2">
                              bKash — {settings.bkashAccountType}
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                                ACTIVE
                              </span>
                            </span>
                            <span className="text-[11px] text-white/65">
                              Instant manual Send Money verification
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Send Money Number + Real Bangla QR Card */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
                        {/* Official Scannable bKash Bangla QR */}
                        <div className="sm:col-span-5 flex flex-col items-center">
                          <button
                            type="button"
                            onClick={() => setQrZoomed(true)}
                            title="Click to enlarge bKash QR Code"
                            className="group relative w-full max-w-[185px] rounded-2xl overflow-hidden bg-white p-1.5 shadow-xl border-2 border-white/90 hover:scale-[1.02] transition-transform cursor-pointer"
                          >
                            <img
                              src="/images/bkash-qr.webp"
                              alt={`bKash Bangla QR Code for ${settings.bkashNumber}`}
                              className="w-full h-auto rounded-xl block"
                            />
                            <span className="absolute bottom-2 right-2 px-2 py-1 rounded-full bg-black/75 text-white text-[10px] font-bold inline-flex items-center gap-1 opacity-90 group-hover:opacity-100">
                              <ZoomIn className="w-3 h-3" /> Zoom
                            </span>
                          </button>
                          <a
                            href="/images/bkash-qr.webp"
                            download={`bKash-QR-${settings.bkashNumber}.webp`}
                            className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#ff70ae] hover:text-white transition-colors"
                          >
                            <Download className="w-3 h-3" /> Save QR to Phone
                          </a>
                        </div>

                        {/* Number Copy & Step Instructions */}
                        <div className="sm:col-span-7 space-y-2.5">
                          <div className="rounded-xl bg-black/45 border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-[10px] uppercase tracking-wider text-white/55 block">
                                Send Money Number (bKash)
                              </span>
                              <span className="font-mono text-lg sm:text-xl font-extrabold text-[#ff70ae] tracking-wider">
                                {settings.bkashNumber}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={handleCopyBkash}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#E2136E] hover:bg-[#c50e5e] text-white text-xs font-bold cursor-pointer"
                            >
                              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              {copied ? 'Copied' : 'Copy'}
                            </button>
                          </div>

                          <div className="text-xs text-white/80 space-y-1.5 bg-white/5 rounded-xl p-3">
                            <p className="flex items-start gap-1.5">
                              <QrCode className="w-3.5 h-3.5 text-[#ff70ae] shrink-0 mt-0.5" />
                              <span>
                                <strong>Scan QR</strong> in bKash/Bank App or dial <strong>*247#</strong> →{' '}
                                <strong>Send Money</strong>.
                              </span>
                            </p>
                            <p>
                              2. Send exactly{' '}
                              <strong className="text-[#FACC15] text-sm">{formatBDT(totalBDT)}</strong>{' '}
                              {currency.code !== 'BDT' && (
                                <span className="text-white/60">({formatPrice(totalBDT)})</span>
                              )}{' '}
                              to <strong>{settings.bkashNumber}</strong>.
                            </p>
                            <p>3. Enter your sender bKash number &amp; TrxID below to verify.</p>
                          </div>
                        </div>
                      </div>

                      {/* Verification Inputs */}
                      <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-white/65 block mb-1">
                            Your bKash Number *
                          </label>
                          <div className="relative">
                            <Smartphone className="w-4 h-4 text-[#ff70ae] absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              required
                              placeholder="01XXXXXXXXX"
                              value={bkashSenderNumber}
                              onChange={(e) => setBkashSenderNumber(e.target.value)}
                              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/50 border border-[#E2136E]/50 focus:border-[#ff70ae] outline-none text-sm font-mono text-white placeholder:text-white/35"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase tracking-wider text-white/65 block mb-1">
                            bKash TrxID *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. BKS9X4K29M"
                            value={bkashTrxId}
                            onChange={(e) => setBkashTrxId(e.target.value.toUpperCase())}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-[#E2136E]/50 focus:border-[#ff70ae] outline-none text-sm font-mono uppercase text-white placeholder:text-white/35"
                          />
                        </div>
                      </div>
                    </div>
                    )}

                    {/* OTHER ONLINE PAYMENT OPTIONS (Showcase / Coming Soon per user request) */}
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {OTHER_GATEWAYS.map((gw) => (
                        <button
                          key={gw.id}
                          type="button"
                          onClick={() =>
                            showToast(`${gw.label} integration coming soon — please use bKash for now!`)
                          }
                          className="relative p-2.5 rounded-xl bg-white/5 border border-white/10 opacity-65 hover:opacity-90 transition-opacity text-left cursor-not-allowed"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span
                              className={`w-2 h-2 rounded-full bg-gradient-to-r ${gw.color}`}
                            />
                            <Lock className="w-3 h-3 text-white/40" />
                          </div>
                          <span className="text-xs font-bold text-white/85 block truncate">
                            {gw.label}
                          </span>
                          <span className="text-[9px] uppercase tracking-wider text-[#FACC15]/80 font-bold">
                            {gw.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: ORDER SUMMARY */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-5 flex flex-col justify-between h-full">
                    <div>
                      <h4 className="font-display text-2xl tracking-wide mb-4">
                        ORDER SUMMARY ({cart.length})
                      </h4>

                      <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                        {cart.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 pb-3 border-b border-white/10"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 rounded-full object-cover border border-white/20 shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-white truncate">{item.name}</p>
                              <p className="text-[11px] text-[#FACC15] font-semibold">
                                {formatPrice(item.priceBDT * item.quantity)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-bold w-5 text-center">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                className="w-6 h-6 rounded-full bg-[#C8102E] flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFromCart(item.id)}
                                className="ml-1 text-white/40 hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Bill Totals */}
                      <div className="mt-4 space-y-2 text-xs">
                        <div className="flex justify-between text-white/70">
                          <span>Subtotal</span>
                          <span>{formatPrice(subtotalBDT)}</span>
                        </div>
                        <div className="flex justify-between text-white/70">
                          <span>VAT ({settings.vatPercent}%)</span>
                          <span>{formatPrice(vatBDT)}</span>
                        </div>
                        <div className="flex justify-between items-baseline pt-3 border-t border-white/15">
                          <span className="font-extrabold uppercase tracking-wider">
                            Total Payable
                          </span>
                          <div className="text-right">
                            <span className="font-display text-3xl text-[#FACC15] block leading-none">
                              {formatPrice(totalBDT)}
                            </span>
                            {currency.code !== 'BDT' && (
                              <span className="text-[11px] text-[#ff70ae] font-bold">
                                bKash Amount: {formatBDT(totalBDT)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        type="submit"
                        disabled={submitting}
                        className={`w-full py-4 rounded-2xl text-white font-extrabold text-xs sm:text-sm uppercase tracking-wider shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50 ${
                          isCashDineIn
                            ? 'bg-emerald-600 hover:bg-emerald-500'
                            : 'bg-[#E2136E] hover:bg-[#c50e5e]'
                        }`}
                      >
                        {isCashDineIn ? (
                          <Banknote className="w-4 h-4" />
                        ) : (
                          <ShieldCheck className="w-4 h-4" />
                        )}
                        {submitting
                          ? 'Submitting Order...'
                          : isCashDineIn
                          ? `Continue with Cash (${formatBDT(totalBDT)})`
                          : `Verify & Place Order (${formatBDT(totalBDT)})`}
                      </button>
                      <p className="mt-2.5 text-[10px] text-center text-white/50">
                        Saved directly to Firebase · Instant WhatsApp &amp; Email notification
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </motion.div>

          {/* Fullscreen QR Zoom Lightbox */}
          <AnimatePresence>
            {qrZoomed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setQrZoomed(false)}
                className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0.9 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-w-sm w-full bg-white rounded-3xl p-4 shadow-2xl text-center"
                >
                  <button
                    type="button"
                    onClick={() => setQrZoomed(false)}
                    aria-label="Close QR zoom"
                    className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-[#E2136E] text-white flex items-center justify-center shadow-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <img
                    src="/images/bkash-qr.webp"
                    alt={`bKash Bangla QR ${settings.bkashNumber}`}
                    className="w-full h-auto rounded-2xl"
                  />
                  <div className="mt-3 flex items-center justify-between gap-2 px-1">
                    <span className="text-xs font-extrabold text-[#171112]">
                      Payable: <span className="text-[#E2136E]">{formatBDT(totalBDT)}</span>
                    </span>
                    <a
                      href="/images/bkash-qr.webp"
                      download={`bKash-QR-${settings.bkashNumber}.webp`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#E2136E] text-white text-xs font-bold"
                    >
                      <Download className="w-3.5 h-3.5" /> Download QR
                    </a>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );
};
