import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import {
  MenuItem,
  OrderRecord,
  OrderStatus,
  ReservationRecord,
  ReservationStatus,
  SiteSettings,
} from '../types';
import { DEFAULT_SITE_SETTINGS, INITIAL_MENU_ITEMS } from '../data/menuData';

export const SEATING_ZONE_CAPACITIES: Record<string, number> = {
  'Lantern Courtyard': 16,
  'Chef’s Wok Counter': 8,
  'Private Tatami Suite': 12,
  'Skyline Terrace': 16,
};

const LS_KEYS = {
  MENU: 'thewok_menu_v3',
  ORDERS: 'thewok_orders_v3',
  RESERVATIONS: 'thewok_reservations_v4',
  SETTINGS: 'thaizen_settings_v2',
};

// Start clean with zero fake orders/bookings so every count & seat availability is 100% real!
const SEED_ORDERS: OrderRecord[] = [];

const SEED_RESERVATIONS: ReservationRecord[] = [];

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('thewok-local-sync', { detail: key }));
  } catch {
    // ignore storage quota errors
  }
}

// ---------------------------------------------------------------------------
// MENU ITEMS
// ---------------------------------------------------------------------------
export function subscribeMenu(callback: (items: MenuItem[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    const ref = collection(db, 'menu');
    return onSnapshot(
      ref,
      async (snap) => {
        if (snap.empty) {
          callback(INITIAL_MENU_ITEMS);
          // Auto-seed initial menu into Firestore when Admin is authenticated
          try {
            await Promise.all(
              INITIAL_MENU_ITEMS.map((item) => setDoc(doc(db!, 'menu', item.id), item))
            );
          } catch {
            // Public visitor cannot write /menu (protected by firestore.rules); seeds automatically on first Admin login
          }
        } else {
          const items = snap.docs.map((d) => ({ ...d.data(), id: d.id } as MenuItem));
          callback(items);
        }
      },
      () => callback(readLocal(LS_KEYS.MENU, INITIAL_MENU_ITEMS))
    );
  }

  const emit = () => callback(readLocal(LS_KEYS.MENU, INITIAL_MENU_ITEMS));
  emit();
  const handler = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (!detail || detail === LS_KEYS.MENU) emit();
  };
  const storageHandler = (e: StorageEvent) => {
    if (!e.key || e.key === LS_KEYS.MENU) emit();
  };
  window.addEventListener('thewok-local-sync', handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener('thewok-local-sync', handler);
    window.removeEventListener('storage', storageHandler);
  };
}

export async function saveMenuItem(item: MenuItem): Promise<void> {
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'menu', item.id), item);
    return;
  }
  const list = readLocal<MenuItem[]>(LS_KEYS.MENU, INITIAL_MENU_ITEMS);
  const idx = list.findIndex((x) => x.id === item.id);
  const updated = idx >= 0 ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];
  writeLocal(LS_KEYS.MENU, updated);
}

export async function deleteMenuItem(id: string): Promise<void> {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, 'menu', id));
    return;
  }
  const list = readLocal<MenuItem[]>(LS_KEYS.MENU, INITIAL_MENU_ITEMS);
  writeLocal(
    LS_KEYS.MENU,
    list.filter((x) => x.id !== id)
  );
}

// ---------------------------------------------------------------------------
// ORDERS
// ---------------------------------------------------------------------------
export function subscribeOrders(callback: (orders: OrderRecord[]) => void): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...d.data(), id: d.id } as OrderRecord));
        callback(list);
      },
      () => callback(readLocal(LS_KEYS.ORDERS, SEED_ORDERS))
    );
  }

  const emit = () => callback(readLocal(LS_KEYS.ORDERS, SEED_ORDERS));
  emit();
  const handler = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (!detail || detail === LS_KEYS.ORDERS) emit();
  };
  const storageHandler = (e: StorageEvent) => {
    if (!e.key || e.key === LS_KEYS.ORDERS) emit();
  };
  window.addEventListener('thewok-local-sync', handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener('thewok-local-sync', handler);
    window.removeEventListener('storage', storageHandler);
  };
}

