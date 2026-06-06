import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GALLERY_IMAGES } from "../data";
import { Maximize2, X } from "lucide-react";
import { useI18n, translations } from "../i18n";

const captionKeys: Record<string, keyof typeof translations> = {
  "Freshly Golden Croissants": "caption_croissants" as any,
  "Dusting Flour with Care": "caption_flour" as any,
  "Perfect Loaf Rise": "caption_rise" as any,
  "Fresh Out of Wood Oven": "caption_oven" as any,
  "Classic Chocolate cookies": "caption_cookies" as any,
  "Kneading the Dough": "caption_kneading" as any,
  "Cream Filled Perfection": "caption_donuts" as any,
  "Bakers' Handcraft": "caption_handcraft" as any,
};

export function VisualGallery() {
  const { t } = useI18n();
  const [activeImageIdx, setActiveImageIdx] = useState<number | null>(null);

  return (
    <section className="py-20 px-6 bg-white border-t border-b border-stone-100">
      <div className="max-w-7xl mx-auto">
        
        {/* Gallery Title */}
        <div className="text-center mb-14">
          <span className="text-xs font-semibold text-bakery-accent tracking-widest uppercase font-sans">
            {t("gallery_magic")}
          </span>
          <h3 className="font-serif text-4xl md:text-5xl font-bold text-bakery-dark mt-2">
            {t("gallery_title")}
          </h3>
          <div className="w-16 h-1 bg-bakery-gold mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Bento/Aspect grid showing the images exactly like the layout in the image */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {GALLERY_IMAGES.map((img, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              onClick={() => setActiveImageIdx(index)}
              className="relative aspect-square rounded-[24px] overflow-hidden group cursor-pointer shadow-sm hover:shadow-xl border border-stone-100 transition-all duration-300"
            >
              <img 
                src={img.url} 
                alt={t(captionKeys[img.caption] || img.caption as any)} 
                className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
                <span className="self-end p-2 bg-white/20 rounded-full backdrop-blur-sm text-white">
                  <Maximize2 className="w-4 h-4" />
                </span>
                <p className="text-white font-serif italic text-sm">{t(captionKeys[img.caption] || img.caption as any)}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Lightbox / Overlay modal */}
        <AnimatePresence>
          {activeImageIdx !== null && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveImageIdx(null)}
              className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-md"
            >
              <button 
                onClick={() => setActiveImageIdx(null)}
                className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
                aria-label="Close lightbox"
              >
                <X className="w-6 h-6" />
              </button>

              <motion.div 
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.95 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-w-4xl max-h-[85vh] rounded-3xl overflow-hidden bg-stone-900 border border-white/10 shadow-2xl"
              >
                <img 
                  src={GALLERY_IMAGES[activeImageIdx].url.replace("&w=400&h=400&fit=crop", "&w=1200")} 
                  alt={t(captionKeys[GALLERY_IMAGES[activeImageIdx].caption] || GALLERY_IMAGES[activeImageIdx].caption as any)} 
                  className="w-full max-h-[80vh] object-contain"
                  referrerPolicy="no-referrer"
                />
                
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                  <p className="font-serif text-lg md:text-xl font-bold">{t(captionKeys[GALLERY_IMAGES[activeImageIdx].caption] || GALLERY_IMAGES[activeImageIdx].caption as any)}</p>
                  <p className="text-stone-300 text-xs font-sans mt-1">{t("gallery_lightbox_desc")}</p>
                </div>

                {/* Left/Right controls */}
                <div className="absolute inset-y-0 left-0 right-0 flex items-center justify-between px-4 pointer-events-none">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIdx((prev) => (prev !== null ? (prev - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length : null));
                    }}
                    className="p-3 bg-black/40 hover:bg-black/60 pointer-events-auto text-white rounded-full backdrop-blur-sm transition-colors text-lg"
                    aria-label="Previous image"
                  >
                    ←
                  </button>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveImageIdx((prev) => (prev !== null ? (prev + 1) % GALLERY_IMAGES.length : null));
                    }}
                    className="p-3 bg-black/40 hover:bg-black/60 pointer-events-auto text-white rounded-full backdrop-blur-sm transition-colors text-lg"
                    aria-label="Next image"
                  >
                    →
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}
