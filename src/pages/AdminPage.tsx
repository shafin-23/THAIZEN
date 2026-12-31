import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged, User } from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Flame,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Plus,
  Settings,
  ShoppingBag,
  Trash2,
  Utensils,
  CalendarDays,
  ShieldCheck,
  Database,
  Save,
  Smartphone,
  Edit3,
  X,
  Upload,
  Image as ImageIcon,
  Link2,
  Search,
  Clock,
} from 'lucide-react';
import { auth, isFirebaseConfigured } from '../services/firebase';
import {
  deleteMenuItem,
  saveMenuItem,
  saveSettings,
  SEATING_ZONE_CAPACITIES,
  subscribeMenu,
  subscribeOrders,
  subscribeReservations,
  subscribeSettings,
  updateOrderStatus,
  updateReservationStatus,
} from '../services/database';
import { buildCustomerWhatsAppConfirmUrl } from '../services/notifications';
import { useApp } from '../context/AppContext';
import {
  CuisineType,
  MenuCategory,
  MenuItem,
  OrderRecord,
  OrderStatus,
  ReservationRecord,
  ReservationStatus,
  SiteSettings,
} from '../types';
import { DEFAULT_SITE_SETTINGS } from '../data/menuData';

type AdminTab = 'orders' | 'reservations' | 'menu' | 'settings';

const IMAGE_PRESETS = [
  '/images/dish-tomyum.webp',
  '/images/dish-kungpao.webp',
  '/images/dish-friedrice.webp',
  '/images/dish-friedchicken.webp',
  '/images/dish-xiaolongbao.webp',
  '/images/dish-wontons.webp',
  '/images/dish-padthai.webp',
  '/images/dish-greencurry.webp',
  '/images/dish-pekingduck.webp',
  '/images/dish-pakchoi.webp',
  '/images/gallery-noodles.webp',
  '/images/gallery-seafood.webp',
  '/images/drink-thaitea.webp',
  '/images/drink-lychee.webp',
  '/images/drink-caramel-latte.webp',
  '/images/drink-cold-coffee.webp',
  '/images/drink-cappuccino.webp',
  '/images/drink-iced-mocha.webp',
];

