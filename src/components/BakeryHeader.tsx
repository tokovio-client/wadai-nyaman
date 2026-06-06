import { motion } from "motion/react";
import { Clock, MapPin, Phone, Truck, Cake } from "lucide-react";
import { useI18n } from "../i18n";

interface BakeryHeaderProps {
  onOrderNowClick: () => void;
}

export function BakeryHeader({ onOrderNowClick }: BakeryHeaderProps) {
  const { t } = useI18n();
  return (
    <header className="relative w-full bg-bakery-light border-b border-bakery-dark/10 overflow-hidden">
      {/* Upper Brand Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 w-full min-h-[580px] text-bakery-dark">
        
        {/* Left Side: Overlapping Images and Brand Badge */}
        <div className="relative lg:col-span-5 bg-gradient-to-br from-amber-50 to-amber-100/50 flex flex-col justify-between p-0 overflow-hidden min-h-[400px] lg:min-h-auto">
          {/* Logo Badge Overlay - top left floating or static */}
          <div className="absolute top-0 left-0 bg-gradient-to-r from-bakery-dark to-stone-900 text-amber-100 px-6 py-5 rounded-br-2xl flex items-center gap-3 shadow-lg z-20">
            <div className="p-1 px-2 border-2 border-amber-400/80 rounded-md">
              <Cake className="w-7 h-7 text-amber-400 stroke-[1.5]" />
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold tracking-wider leading-tight">Wadai Nyaman</h1>
              <p className="text-[10px] uppercase font-mono tracking-widest text-amber-400/80">Bakery</p>
            </div>
          </div>

          {/* Underlay gold-yellow block from design */}
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-bakery-amber/90 z-0"></div>

          {/* Overlapping Bakery Images Grid to mimic the layout in the image */}
          <div className="relative w-full h-full p-6 pt-24 lg:pt-28 flex flex-col justify-center gap-4 z-10">
            
            {/* Row 1: Big Brioche on wooden stand & Bread in basket */}
            <div className="grid grid-cols-2 gap-3">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative rounded-2xl overflow-hidden aspect-square shadow-md border-2 border-white/50"
              >
                <img 
                  src="https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&h=400&fit=crop" 
                  alt="Artisanal Breads" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-550"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="relative rounded-2xl overflow-hidden aspect-square shadow-md border-2 border-white/50"
              >
                <img 
                  src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=400&h=400&fit=crop" 
                  alt="Freshly baked rolls" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-550"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>
              </motion.div>
            </div>

            {/* Row 2: Sliced loaf bread on wooden board (Wide Aspect Ratio) */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative rounded-2xl overflow-hidden h-36 shadow-lg border-2 border-white/80"
            >
              <img 
                src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&h=200&fit=crop" 
                alt="Sourdough Loaf" 
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-550"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 flex justify-between items-end">
                <span className="text-white text-xs font-serif italic">{t("header_fresh_baked_daily")}</span>
                <span className="bg-bakery-amber text-bakery-dark text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">{t("header_badge_premium")}</span>
              </div>
            </motion.div>

          </div>
        </div>

        {/* Right Side: Large Headings & Order Engagement */}
        <div className="lg:col-span-7 flex flex-col justify-center px-6 py-12 lg:px-16 lg:py-20 bg-white">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-6 max-w-xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 rounded-full">
              <span className="w-2 h-2 rounded-full bg-bakery-gold animate-pulse"></span>
              <span className="text-xs font-semibold text-bakery-gold-dark tracking-wider uppercase font-sans">{t("header_badge_artisanal")}</span>
            </div>
            
            <h2 className="font-serif text-5xl lg:text-7xl font-bold text-bakery-dark tracking-tight leading-none text-balance">
              {t("brand_title")} <span className="text-bakery-gold">Bakery</span>
            </h2>
            
            <p className="font-serif text-lg lg:text-xl text-bakery-dark-muted/90 italic font-light leading-relaxed">
              {t("brand_tagline")}
            </p>

            <p className="text-sm text-stone-500 leading-relaxed font-sans max-w-md">
              {t("brand_description")}
            </p>

            <div className="pt-4 flex flex-wrap gap-4 items-center">
              <button
                onClick={onOrderNowClick}
                className="bg-bakery-amber hover:bg-bakery-gold text-bakery-dark hover:text-white font-serif font-bold text-lg px-8 py-4 rounded-full transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
              >
                {t("header_order_now")}
              </button>
              
              <div className="flex -space-x-3 overflow-hidden">
                <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" alt="User" referrerPolicy="no-referrer" />
                <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" alt="User" referrerPolicy="no-referrer" />
                <img className="inline-block h-10 w-10 rounded-full ring-2 ring-white object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop" alt="User" referrerPolicy="no-referrer" />
              </div>
              <div className="text-xs text-stone-500 font-sans">
                <p className="font-semibold text-bakery-dark">{t("header_loved_by_locals")}</p>
                <p>{t("header_orders_count")}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Info bar below Hero */}
      <div className="w-full bg-amber-50/50 border-t border-b border-amber-100 py-5">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm text-bakery-dark-muted font-sans font-medium">
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 rounded-xl text-bakery-gold">
              <Clock className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs text-stone-400 font-normal">{t("header_open_daily")}</p>
              <p className="font-semibold font-serif text-bakery-dark">08:00 - 21:00</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 rounded-xl text-bakery-gold">
              <MapPin className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs text-stone-400 font-normal">{t("header_location")}</p>
              <p className="font-semibold font-serif text-bakery-dark truncate max-w-[160px]" title="Jl. Mangga 3, Berau">Jl. Mangga 3, Berau</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 rounded-xl text-bakery-gold">
              <Phone className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs text-stone-400 font-normal">{t("header_response_time")}</p>
              <p className="font-semibold font-serif text-bakery-dark">{t("header_fast_response")}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 rounded-xl text-bakery-gold">
              <Truck className="w-5 h-5 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs text-stone-400 font-normal">{t("header_logistics")}</p>
              <p className="font-semibold font-serif text-bakery-dark">{t("header_delivery_available")}</p>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}
