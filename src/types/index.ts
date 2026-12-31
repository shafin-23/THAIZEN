export type CurrencyCode = 'BDT' | 'USD' | 'INR' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromBDT: number; // 1 BDT -> currency
  flag: string;
}

export type CuisineType = 'Chinese' | 'Thai' | 'Fusion';

export type MenuCategory =
  | 'Soups & Starters'
  | 'Salads & Sizzlers'
  | 'Fried Rice & Chowmein'
  | 'Curries & Wok Mains'
  | 'Drinks & Mocktails';

export interface MenuItem {
  id: string;
  name: string;
  shortName: string;
  cuisine: CuisineType;
  category: MenuCategory;
  priceBDT: number;
  description: string;
  tastingNotes: string[];
  accentColor: string;
  image: string;
  spiceLevel: 0 | 1 | 2 | 3;
  isVeg?: boolean;
  isChefSpecial?: boolean;
  inHeroWheel?: boolean;
  available: boolean;
  prepTime: string;
}

export interface FeastPack {
  id: string;
  name: string;
  subtitle: string;
  serves: string;
  priceBDT: number;
  originalPriceBDT: number;
  cuisine: CuisineType;
  tag: string;
  image: string;
  includes: string[];
}

export interface DrinkItem {
  id: string;
  number: string;
  name: string;
  cuisine: CuisineType;
  drinkType: 'Mocktail & Tea' | 'Coffee';
  subtitle: string;
  notes: string;
  priceBDT: number;
  image: string;
  accent: string;
}

export interface CustomerProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  isDemo?: boolean;
}

export interface CartItem {
  id: string;
  name: string;
  image: string;
  priceBDT: number;
  quantity: number;
  category: string;
  cuisine?: CuisineType;
}

export type OrderStatus =
  | 'Pending Verification'
  | 'Confirmed'
  | 'Preparing'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';

export type PaymentMethod = 'bKash' | 'Cash (Dine-In)' | 'Nagad' | 'Rocket' | 'Card' | 'Stripe';

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  orderType: 'Delivery' | 'Pickup' | 'Dine-In Preorder';
  notes?: string;
  items: CartItem[];
  subtotalBDT: number;
  vatBDT: number;
  totalBDT: number;
  displayCurrency: CurrencyCode;
  paymentMethod: PaymentMethod;
  bkashSenderNumber: string;
  bkashTrxId: string;
  paymentVerified: boolean;
  status: OrderStatus;
  createdAt: string;
}

export type ReservationStatus = 'Pending' | 'Confirmed' | 'Seated' | 'Cancelled';

export interface ReservationRecord {
  id: string;
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  date: string;
  timeSlot: string;
  guests: number;
  seatingZone: string;
  occasion: string;
  specialRequest?: string;
  status: ReservationStatus;
  createdAt: string;
}

export interface SiteSettings {
  restaurantName: string;
  tagline: string;
  bkashNumber: string;
  bkashAccountType: 'Personal (Send Money)' | 'Merchant (Payment)';
  whatsappNumber: string;
  restaurantEmail: string;
  web3FormsKey: string;
  address: string;
  openingHours: string;
  vatPercent: number;
  blockedSlots?: string[]; // format: "YYYY-MM-DD|TIME_SLOT|ZONE_ID"
}
