import { Clock, Phone, MapPin, Instagram, MessageSquare } from "lucide-react";
import { motion } from "motion/react";
import { useI18n } from "../i18n";

export function OurStory() {
  const { t } = useI18n();
  return (
    <section className="py-20 px-6 bg-bakery-light overflow-hidden">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left: Our Story text and circular cutout bread image */}
        <div className="lg:col-span-7 space-y-8">
          <div className="relative">
            <span className="text-xs font-semibold text-bakery-accent tracking-widest uppercase font-sans">
              {t("story_journey")}
            </span>
            <h3 className="font-serif text-4xl md:text-5xl font-bold text-bakery-dark mt-2">
              {t("story_title")}
            </h3>
            <div className="w-16 h-1 bg-bakery-gold mt-4 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Elegant Circular Cutout Image */}
            <div className="md:col-span-4 flex justify-center">
              <div className="relative w-44 h-44 rounded-full overflow-hidden border-4 border-white shadow-xl ring-8 ring-amber-100/50">
                <img 
                  src="https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=400&fit=crop" 
                  alt="Traditional baking materials" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Custom Human Narrative */}
            <div className="md:col-span-8 text-stone-600 space-y-4 font-sans text-sm md:text-base leading-relaxed">
              <p>
                {t("story_para1")}
              </p>
              <p>
                {t("story_para2")}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Golden Infobox for Hours & Contacts */}
        <div className="lg:col-span-5">
          <motion.div 
            initial={{ opacity: 0, x: 35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", damping: 20 }}
            className="bg-bakery-amber p-8 md:p-10 rounded-[40px] shadow-xl text-white space-y-8"
          >
            {/* Operating Hours Block */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-white/20">
                <Clock className="w-5 h-5 text-amber-100" />
                <h4 className="font-serif text-xl font-bold tracking-tight">{t("story_operating_hours")}</h4>
              </div>
              
              <div className="space-y-2 text-sm font-sans font-medium text-amber-50">
                <div className="flex justify-between">
                  <span>{t("story_mon_fri")}</span>
                  <span className="font-mono">08:00 - 21:00</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("story_sat")}</span>
                  <span className="font-mono">08:00 - 21:00</span>
                </div>
                <div className="flex justify-between">
                  <span>{t("story_sun_holiday")}</span>
                  <span className="font-mono">08:00 - 20:00</span>
                </div>
              </div>
            </div>

            {/* Contact Details Block */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-white/20">
                <Phone className="w-5 h-5 text-amber-100" />
                <h4 className="font-serif text-xl font-bold tracking-tight">{t("story_contacts")}</h4>
              </div>

              <div className="space-y-3 text-sm font-sans">
                <p className="text-amber-100 italic text-xs">{t("story_contacts_desc")}</p>
                
                <div className="flex flex-col gap-2 font-mono">
                  <a 
                    href="https://wa.me/6282256252010" 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex justify-between items-center bg-white/10 hover:bg-white/20 p-2.5 rounded-xl transition duration-300"
                  >
                    <span className="text-amber-50">WA / Tlp 1:</span>
                    <span className="font-semibold text-white">0822-5625-2010</span>
                  </a>
                  
                  <a 
                    href="https://wa.me/6282350035001" 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex justify-between items-center bg-white/10 hover:bg-white/20 p-2.5 rounded-xl transition duration-300"
                  >
                    <span className="text-amber-50">WA / Tlp 2:</span>
                    <span className="font-semibold text-white">0823-5003-5001</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Quick map link */}
            <div className="pt-2">
              <a 
                href="https://maps.google.com/?q=Jl.+Mangga+3,+Berau" 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-amber-100 hover:text-white px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 shadow-sm"
              >
                <MapPin className="w-4 h-4" />
                <span>{t("story_open_maps")}</span>
              </a>
            </div>

          </motion.div>
        </div>

      </div>
    </section>
  );
}