export async function createOrder(order: OrderRecord): Promise<void> {
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'orders', order.id), order);
    return;
  }
  const list = readLocal<OrderRecord[]>(LS_KEYS.ORDERS, SEED_ORDERS);
  writeLocal(LS_KEYS.ORDERS, [order, ...list]);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  paymentVerified?: boolean
): Promise<void> {
  if (isFirebaseConfigured && db) {
    const payload: Partial<OrderRecord> = { status };
    if (typeof paymentVerified === 'boolean') payload.paymentVerified = paymentVerified;
    await updateDoc(doc(db, 'orders', id), payload);
    return;
  }
  const list = readLocal<OrderRecord[]>(LS_KEYS.ORDERS, SEED_ORDERS);
  const updated = list.map((o) =>
    o.id === id
      ? {
          ...o,
          status,
          paymentVerified: typeof paymentVerified === 'boolean' ? paymentVerified : o.paymentVerified,
        }
      : o
  );
  writeLocal(LS_KEYS.ORDERS, updated);
}

// ---------------------------------------------------------------------------
// RESERVATIONS
// ---------------------------------------------------------------------------
export function subscribeReservations(
  callback: (reservations: ReservationRecord[]) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, 'reservations'), orderBy('createdAt', 'desc'));
    return onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ ...d.data(), id: d.id } as ReservationRecord));
        callback(list);
      },
      () => callback(readLocal(LS_KEYS.RESERVATIONS, SEED_RESERVATIONS))
    );
  }

  const emit = () => callback(readLocal(LS_KEYS.RESERVATIONS, SEED_RESERVATIONS));
  emit();
  const handler = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (!detail || detail === LS_KEYS.RESERVATIONS) emit();
  };
  const storageHandler = (e: StorageEvent) => {
    if (!e.key || e.key === LS_KEYS.RESERVATIONS) emit();
  };
  window.addEventListener('thewok-local-sync', handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener('thewok-local-sync', handler);
    window.removeEventListener('storage', storageHandler);
  };
}

export async function createReservation(reservation: ReservationRecord): Promise<void> {
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'reservations', reservation.id), reservation);
    return;
  }
  const list = readLocal<ReservationRecord[]>(LS_KEYS.RESERVATIONS, SEED_RESERVATIONS);
  writeLocal(LS_KEYS.RESERVATIONS, [reservation, ...list]);
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatus
): Promise<void> {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, 'reservations', id), { status });
    return;
  }
  const list = readLocal<ReservationRecord[]>(LS_KEYS.RESERVATIONS, SEED_RESERVATIONS);
  writeLocal(
    LS_KEYS.RESERVATIONS,
    list.map((r) => (r.id === id ? { ...r, status } : r))
  );
}

// ---------------------------------------------------------------------------
// SITE SETTINGS (bKash Number, WhatsApp, Email Key, Hours)
// ---------------------------------------------------------------------------
export function subscribeSettings(callback: (settings: SiteSettings) => void): () => void {
  if (isFirebaseConfigured && db) {
    const ref = doc(db, 'settings', 'main');
    return onSnapshot(
      ref,
      async (snap) => {
        if (!snap.exists()) {
          callback(DEFAULT_SITE_SETTINGS);
          try {
            await setDoc(ref, DEFAULT_SITE_SETTINGS);
          } catch {
            // Protected by firestore.rules; seeds automatically on first Admin login
          }
        } else {
          callback({ ...DEFAULT_SITE_SETTINGS, ...(snap.data() as Partial<SiteSettings>) });
        }
      },
      () => callback(readLocal(LS_KEYS.SETTINGS, DEFAULT_SITE_SETTINGS))
    );
  }

  const emit = () => callback(readLocal(LS_KEYS.SETTINGS, DEFAULT_SITE_SETTINGS));
  emit();
  const handler = (e: Event) => {
    const detail = (e as CustomEvent).detail;
    if (!detail || detail === LS_KEYS.SETTINGS) emit();
  };
  const storageHandler = (e: StorageEvent) => {
    if (!e.key || e.key === LS_KEYS.SETTINGS) emit();
  };
  window.addEventListener('thewok-local-sync', handler);
  window.addEventListener('storage', storageHandler);
  return () => {
    window.removeEventListener('thewok-local-sync', handler);
    window.removeEventListener('storage', storageHandler);
  };
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  if (isFirebaseConfigured && db) {
    await setDoc(doc(db, 'settings', 'main'), settings, { merge: true });
    return;
  }
  writeLocal(LS_KEYS.SETTINGS, settings);
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (!isFirebaseConfigured || !db) return false;
  try {
    await getDoc(doc(db, 'settings', 'main'));
    await getDocs(collection(db, 'menu'));
    return true;
  } catch {
    return false;
  }
}