export const AdminPage: React.FC = () => {
  const { formatPrice, formatBDT, showToast } = useApp();

  const allowedAdminEmail = (import.meta.env.VITE_ADMIN_EMAIL || '').trim().toLowerCase();
  const allowDemoPreview = import.meta.env.VITE_ALLOW_ADMIN_DEMO !== 'false';

  const [fbUser, setFbUser] = useState<User | null>(null);
  const [demoUnlocked, setDemoUnlocked] = useState<boolean>(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);

  // Admin Manual Slot Block / Table Full Control
  const [blockDate, setBlockDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [blockSlot, setBlockSlot] = useState('07:30 PM');

  // History Search & Filter Controls
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<
    'all' | 'pending' | 'active' | 'previous' | 'cancelled'
  >('all');
  const [resSearch, setResSearch] = useState('');
  const [resFilter, setResFilter] = useState<'all' | 'upcoming' | 'previous' | 'cancelled'>('all');

  const formatDateTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const todayISO = new Date().toISOString().split('T')[0];

  const orderCounts = useMemo(
    () => ({
      all: orders.length,
      pending: orders.filter((o) => !o.paymentVerified && o.status !== 'Cancelled').length,
      active: orders.filter((o) =>
        ['Confirmed', 'Preparing', 'Out for Delivery'].includes(o.status)
      ).length,
      previous: orders.filter((o) => o.status === 'Completed').length,
      cancelled: orders.filter((o) => o.status === 'Cancelled').length,
    }),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter === 'pending' && (o.paymentVerified || o.status === 'Cancelled')) return false;
      if (
        orderFilter === 'active' &&
        !['Confirmed', 'Preparing', 'Out for Delivery'].includes(o.status)
      )
        return false;
      if (orderFilter === 'previous' && o.status !== 'Completed') return false;
      if (orderFilter === 'cancelled' && o.status !== 'Cancelled') return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.bkashTrxId.toLowerCase().includes(q) ||
        o.bkashSenderNumber.toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  const resCounts = useMemo(
    () => ({
      all: reservations.length,
      upcoming: reservations.filter((r) => r.status !== 'Cancelled' && r.date >= todayISO).length,
      previous: reservations.filter(
        (r) => r.status !== 'Cancelled' && (r.date < todayISO || r.status === 'Seated')
      ).length,
      cancelled: reservations.filter((r) => r.status === 'Cancelled').length,
    }),
    [reservations, todayISO]
  );

  const filteredReservations = useMemo(() => {
    const q = resSearch.trim().toLowerCase();
    return reservations.filter((r) => {
      if (resFilter === 'upcoming' && (r.status === 'Cancelled' || r.date < todayISO)) return false;
      if (
        resFilter === 'previous' &&
        (r.status === 'Cancelled' || (r.date >= todayISO && r.status !== 'Seated'))
      )
        return false;
      if (resFilter === 'cancelled' && r.status !== 'Cancelled') return false;
      if (!q) return true;
      return (
        r.bookingCode.toLowerCase().includes(q) ||
        r.guestName.toLowerCase().includes(q) ||
        r.guestPhone.toLowerCase().includes(q) ||
        r.seatingZone.toLowerCase().includes(q) ||
        r.date.includes(q)
      );
    });
  }, [reservations, resFilter, resSearch, todayISO]);

  // Dish Add/Edit Modal
  const [editingDish, setEditingDish] = useState<MenuItem | null>(null);
  const [isDishModalOpen, setIsDishModalOpen] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoSizeKB, setPhotoSizeKB] = useState<number | null>(null);

  const compressDishImageToWebP = (file: File): Promise<{ dataUrl: string; kb: number }> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read file'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file'));
        img.onload = () => {
          const targetSize = 540;
          const canvas = document.createElement('canvas');
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas unavailable'));

          // Center square crop so every uploaded dish sits cleanly in circular plates
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

          let dataUrl = canvas.toDataURL('image/webp', 0.82);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          }
          const kb = Math.round((dataUrl.length * 3) / 4 / 1024);
          resolve({ dataUrl, kb });
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });

  const handleDishPhotoFile = async (file?: File | null) => {
    if (!file || !editingDish) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, or WebP)');
      return;
    }
    setUploadingPhoto(true);
    try {
      const { dataUrl, kb } = await compressDishImageToWebP(file);
      setEditingDish({ ...editingDish, image: dataUrl });
      setPhotoSizeKB(kb);
      showToast(`Photo uploaded & optimized (${kb} KB WebP)`);
    } catch {
      showToast('Could not process this image — please try another photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (u) => setFbUser(u));
  }, []);

  const isAuthorizedAdminUser = Boolean(
    fbUser && (!allowedAdminEmail || (fbUser.email || '').toLowerCase() === allowedAdminEmail)
  );
  const isAuthenticated = isAuthorizedAdminUser || (allowDemoPreview && demoUnlocked);

  useEffect(() => {
    if (!isAuthenticated) return;
    const u1 = subscribeOrders(setOrders);
    const u2 = subscribeReservations(setReservations);
    const u3 = subscribeMenu(setMenu);
    const u4 = subscribeSettings(setSettingsForm);
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [isAuthenticated]);

  const handleFirebaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      if (allowDemoPreview) {
        setDemoUnlocked(true);
        showToast('Signed in to Admin Console');
        return;
      }
      setAuthError('Firebase Auth is not configured yet.');
      return;
    }
    setAuthError('');
    setAuthLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (allowedAdminEmail && (cred.user.email || '').toLowerCase() !== allowedAdminEmail) {
        await signOut(auth);
        setAuthError('Access denied: This account does not have Admin privileges.');
        return;
      }
      showToast('Signed in to Firebase Admin');
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Invalid Firebase credentials. Check Email/Password in Firebase Auth.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (auth && fbUser) await signOut(auth);
    setDemoUnlocked(false);
  };

  const kpis = useMemo(() => {
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((acc, o) => acc + o.totalBDT, 0);
    const pendingBkash = orders.filter((o) => !o.paymentVerified && o.status !== 'Cancelled').length;
    const pendingBookings = reservations.filter((r) => r.status === 'Pending').length;
    return { totalRevenue, pendingBkash, pendingBookings };
  }, [orders, reservations]);

  const openNewDishModal = () => {
    setPhotoSizeKB(null);
    setEditingDish({
      id: `dish-${Date.now()}`,
      name: '',
      shortName: '',
      cuisine: 'Chinese',
      category: 'Curries & Wok Mains',
      priceBDT: 480,
      description: '',
      tastingNotes: ['Fresh', 'Signature'],
      accentColor: '#C8102E',
      image: IMAGE_PRESETS[0],
      spiceLevel: 1,
      inHeroWheel: false,
      available: true,
      prepTime: '15 min',
    });
    setIsDishModalOpen(true);
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish || !editingDish.name.trim()) return;
    const clean: MenuItem = {
      ...editingDish,
      shortName: editingDish.shortName.trim() || editingDish.name.split(' ').slice(0, 2).join(' '),
    };
    try {
      await saveMenuItem(clean);
      setIsDishModalOpen(false);
      setEditingDish(null);
      showToast(`Saved "${clean.name}" to menu`);
    } catch {
      showToast('Could not save dish — check Firebase Admin authentication.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSettings(settingsForm);
      showToast('Restaurant, bKash & notification settings updated!');
    } catch {
      showToast('Could not save settings — check Firebase Admin authentication.');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0D0809] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-[#181012] border border-white/10 p-7 sm:p-9 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-full bg-[#C8102E] flex items-center justify-center">
              <Flame className="w-6 h-6 text-[#FACC15] fill-[#FACC15]" />
            </div>
            <div>
              <h1 className="font-display text-3xl tracking-wide leading-none">ADMIN PORTAL</h1>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#FACC15]">
                THAIZEN · Firebase Console
              </span>
            </div>
          </div>

          <form onSubmit={handleFirebaseLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-white/70 block mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                placeholder="admin@thaizenkitchen.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-white/70 block mb-1.5">Password</label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/8 border border-white/15 focus:border-[#FACC15] outline-none text-sm"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-xl bg-[#C8102E] hover:bg-[#9B0B23] text-white font-extrabold text-xs uppercase tracking-widest cursor-pointer"
            >
              {authLoading ? 'Signing in...' : 'Sign in with Firebase Auth'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-white/10 space-y-3">
            {!isFirebaseConfigured && allowDemoPreview && (
              <button
                type="button"
                onClick={() => setDemoUnlocked(true)}
                className="w-full py-3 rounded-xl bg-white/8 hover:bg-white/15 text-[#FACC15] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Open Local Dashboard →
              </button>
            )}
            <Link
              to="/"
              className="block text-center text-xs text-white/55 hover:text-white transition-colors"
            >
              ← Back to Restaurant Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E090A] text-white">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-[#150D0F]/95 backdrop-blur-xl border-b border-white/10 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="p-2 rounded-full bg-white/8 hover:bg-white/15 text-white/80 hover:text-white transition-colors"
              title="Back to Website"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#C8102E] flex items-center justify-center">
                <LayoutDashboard className="w-4 h-4 text-[#FACC15]" />
              </div>
              <div>
                <h1 className="font-display text-xl sm:text-2xl tracking-wider leading-none">
                  THAIZEN · ADMIN PANEL
                </h1>
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                      isFirebaseConfigured ? 'text-emerald-400' : 'text-[#FACC15]'
                    }`}
                  >
                    <Database className="w-3 h-3" />
                    {isFirebaseConfigured
                      ? 'Firebase Cloud Live'
                      : 'Local Browser Sync · Ready for Firebase'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold"
            >
              View Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-300 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Lock
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7">
        {/* KPI SUMMARY CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          <div className="rounded-2xl bg-[#181012] border border-white/10 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/55">
              Total Revenue
            </span>
            <p className="font-display text-3xl sm:text-4xl text-[#FACC15] mt-1">
              {formatPrice(kpis.totalRevenue)}
            </p>
            <span className="text-[11px] text-white/45">{formatBDT(kpis.totalRevenue)} BDT</span>
          </div>

          <div className="rounded-2xl bg-[#181012] border border-[#E2136E]/40 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff70ae]">
              Pending bKash Verify
            </span>
            <p className="font-display text-3xl sm:text-4xl text-white mt-1">
              {kpis.pendingBkash}
            </p>
            <span className="text-[11px] text-white/45">{orders.length} total orders</span>
          </div>

          <div className="rounded-2xl bg-[#181012] border border-white/10 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/55">
              Table Bookings
            </span>
            <p className="font-display text-3xl sm:text-4xl text-emerald-400 mt-1">
              {reservations.length}
            </p>
            <span className="text-[11px] text-white/45">
              {kpis.pendingBookings} awaiting confirmation
            </span>
          </div>

          <div className="rounded-2xl bg-[#181012] border border-white/10 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-white/55">
              Active Menu Items
            </span>
            <p className="font-display text-3xl sm:text-4xl text-white mt-1">
              {menu.filter((m) => m.available).length} / {menu.length}
            </p>
            <span className="text-[11px] text-white/45">Chinese &amp; Thai Catalog</span>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex flex-wrap items-center gap-2 pb-2 mb-6">
          {[
            { id: 'orders', label: `Orders & bKash (${orders.length})`, icon: ShoppingBag },
            { id: 'reservations', label: `Table Bookings (${reservations.length})`, icon: CalendarDays },
            { id: 'menu', label: `Menu Manager (${menu.length})`, icon: Utensils },
            { id: 'settings', label: 'bKash & Notifications', icon: Settings },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C8102E] text-white shadow-lg'
                    : 'bg-[#181012] text-white/70 hover:text-white border border-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: ORDERS & bKash VERIFICATION (CURRENT + PREVIOUS HISTORY) */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {/* Search & History Filter Bar */}
            <div className="rounded-2xl bg-[#181012] border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All (${orderCounts.all})` },
                    { id: 'pending', label: `Pending bKash (${orderCounts.pending})` },
                    { id: 'active', label: `Active (${orderCounts.active})` },
                    { id: 'previous', label: `Previous / Completed (${orderCounts.previous})` },
                    { id: 'cancelled', label: `Cancelled (${orderCounts.cancelled})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setOrderFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                      orderFilter === f.id
                        ? 'bg-[#C8102E] text-white'
                        : 'bg-white/8 text-white/70 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="relative w-full lg:w-72">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search Order ID, Phone, TrxID..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/35 border border-white/15 focus:border-[#FACC15] outline-none text-xs text-white placeholder:text-white/40"
                />
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#181012] border border-white/10 p-10 text-center text-white/50 text-sm">
                {orders.length === 0
                  ? 'No orders yet. Place a test order on the storefront to watch it appear here live!'
                  : 'No orders match this filter or search query.'}
              </div>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-[#181012] border border-white/10 p-5 grid grid-cols-1 lg:grid-cols-12 gap-5"
                >
                  <div className="lg:col-span-5 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-2xl text-white">{ord.orderNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          ord.paymentVerified
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : ord.paymentMethod === 'Cash (Dine-In)'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-[#E2136E]/25 text-[#ff70ae]'
                        }`}
                      >
                        {ord.paymentVerified
                          ? ord.paymentMethod === 'Cash (Dine-In)'
                            ? 'Cash Paid'
                            : 'bKash Verified'
                          : ord.paymentMethod === 'Cash (Dine-In)'
                          ? 'Dine-In · Pay Cash'
                          : 'Verify bKash TrxID'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/80 text-[10px] font-bold">
                        {ord.orderType}
                      </span>
                    </div>

                    <p className="text-[11px] text-white/45 inline-flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#FACC15]" />
                      {formatDateTime(ord.createdAt)}
                    </p>

                    <p className="text-sm font-bold text-white">
                      {ord.customerName} · <span className="text-[#FACC15]">{ord.customerPhone}</span>
                    </p>
                    <p className="text-xs text-white/60">{ord.deliveryAddress}</p>

                    {/* Payment Transaction Box */}
                    <div
                      className={`mt-2 rounded-xl border p-3 text-xs flex flex-wrap items-center justify-between gap-2 ${
                        ord.paymentMethod === 'Cash (Dine-In)'
                          ? 'bg-emerald-500/10 border-emerald-500/35'
                          : 'bg-[#E2136E]/12 border-[#E2136E]/35'
                      }`}
                    >
                      <div>
                        <span className="text-white/55 block text-[10px] uppercase">
                          {ord.paymentMethod === 'Cash (Dine-In)'
                            ? 'Payment Method'
                            : 'bKash Sender → TrxID'}
                        </span>
                        <span
                          className={`font-mono font-bold ${
                            ord.paymentMethod === 'Cash (Dine-In)'
                              ? 'text-emerald-300'
                              : 'text-[#ff70ae]'
                          }`}
                        >
                          {ord.paymentMethod === 'Cash (Dine-In)'
                            ? 'Cash at Restaurant (Dine-In)'
                            : `${ord.bkashSenderNumber} · ${ord.bkashTrxId}`}
                        </span>
                      </div>
                      <span className="font-display text-xl text-white">
                        {formatBDT(ord.totalBDT)}
                      </span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="lg:col-span-4 space-y-1.5 border-t lg:border-t-0 lg:border-x border-white/10 pt-3 lg:pt-0 lg:px-5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                      Ordered Dishes
                    </span>
                    {ord.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-xs text-white/85">
                        <span>
                          {item.quantity}× {item.name}
                        </span>
                        <span className="font-semibold">
                          {formatBDT(item.priceBDT * item.quantity)}
                        </span>
                      </div>
                    ))}
                    {ord.notes && (
                      <p className="text-[11px] text-[#FACC15]/85 pt-2 italic">Note: {ord.notes}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="lg:col-span-3 flex flex-col justify-between gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-white/50 block mb-1">
                        Order Status
                      </label>
                      <select
                        value={ord.status}
                        onChange={async (e) => {
                          const next = e.target.value as OrderStatus;
                          try {
                            await updateOrderStatus(ord.id, next);
                            showToast(`Order ${ord.orderNumber} -> ${next}`);
                          } catch {
                            showToast('Permission error updating order. Sign in as Admin.');
                          }
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-[#25181B] border border-white/15 text-xs font-bold text-white outline-none"
                      >
                        {[
                          'Pending Verification',
                          'Confirmed',
                          'Preparing',
                          'Out for Delivery',
                          'Completed',
                          'Cancelled',
                        ].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-2">
                      {!ord.paymentVerified && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await updateOrderStatus(
                                ord.id,
                                ord.paymentMethod === 'Cash (Dine-In)' ? 'Completed' : 'Confirmed',
                                true
                              );
                              showToast(
                                ord.paymentMethod === 'Cash (Dine-In)'
                                  ? `Marked Cash Paid for ${ord.orderNumber}`
                                  : `Verified bKash TrxID ${ord.bkashTrxId}`
                              );
                            } catch {
                              showToast('Permission error verifying order. Sign in as Admin.');
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071A0E] text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />{' '}
                          {ord.paymentMethod === 'Cash (Dine-In)'
                            ? 'Mark Cash Collected'
                            : 'Verify bKash & Confirm'}
                        </button>
                      )}
                      <a
                        href={buildCustomerWhatsAppConfirmUrl(
                          ord.customerPhone,
                          `Hello ${ord.customerName}! Your THAIZEN order ${ord.orderNumber} (${formatBDT(
                            ord.totalBDT
                          )}) is now *${ord.status}*. Thank you for dining with us!`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-[#071A0E] border border-[#25D366]/35 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Customer
                      </a>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: TABLE RESERVATIONS + LIVE TABLE OCCUPANCY & FULL CONTROL */}
        {tab === 'reservations' && (
          <div className="space-y-5">
            {/* Live Per-Zone Occupancy & Manual Full Control */}
            <div className="rounded-2xl bg-[#181012] border border-white/10 p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-2xl tracking-wide text-[#FACC15]">
                    LIVE TABLE AVAILABILITY MONITOR
                  </h3>
                  <p className="text-xs text-white/55">
                    Real-time seat count synced with the Book a Table widget. Mark any zone FULL or Re-Open with 1 click.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={blockDate}
                    onChange={(e) => setBlockDate(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-white/8 border border-white/15 text-xs text-white outline-none"
                  />
                  <select
                    value={blockSlot}
                    onChange={(e) => setBlockSlot(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#25181B] border border-white/15 text-xs text-white outline-none"
                  >
                    {['12:30 PM', '01:30 PM', '02:30 PM', '06:30 PM', '07:30 PM', '08:30 PM', '09:30 PM'].map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 4 Dining Zones Live Seat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {Object.entries(SEATING_ZONE_CAPACITIES).map(([zoneName, capacity]) => {
                  const key = `${blockDate}|${blockSlot}|${zoneName}`;
                  const isManuallyBlocked = (settingsForm.blockedSlots || []).includes(key);
                  const bookedSeats = reservations
                    .filter(
                      (r) =>
                        r.status !== 'Cancelled' &&
                        r.date === blockDate &&
                        r.timeSlot === blockSlot &&
                        r.seatingZone === zoneName
                    )
                    .reduce((sum, r) => sum + (Number(r.guests) || 0), 0);
                  const freeSeats = isManuallyBlocked ? 0 : Math.max(0, capacity - bookedSeats);
                  const isFull = freeSeats === 0;
                  const pct = Math.min(100, Math.round(((capacity - freeSeats) / capacity) * 100));

                  return (
                    <div
                      key={zoneName}
                      className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                        isFull
                          ? 'bg-red-950/30 border-red-500/40'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-white truncate">
                            {zoneName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase shrink-0 ${
                              isFull
                                ? 'bg-red-500/25 text-red-300'
                                : freeSeats <= 5
                                ? 'bg-amber-500/25 text-amber-300'
                                : 'bg-emerald-500/20 text-emerald-300'
                            }`}
                          >
                            {isFull ? 'FULL' : `${freeSeats} free`}
                          </span>
                        </div>

                        <p className="mt-1.5 text-[11px] text-white/65">
                          {isManuallyBlocked
                            ? 'Manually marked FULL by Admin'
                            : `${bookedSeats} booked / ${capacity} total seats`}
                        </p>

                        {/* Occupancy Bar */}
                        <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                          <div
                            style={{ width: `${pct}%` }}
                            className={`h-full rounded-full transition-all ${
                              isFull ? 'bg-red-500' : pct > 65 ? 'bg-amber-400' : 'bg-emerald-400'
                            }`}
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          const current = settingsForm.blockedSlots || [];
                          const updated = isManuallyBlocked
                            ? current.filter((k) => k !== key)
                            : [...current, key];
                          const nextSettings = { ...settingsForm, blockedSlots: updated };
                          setSettingsForm(nextSettings);
                          await saveSettings(nextSettings);
                          showToast(
                            isManuallyBlocked
                              ? `Re-opened ${zoneName} (${blockSlot})`
                              : `Marked ${zoneName} (${blockSlot}) as FULL`
                          );
                        }}
                        className={`w-full py-2 rounded-lg text-[11px] font-extrabold uppercase tracking-wider cursor-pointer transition-colors ${
                          isManuallyBlocked
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-[#071A0E]'
                            : 'bg-white/10 hover:bg-red-500 text-white'
                        }`}
                      >
                        {isManuallyBlocked ? 'Re-Open Zone' : 'Mark FULL'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reservations Search & History Filter Bar */}
            <div className="rounded-2xl bg-[#181012] border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `All Bookings (${resCounts.all})` },
                    { id: 'upcoming', label: `Upcoming (${resCounts.upcoming})` },
                    { id: 'previous', label: `Previous / Past (${resCounts.previous})` },
                    { id: 'cancelled', label: `Cancelled (${resCounts.cancelled})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setResFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                      resFilter === f.id
                        ? 'bg-[#C8102E] text-white'
                        : 'bg-white/8 text-white/70 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="relative w-full lg:w-72">
                <Search className="w-3.5 h-3.5 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Search Booking Code, Guest, Phone..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/35 border border-white/15 focus:border-[#FACC15] outline-none text-xs text-white placeholder:text-white/40"
                />
              </div>
            </div>

            {filteredReservations.length === 0 ? (
              <div className="rounded-2xl bg-[#181012] border border-white/10 p-10 text-center text-sm text-white/55">
                {reservations.length === 0
                  ? 'No table reservations yet. Every zone above is currently 100% free — book a table on the storefront to watch seats update live!'
                  : 'No bookings match this filter or search query.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReservations.map((res) => (
              <div
                key={res.id}
                className="rounded-2xl bg-[#181012] border border-white/10 p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-2xl text-[#FACC15]">{res.bookingCode}</span>
                      {res.date < todayISO && (
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/60 text-[9px] font-bold uppercase">
                          Past Date
                        </span>
                      )}
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        res.status === 'Confirmed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : res.status === 'Cancelled'
                          ? 'bg-red-500/20 text-red-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {res.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/45 inline-flex items-center gap-1.5 mb-1.5">
                    <Clock className="w-3 h-3 text-[#FACC15]" />
                    Booked: {formatDateTime(res.createdAt)}
                  </p>
                  <p className="text-base font-bold text-white">{res.guestName}</p>
                  <p className="text-xs text-white/65">
                    {res.guestPhone} · {res.guestEmail}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs bg-white/5 rounded-xl p-3">
                    <div>
                      <span className="text-white/45 block text-[10px]">DATE &amp; TIME</span>
                      <span className="font-bold">
                        {res.date} · {res.timeSlot}
                      </span>
                    </div>
                    <div>
                      <span className="text-white/45 block text-[10px]">PARTY &amp; ZONE</span>
                      <span className="font-bold">
                        {res.guests} Guests · {res.seatingZone}
                      </span>
                    </div>
                  </div>
                  {res.specialRequest && (
                    <p className="mt-2.5 text-xs text-white/75 italic">
                      “{res.specialRequest}” ({res.occasion})
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
                  {(['Confirmed', 'Seated', 'Cancelled'] as ReservationStatus[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        updateReservationStatus(res.id, st);
                        showToast(`Booking ${res.bookingCode} marked ${st}`);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        res.status === st
                          ? 'bg-[#C8102E] text-white'
                          : 'bg-white/8 hover:bg-white/15 text-white/80'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <a
                    href={buildCustomerWhatsAppConfirmUrl(
                      res.guestPhone,
                      `Hello ${res.guestName}! Your table reservation ${res.bookingCode} at THAIZEN for ${res.guests} guests on ${res.date} at ${res.timeSlot} (${res.seatingZone}) is CONFIRMED. We look forward to hosting you!`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25D366]/20 text-[#25D366] text-[11px] font-bold hover:bg-[#25D366] hover:text-[#071A0E] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Confirm WA
                  </a>
                </div>
              </div>
            ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MENU MANAGER (CRUD) */}
        {tab === 'menu' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-white/60">
                Changes sync immediately with the live storefront menu &amp; Lazy Susan.
              </p>
              <button
                type="button"
                onClick={openNewDishModal}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FACC15] hover:bg-[#fde047] text-[#140A0C] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Add New Dish
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {menu.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#181012] border border-white/10 p-4 flex items-center gap-3.5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-full object-cover border border-white/15 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-sm truncate">{item.name}</h4>
                    </div>
                    <p className="text-[11px] text-white/55">
                      {item.cuisine} · {item.category}
                    </p>
                    <p className="font-display text-xl text-[#FACC15] mt-0.5">
                      {formatBDT(item.priceBDT)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        saveMenuItem({ ...item, available: !item.available });
                        showToast(`${item.name} ${item.available ? 'hidden' : 'enabled'}`);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                        item.available
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/10 text-white/45'
                      }`}
                    >
                      {item.available ? 'In Stock' : 'Sold Out'}
                    </button>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoSizeKB(null);
                          setEditingDish(item);
                          setIsDishModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-white/80 cursor-pointer"
                        title="Edit dish"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteMenuItem(item.id);
                          showToast(`Deleted ${item.name}`);
                        }}
                        className="p-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/30 text-red-300 cursor-pointer"
                        title="Delete dish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: bKash & NOTIFICATION SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-3xl rounded-3xl bg-[#181012] border border-white/10 p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center gap-3 pb-4 border-b border-white/10">
              <div className="w-10 h-10 rounded-xl bg-[#E2136E] flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-display text-2xl tracking-wide">
                  bKash, WHATSAPP &amp; EMAIL SETTINGS
                </h2>
                <p className="text-xs text-white/55">
                  Update your live bKash Send Money number, WhatsApp alert number &amp; free Web3Forms key anytime.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#ff70ae] block mb-1.5">
                  bKash Send Money Number *
                </label>
                <input
                  type="text"
                  required
                  value={settingsForm.bkashNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, bkashNumber: e.target.value })
                  }
                  placeholder="017XXXXXXXX"
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-[#E2136E]/50 focus:border-[#ff70ae] outline-none text-sm font-mono text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-white/75 block mb-1.5">
                  bKash Account Type
                </label>
                <select
                  value={settingsForm.bkashAccountType}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      bkashAccountType: e.target.value as SiteSettings['bkashAccountType'],
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#241619] border border-white/15 outline-none text-sm text-white"
                >
                  <option value="Personal (Send Money)">Personal (Send Money)</option>
                  <option value="Merchant (Payment)">Merchant (Payment)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-[#25D366] block mb-1.5">
                  WhatsApp Notification Number (with country code)
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  placeholder="88017XXXXXXXX"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 outline-none text-sm font-mono text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-white/75 block mb-1.5">
                  Restaurant Contact Email
                </label>
                <input
                  type="email"
                  value={settingsForm.restaurantEmail}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, restaurantEmail: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 outline-none text-sm text-white"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#FACC15] block mb-1.5">
                  Free Automatic Email Key (Web3Forms Access Key)
                </label>
                <input
                  type="text"
                  value={settingsForm.web3FormsKey}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, web3FormsKey: e.target.value })
                  }
                  placeholder="Paste free key from web3forms.com (instant email on every order & booking)"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 outline-none text-sm font-mono text-white"
                />
                <p className="text-[11px] text-white/45 mt-1">
                  100% Free forever: visit web3forms.com, enter your Gmail, and paste the Access Key here.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-white/75 block mb-1.5">
                  Restaurant Address
                </label>
                <input
                  type="text"
                  value={settingsForm.address}
                  onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 outline-none text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-white/75 block mb-1.5">
                  VAT Percentage (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={settingsForm.vatPercent}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, vatPercent: Number(e.target.value) || 0 })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white/8 border border-white/15 outline-none text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#C8102E] hover:bg-[#9B0B23] text-white text-xs font-extrabold uppercase tracking-wider shadow-lg cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {savingSettings ? 'Saving...' : 'Save Live Settings'}
            </button>
          </form>
        )}
      </main>

      {/* ADD / EDIT DISH MODAL */}
      {isDishModalOpen && editingDish && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveDish}
            className="w-full max-w-lg rounded-3xl bg-[#1A1113] border border-white/15 p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">SAVE MENU DISH</h3>
              <button
                type="button"
                onClick={() => setIsDishModalOpen(false)}
                className="p-2 rounded-full bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Dish Name *"
                value={editingDish.name}
                onChange={(e) => setEditingDish({ ...editingDish, name: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm sm:col-span-2"
              />
              <select
                value={editingDish.cuisine}
                onChange={(e) =>
                  setEditingDish({ ...editingDish, cuisine: e.target.value as CuisineType })
                }
                className="px-3.5 py-2.5 rounded-xl bg-[#26171A] border border-white/15 text-sm"
              >
                <option value="Chinese">Chinese</option>
                <option value="Thai">Thai</option>
                <option value="Fusion">Fusion</option>
              </select>
              <select
                value={editingDish.category}
                onChange={(e) =>
                  setEditingDish({ ...editingDish, category: e.target.value as MenuCategory })
                }
                className="px-3.5 py-2.5 rounded-xl bg-[#26171A] border border-white/15 text-sm"
              >
                {[
                  'Soups & Starters',
                  'Salads & Sizzlers',
                  'Fried Rice & Chowmein',
                  'Curries & Wok Mains',
                  'Drinks & Mocktails',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="number"
                required
                placeholder="Price in BDT"
                value={editingDish.priceBDT}
                onChange={(e) =>
                  setEditingDish({ ...editingDish, priceBDT: Number(e.target.value) })
                }
                className="px-3.5 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm"
              />
              <input
                type="text"
                placeholder="Prep time (e.g. 15 min)"
                value={editingDish.prepTime}
                onChange={(e) => setEditingDish({ ...editingDish, prepTime: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Dish Description"
                value={editingDish.description}
                onChange={(e) => setEditingDish({ ...editingDish, description: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm sm:col-span-2"
              />
              <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10">
                <span className="text-xs font-bold text-white/75">Spice Level</span>
                <div className="flex items-center gap-1">
                  {([0, 1, 2, 3] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEditingDish({ ...editingDish, spiceLevel: lvl })}
                      className={`w-7 h-7 rounded-lg text-xs font-extrabold cursor-pointer ${
                        editingDish.spiceLevel === lvl
                          ? 'bg-[#C8102E] text-white'
                          : 'bg-white/10 text-white/60 hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editingDish.inHeroWheel)}
                  onChange={(e) =>
                    setEditingDish({ ...editingDish, inHeroWheel: e.target.checked })
                  }
                  className="accent-[#C8102E] w-4 h-4"
                />
                <span className="text-xs font-bold text-white/85">Show in Hero Wheel</span>
              </label>
            </div>

            {/* DISH PHOTO UPLOAD + LIVE PREVIEW + URL + PRESETS */}
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3.5">
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-[#FACC15] bg-black/40 shrink-0 shadow-lg">
                  <img
                    src={editingDish.image}
                    alt="Dish preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#FACC15] flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" /> Dish Photo
                  </span>
                  <p className="text-[11px] text-white/60 mt-0.5">
                    Upload from PC/Phone (auto center-cropped &amp; compressed to fast WebP).
                  </p>
                  {photoSizeKB !== null && (
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                      Optimized · {photoSizeKB} KB WebP
                    </span>
                  )}
                </div>
              </div>

              {/* Drag & Drop / File Picker Upload Button */}
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDishPhotoFile(e.dataTransfer.files?.[0]);
                }}
                className="flex flex-col items-center justify-center gap-1.5 py-4 px-4 rounded-xl border-2 border-dashed border-white/20 hover:border-[#FACC15] bg-black/25 hover:bg-black/40 transition-colors cursor-pointer text-center"
              >
                <Upload className="w-5 h-5 text-[#FACC15]" />
                <span className="text-xs font-bold text-white">
                  {uploadingPhoto
                    ? 'Optimizing photo to WebP...'
                    : 'Click to Upload Dish Photo or Drag & Drop'}
                </span>
                <span className="text-[10px] text-white/45">
                  JPG, PNG, WebP · Auto-compressed for free Firebase Firestore
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleDishPhotoFile(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>

              {/* Or Paste Direct Image URL */}
              <div className="relative">
                <Link2 className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Or paste image URL (https://...)"
                  value={editingDish.image.startsWith('data:') ? '' : editingDish.image}
                  onChange={(e) => {
                    setPhotoSizeKB(null);
                    setEditingDish({ ...editingDish, image: e.target.value });
                  }}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/35 border border-white/15 focus:border-[#FACC15] outline-none text-xs text-white placeholder:text-white/35"
                />
              </div>

              {/* Quick Local Presets */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-white/50 block mb-2">
                  Or Pick from Built-in Kitchen Photos
                </span>
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5">
                  {IMAGE_PRESETS.map((img) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => {
                        setPhotoSizeKB(null);
                        setEditingDish({ ...editingDish, image: img });
                      }}
                      className={`rounded-full p-0.5 border-2 cursor-pointer transition-transform hover:scale-105 ${
                        editingDish.image === img ? 'border-[#FACC15]' : 'border-transparent'
                      }`}
                    >
                      <img src={img} alt="" className="w-9 h-9 rounded-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#C8102E] hover:bg-[#9B0B23] text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" /> Save Dish to Firebase
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
