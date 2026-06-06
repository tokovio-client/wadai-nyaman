import { motion, AnimatePresence } from "motion/react";
import { Product } from "../types";
import { useProducts } from "../hooks";
import { ShoppingBag, Star, Loader2 } from "lucide-react";
import { useI18n, translateCategory } from "../i18n";

interface CustomerFavoritesProps {
  selectedCategoryId: string;
  onOrderClick: (product: Product) => void;
  cartItemsCount: (productId: string) => number;
}

export function CustomerFavorites({ selectedCategoryId, onOrderClick, cartItemsCount }: CustomerFavoritesProps) {
  const { t } = useI18n();
  const { products, loading, error } = useProducts();

  // Filter products based on selectedCategoryId (match by categoryId UUID or slug)
  const filteredProducts = selectedCategoryId === "all"
    ? products
    : products.filter((p) => p.categoryId === selectedCategoryId || p.category === selectedCategoryId);

  // Sort favorites first
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (a.isFavorite && !b.isFavorite) return -1;
    if (!a.isFavorite && b.isFavorite) return 1;
    return 0;
  });

  if (loading && products.length === 0) {
    return (
      <section className="py-20 px-6 bg-stone-50/50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-bakery-amber" />
      </section>
    );
  }

  if (error && products.length === 0) {
    return (
      <section className="py-20 px-6 bg-stone-50/50 flex flex-col items-center justify-center gap-4 text-center">
        <div className="text-4xl">🍞</div>
        <p className="text-stone-500 font-sans text-sm max-w-xs">{error}</p>
      </section>
    );
  }

  return (
    <section className="py-20 px-6 bg-stone-50/50">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Heading */}
        <div className="text-center mb-14">
          <span className="text-xs font-semibold text-bakery-accent tracking-widest uppercase font-sans">
            {t("favorites_oven_fresh")}
          </span>
          <h3 className="font-serif text-4xl md:text-5xl font-bold text-bakery-dark mt-2">
            {selectedCategoryId === "all" 
              ? t("favorites_title_default") 
              : t("favorites_title_bracket", { category: translateCategory(filteredProducts[0]?.category || selectedCategoryId, t) })}
          </h3>
          <div className="w-16 h-1 bg-bakery-gold mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Dynamic Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {sortedProducts.map((product, idx) => {
              const qtyInCart = cartItemsCount(product.id);
              
              return (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl border border-stone-100 hover:border-amber-200 transition-all duration-300 flex flex-col justify-between group"
                >
                  {/* Card Thumbnail Area */}
                  <div className="relative aspect-4/3 overflow-hidden p-3 pb-0">
                    <div className="w-full h-full rounded-[24px] overflow-hidden relative">
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      {/* Favorite/Signature Label Badge */}
                      {product.isFavorite && (
                        <div className="absolute top-3 left-3 bg-white/95 text-bakery-dark text-[10px] font-bold font-sans px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-bakery-gold fill-bakery-gold" />
                          <span>{t("favorites_badge_best_seller")}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Description Box */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-serif text-xl font-bold text-bakery-dark group-hover:text-bakery-gold transition-colors duration-200">
                        {product.name}
                      </h4>
                      <p className="text-stone-500 text-xs mt-2 line-clamp-3 leading-relaxed font-sans min-h-[50px]">
                        {product.description}
                      </p>
                    </div>

                    {/* Lower Price & Order Section */}
                    <div className="mt-6 pt-4 border-t border-stone-50 flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-stone-400 text-[10px] uppercase tracking-wider font-mono">{t("catalog_price")}</span>
                        <span className="font-serif text-xl font-bold text-bakery-dark">
                          {product.formattedPrice}
                        </span>
                      </div>

                      <button
                        onClick={() => onOrderClick(product)}
                        className={`relative px-5 py-2.5 rounded-full font-serif font-bold text-sm transition-all duration-300 flex items-center gap-2 ${
                          qtyInCart > 0 
                            ? "bg-stone-900 hover:bg-stone-800 text-white shadow-md" 
                            : "bg-bakery-amber hover:bg-bakery-gold text-bakery-dark hover:text-white"
                        }`}
                      >
                        {qtyInCart > 0 ? (
                          <>
                            <ShoppingBag className="w-4 h-4" />
                            <span>{t("favorites_ordered_btn", { count: qtyInCart })}</span>
                          </>
                        ) : (
                          <>
                            <span>{t("favorites_order_btn")}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Empty State Help */}
        {sortedProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-stone-400 font-sans">{t("favorites_empty")}</p>
          </div>
        )}

      </div>
    </section>
  );
}
