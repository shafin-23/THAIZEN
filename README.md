# THAIZEN — Authentic Taste, Unforgettable Moments

An interactive, production-grade 100% Halal Chinese & Thai restaurant web application built with **React 19, TypeScript, Tailwind CSS v4, Framer Motion, and Firebase**.

## Key Features
- **Animated Wok & Flame Preloader**
- **Interactive Rotating Lazy Susan Hero** (8 Chinese & Thai signature dishes)
- **"Set Your Own Table" Visual Order Builder** (dishes physically animate onto the live circular dining table + live receipt)
- **Multi-Currency Switcher** (`BDT ৳`, `USD $`, `INR ₹`, `EUR €`, `GBP £`) synced across every menu, cart & checkout view
- **Chef's Feast Combos** + **"Dining at The Wok" Expanding Accordion Gallery**
- **"Open The Book" 3D Page-Flipping Menu Book**
- **"Book a Table" Interactive Reservation System** (date, time slot, guests, seating zone, occasion)
- **Online Checkout with Active bKash Send Money** (1-click number copy, exact BDT calculation, sender number & TrxID verification) + Showcase badges for Nagad, Rocket, Visa/Mastercard & Stripe (*Coming Soon*)
- **Free Notifications**: Instant **WhatsApp** formatted order & reservation receipts (`wa.me`) + **Free Automatic Email Alerts** via [Web3Forms](https://web3forms.com/)
- **Firebase Admin Panel (`/admin`)**: Real-time Orders & bKash TrxID Verification, Table Reservations Manager, Menu CRUD, and live bKash/WhatsApp/Email Settings

## Quick Setup for Live Deployment

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add your **Firebase** web app keys (from Firebase Console → Project Settings → Web App), enable **Firestore Database** and **Email/Password Authentication**.
3. (Optional, 100% Free) Get an Access Key at [https://web3forms.com/](https://web3forms.com/) and paste it into `VITE_WEB3FORMS_ACCESS_KEY` (or directly in `/admin` → **bKash & Notifications**).
4. Set your real **bKash Send Money Number** and **WhatsApp Number** in `.env` or live inside `/admin` → **bKash & Notifications**.
5. Run locally:
   ```bash
   npm install
   npm run dev
   ```
6. Deploy to **Vercel**:
   - Push this folder to GitHub → Import in Vercel → Add the environment variables from `.env` → Deploy! (`vercel.json` is already configured for SPA routing and immutable image caching.)
