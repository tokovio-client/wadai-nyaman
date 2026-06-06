import { motion } from "motion/react";
import { useProducts } from "../hooks";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";
import { useI18n, translateCategory } from "../i18n";

interface ExploreCreationsProps {
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
}

export function ExploreCreations({ selectedCategoryId, onSelectCategory }: ExploreCreationsProps) {
  const { t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const { categories } = useProducts();

  const scroll = (direction: "left" | "right") => {
    if (containerRef.current) {
      const scrollAmount = 300;
      containerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth"
      });
    }
  };

  return (
    <section className="relative w-full bg-bakery-amber py-16 px-6 overflow-hidden">
      {/* Wave top/bottom effect optionally or simple clean separation */}
      <div className="max-w-7xl mx-auto">
        
        {/* Title Block */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <div className="text-center md:text-left">
            <h3 className="font-serif text-3xl md:text-4xl lg:text-5xl font-bold text-white drop-shadow-sm">
              {t("explore_title")}
            </h3>
            <p className="text-amber-100 text-sm mt-2 max-w-lg font-sans">
              {t("explore_desc")}
            </p>
          </div>
          
          {/* Slider Controllers */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => scroll("left")}
              className="p-3 bg-white/20 hover:bg-white text-white hover:text-bakery-amber rounded-full backdrop-blur-sm transition-all duration-300 shadow-sm"
              aria-label="Scroll left"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => scroll("right")}
              className="p-3 bg-white/20 hover:bg-white text-white hover:text-bakery-amber rounded-full backdrop-blur-sm transition-all duration-300 shadow-sm"
              aria-label="Scroll right"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Carousel Container */}
        <div 
          ref={containerRef}
          className="flex gap-6 overflow-x-auto pb-6 scrollbar-none no-scrollbar snap-x snap-mandatory"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {categories.map((category, index) => {
            const isSelected = selectedCategoryId === category.id;
            return (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{ y: -6 }}
                onClick={() => onSelectCategory(category.id)}
                className={`flex-none w-48 md:w-56 snap-start cursor-pointer group`}
              >
                <div 
                  className={`relative rounded-3xl overflow-hidden aspect-[4/5] shadow-lg transition-all duration-300 ${
                    isSelected 
                      ? "ring-4 ring-white ring-offset-2 ring-offset-bakery-amber scale-98" 
                      : "ring-2 ring-white/10 hover:ring-white/40"
                  }`}
                >
                  <img 
                    src={category.image} 
                    alt={category.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  {/* Subtle Dark Vignette Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
                  
                  {/* Circle Selection Indicator */}
                  {isSelected && (
                    <div className="absolute top-4 right-4 bg-white text-bakery-gold p-2 rounded-full shadow-md">
                      <span className="block w-2.5 h-2.5 bg-bakery-gold rounded-full"></span>
                    </div>
                  )}

                  {/* Overlaid Count info */}
                  <div className="absolute top-4 left-4 bg-black/40 text-white text-[11px] font-medium font-sans px-2.5 py-1 rounded-full backdrop-blur-xs">
                    {t("explore_items_count", { count: category.count })}
                  </div>
                </div>

                {/* Styled Label matching design exactly (deep rich brown-gold serif text) */}
                <div className="mt-4 text-center">
                  <h4 className={`font-serif text-lg md:text-xl font-bold transition-colors ${
                    isSelected ? "text-white underline underline-offset-4 decoration-2" : "text-amber-900 group-hover:text-white"
                  }`}>
                    {translateCategory(category.name, t)}
                  </h4>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
