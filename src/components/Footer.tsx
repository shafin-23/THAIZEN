import React from 'react';
import { Link } from 'react-router-dom';
import { Flame, MapPin, Clock, Phone, Mail, ShieldCheck, MessageCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { settings } = useApp();
  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, '')}`;

  return (
    <footer className="bg-[#0B0607] text-white border-t border-white/10 pb-20 sm:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Brand */}
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#C8102E] flex items-center justify-center">
              <Flame className="w-6 h-6 text-[#FACC15] fill-[#FACC15]" />
            </div>
            <div>
              <span className="font-display text-3xl tracking-wider block leading-none">
                {settings.restaurantName}
              </span>
              <span className="text-[10px] tracking-[0.28em] text-[#FACC15] uppercase">
                {settings.tagline}
              </span>
            </div>
          </div>
          <p className="mt-4 text-sm text-white/65 max-w-sm leading-relaxed">
            Where high-flame Cantonese wok mastery meets royal Bangkok spice. Interactive online
            ordering, live table building, 3D menu tasting &amp; instant reservations.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-[#081C0E] border border-[#25D366]/30 text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Concierge
            </a>
          </div>
        </div>

        {/* Navigation */}
        <div className="md:col-span-3">
          <h4 className="font-condensed text-lg tracking-widest uppercase text-[#FACC15] mb-4">
            Explore
          </h4>
          <ul className="space-y-2.5 text-sm text-white/70">
            <li><a href="#hero" className="hover:text-white transition-colors">Lazy Susan Showcase</a></li>
            <li><a href="#build-table" className="hover:text-white transition-colors">Set Your Own Table</a></li>
            <li><a href="#feasts" className="hover:text-white transition-colors">Chef Feast Combos</a></li>
            <li><a href="#menu-book" className="hover:text-white transition-colors">3D Interactive Menu</a></li>
            <li><a href="#book-table" className="hover:text-white transition-colors">Book a Table</a></li>
            <li><a href="#drinks" className="hover:text-white transition-colors">Elixir &amp; Thai Tea Bar</a></li>
          </ul>
        </div>

        {/* Contact & Payment Info */}
        <div className="md:col-span-4 space-y-3 text-sm text-white/70">
          <h4 className="font-condensed text-lg tracking-widest uppercase text-[#FACC15] mb-4">
            Visit &amp; Contact
          </h4>
          <p className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
            <span>{settings.address}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#C8102E] shrink-0" />
            <span>{settings.openingHours}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-[#C8102E] shrink-0" />
            <span>bKash Send Money: {settings.bkashNumber}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
            <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
              WhatsApp: +{settings.whatsappNumber.replace(/[^\d]/g, '')}
            </a>
          </p>
          <p className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#C8102E] shrink-0" />
            <span>{settings.restaurantEmail}</span>
          </p>

          <div className="pt-3 flex flex-wrap gap-1.5">
            <span className="px-2.5 py-1 rounded bg-[#E2136E] text-white text-[10px] font-extrabold">
              bKash ACTIVE
            </span>
            <span className="px-2.5 py-1 rounded bg-white/10 text-white/60 text-[10px] font-bold">
              Nagad · Soon
            </span>
            <span className="px-2.5 py-1 rounded bg-white/10 text-white/60 text-[10px] font-bold">
              Visa / MC · Soon
            </span>
            <span className="px-2.5 py-1 rounded bg-white/10 text-white/60 text-[10px] font-bold">
              Stripe · Soon
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/45">
          <span>
            © {new Date().getFullYear()} {settings.restaurantName} — Halal Chinese &amp; Thai Kitchen. All rights reserved.
          </span>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-white/45 hover:text-[#FACC15] transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Staff / Admin Portal</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
