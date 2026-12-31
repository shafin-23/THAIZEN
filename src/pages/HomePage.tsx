import React, { useState } from 'react';
import { Preloader } from '../components/Preloader';
import { Navbar } from '../components/Navbar';
import { HeroLazySusan } from '../components/HeroLazySusan';
import { MarqueeStrip } from '../components/MarqueeStrip';
import { SetYourTable } from '../components/SetYourTable';
import { FeastCombos } from '../components/FeastCombos';
import { DiningAccordion } from '../components/DiningAccordion';
import { MenuFlipBook } from '../components/MenuFlipBook';
import { BookTableSection } from '../components/BookTableSection';
import { DrinksShowcase } from '../components/DrinksShowcase';
import { SpecialsBanner } from '../components/SpecialsBanner';
import { Footer } from '../components/Footer';
import { CheckoutModal } from '../components/CheckoutModal';
import { FloatingMobileCartBar } from '../components/FloatingMobileCartBar';
import { CustomerAccountModal } from '../components/CustomerAccountModal';

export const HomePage: React.FC = () => {
  const [preloaderDone, setPreloaderDone] = useState<boolean>(() => {
    return sessionStorage.getItem('thaizen_intro_seen') === '1';
  });

  const handlePreloaderComplete = () => {
    sessionStorage.setItem('thaizen_intro_seen', '1');
    setPreloaderDone(true);
  };

  return (
    <div className="min-h-screen bg-[#0D0A0B]">
      {!preloaderDone && <Preloader onComplete={handlePreloaderComplete} />}

      <Navbar />

      <main>
        {/* 1. Interactive Rotating Lazy Susan Hero */}
        <HeroLazySusan />

        {/* Crimson Ticker Ribbon */}
        <MarqueeStrip variant="crimson" />

        {/* 2. Interactive "Set Your Own Table" Live Plate Builder */}
        <SetYourTable />

        {/* 3. Dark Editorial Chef's Feast Combos */}
        <FeastCombos />

        {/* 4. "Dining at The Wok" Expanding Slice Accordion Gallery */}
        <DiningAccordion />

        {/* 5. "Open The Book" 3D Interactive Page-Flipping Menu Book */}
        <MenuFlipBook />

        {/* 6. "Book a Table" Interactive Reservation System */}
        <BookTableSection />

        {/* Scrolling Drinks Marquee */}
        <MarqueeStrip
          variant="dark"
          reverse
          items={[
            'CHILI MANGO COOLER',
            'LYCHEE ROSE MOJITO',
            'CHIANG MAI THAI ICED TEA',
            'ICED CARAMEL MACCHIATO',
            'CLASSIC DHAKA COLD COFFEE',
            'SIGNATURE HOT CAPPUCCINO',
            '100% HALAL MOCKTAILS & COFFEE',
          ]}
        />

        {/* 7. "Wildly Delicious" Drinks & Thai Tea Showcase */}
        <DrinksShowcase />

        {/* 8. "Every Night Has a Mood" Interactive Specials Banner */}
        <SpecialsBanner />
      </main>

      <Footer />

      {/* Global bKash + Multi-Gateway Checkout & Optional Customer Tracker Modals */}
      <CheckoutModal />
      <CustomerAccountModal />
      <FloatingMobileCartBar />
    </div>
  );
};
