import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  CartItem,
  CurrencyCode,
  CurrencyConfig,
  CustomerProfile,
  MenuItem,
  SiteSettings,
} from '../types';
import { DEFAULT_SITE_SETTINGS, INITIAL_MENU_ITEMS } from '../data/menuData';
import { subscribeMenu, subscribeSettings } from '../services/database';
import { auth, isFirebaseConfigured } from '../services/firebase';

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  BDT: { code: 'BDT', symbol: '৳', label: 'BDT (৳)', rateFromBDT: 1, flag: '🇧🇩' },
  USD: { code: 'USD', symbol: '$', label: 'USD ($)', rateFromBDT: 0.0083, flag: '🇺🇸' },
  INR: { code: 'INR', symbol: '₹', label: 'INR (₹)', rateFromBDT: 0.71, flag: '🇮🇳' },
  EUR: { code: 'EUR', symbol: '€', label: 'EUR (€)', rateFromBDT: 0.0076, flag: '🇪🇺' },
  GBP: { code: 'GBP', symbol: '£', label: 'GBP (£)', rateFromBDT: 0.0065, flag: '🇬🇧' },
};

const CUSTOMER_STORAGE_KEY = 'thewok_customer_v1';

interface AppContextValue {
  currency: CurrencyConfig;
  setCurrencyCode: (code: CurrencyCode) => void;
  formatPrice: (amountBDT: number) => string;
  formatBDT: (amountBDT: number) => string;
  menuItems: MenuItem[];
  settings: SiteSettings;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  replaceCartWithItems: (items: CartItem[]) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotalBDT: number;
  vatBDT: number;
  totalBDT: number;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;
  accountDefaultTab: 'track' | 'account';
  openOrderTracker: (orderCode?: string) => void;
  trackedOrderCode: string;
  setTrackedOrderCode: (code: string) => void;
  customer: CustomerProfile | null;
  signInDemoCustomer: (name?: string, phone?: string, email?: string) => void;
  signInCustomerEmail: (email: string, password: string) => Promise<void>;
  signUpCustomerEmail: (name: string, email: string, password: string, phone: string) => Promise<void>;
  signInCustomerGoogle: () => Promise<void>;
  updateCustomerProfile: (partial: Partial<CustomerProfile>) => void;
  signOutCustomer: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currencyCode, setCurrencyCodeState] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem('thewok_currency') as CurrencyCode | null;
    return saved && CURRENCIES[saved] ? saved : 'BDT';
  });

  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('thewok_cart_v3');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [customer, setCustomer] = useState<CustomerProfile | null>(() => {
    try {
      const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CustomerProfile) : null;
    } catch {
      return null;
    }
  });

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [accountDefaultTab, setAccountDefaultTab] = useState<'track' | 'account'>('track');
  const [trackedOrderCode, setTrackedOrderCode] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubMenu = subscribeMenu(setMenuItems);
    const unsubSettings = subscribeSettings(setSettings);
    return () => {
      unsubMenu();
      unsubSettings();
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    return onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setCustomer((prev) => {
          const next: CustomerProfile = {
            uid: fbUser.uid,
            name: fbUser.displayName || prev?.name || fbUser.email?.split('@')[0] || 'Guest',
            email: fbUser.email || prev?.email || '',
            phone: prev?.phone || '',
            address: prev?.address || '',
            isDemo: false,
          };
          localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(next));
          return next;
        });
      }
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('thewok_cart_v3', JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const setCurrencyCode = (code: CurrencyCode) => {
    setCurrencyCodeState(code);
    localStorage.setItem('thewok_currency', code);
  };

  const currency = CURRENCIES[currencyCode];

  const formatPrice = (amountBDT: number) => {
    const converted = amountBDT * currency.rateFromBDT;
    if (currency.code === 'BDT' || currency.code === 'INR') {
      return `${currency.symbol}${Math.round(converted).toLocaleString()}`;
    }
    return `${currency.symbol}${converted.toFixed(2)}`;
  };

  const formatBDT = (amountBDT: number) => `৳${Math.round(amountBDT).toLocaleString()}`;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    showToast(`Added ${item.name} to your table`);
  };

  const replaceCartWithItems = (items: CartItem[]) => {
    setCart(items.map((i) => ({ ...i })));
    showToast('Previous order loaded into your table!');
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const openOrderTracker = (orderCode?: string) => {
    if (orderCode) setTrackedOrderCode(orderCode);
    setAccountDefaultTab('track');
    setIsAccountOpen(true);
  };

  const saveCustomerLocal = (profile: CustomerProfile | null) => {
    setCustomer(profile);
    if (profile) {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    }
  };

  const signInDemoCustomer = (
    name = 'Arafat Rahman',
    phone = '01712-345678',
    email = 'arafat.demo@example.com'
  ) => {
    saveCustomerLocal({
      uid: 'demo-customer-1',
      name,
      email,
      phone,
      address: 'House 19, Road 7, Gulshan-1, Dhaka',
      isDemo: true,
    });
    showToast(`Welcome back, ${name.split(' ')[0]}!`);
  };

  const signInCustomerEmail = async (email: string, password: string) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, password);
      showToast('Signed in to your account!');
      return;
    }
    const cleanName = email.split('@')[0].replace(/[._-]/g, ' ');
    const prettyName = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
    signInDemoCustomer(prettyName, '01712-345678', email);
  };

  const signUpCustomerEmail = async (
    name: string,
    email: string,
    password: string,
    phone: string
  ) => {
    if (isFirebaseConfigured && auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      saveCustomerLocal({
        uid: cred.user.uid,
        name,
        email,
        phone,
        address: '',
        isDemo: false,
      });
      showToast(`Account created! Welcome, ${name.split(' ')[0]}`);
      return;
    }
    saveCustomerLocal({
      uid: `local-${Date.now()}`,
      name,
      email,
      phone,
      address: '',
      isDemo: true,
    });
    showToast(`Account created! Welcome, ${name.split(' ')[0]}`);
  };

  const signInCustomerGoogle = async () => {
    if (isFirebaseConfigured && auth) {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      showToast('Signed in with Google!');
      return;
    }
    signInDemoCustomer('Arafat Rahman', '01712-345678', 'arafat.demo@example.com');
  };

  const updateCustomerProfile = (partial: Partial<CustomerProfile>) => {
    if (!customer) return;
    saveCustomerLocal({ ...customer, ...partial });
    showToast('Profile details saved!');
  };

  const signOutCustomer = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth).catch(() => {});
    }
    saveCustomerLocal(null);
    showToast('Signed out cleanly');
  };

  const { cartCount, subtotalBDT, vatBDT, totalBDT } = useMemo(() => {
    const count = cart.reduce((acc, i) => acc + i.quantity, 0);
    const sub = cart.reduce((acc, i) => acc + i.priceBDT * i.quantity, 0);
    const vat = Math.round((sub * (settings.vatPercent || 5)) / 100);
    return {
      cartCount: count,
      subtotalBDT: sub,
      vatBDT: vat,
      totalBDT: sub + vat,
    };
  }, [cart, settings.vatPercent]);

  return (
    <AppContext.Provider
      value={{
        currency,
        setCurrencyCode,
        formatPrice,
        formatBDT,
        menuItems,
        settings,
        cart,
        addToCart,
        replaceCartWithItems,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotalBDT,
        vatBDT,
        totalBDT,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isAccountOpen,
        setIsAccountOpen,
        accountDefaultTab,
        openOrderTracker,
        trackedOrderCode,
        setTrackedOrderCode,
        customer,
        signInDemoCustomer,
        signInCustomerEmail,
        signUpCustomerEmail,
        signInCustomerGoogle,
        updateCustomerProfile,
        signOutCustomer,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
