import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Product } from "../types";
import { useProducts } from "../hooks";
import { Search, ArrowUpDown, Star, Plus, ShoppingBag, Eye, X, ShieldAlert, Loader2 } from "lucide-react";
import { useI18n, translateCategory } from "../i18n";

interface ProductsPageProps {
  onAddToCart: (product: Product) => void;
  cartItemsCount: (productId: string) => number;
}

export function ProductsPage({ onAddToCart, cartItemsCount }: ProductsPageProps) {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "price-desc">("popular");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { products, categories, loading, error } = useProducts();

  // Search, filter, and sort products
  const processedProducts = useMemo(() => {
    let result = [...products];

    // Filter by category ID
    if (selectedCategory !== "all") {
      result = result.filter(
        (p) => p.categoryId === selectedCategory || p.category === selectedCategory
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Sort products
    if (sortBy === "popular") {
      result.sort((a, b) => {
        if (a.isFavorite && !b.isFavorite) return -1;
        if (!a.isFavorite && b.isFavorite) return 1;
        return 0;
      });
    } else if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [searchQuery, selectedCategory, sortBy, products]);

  const renderIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="w-full bg-bakery-light py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Banner header */}
        <div className="relative text-center bg-gradient-to-br from-stone-900 to-amber-950 text-white rounded-[40px] px-6 py-12 md:py-16 overflow-hidden shadow-lg">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#d98218_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative space-y-3 z-10"
          >
            <span className="text-amber-400 font-mono text-xs uppercase tracking-wider font-semibold">{t("catalog_banner_title")}</span>
            <h2 className="font-serif text-3xl md:text-5xl font-black text-amber-50">{t("catalog_main_title")}</h2>
            <p className="text-amber-200/80 font-serif italic text-sm md:text-base max-w-xl mx-auto">
              {t("catalog_banner_desc")}
            </p>
          </motion.div>
        </div>

        {/* API error notice */}
        {error && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl px-5 py-3 text-xs font-sans font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading skeleton */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-stone-400">
            <Loader2 className="w-8 h-8 animate-spin text-bakery-amber" />
            <p className="font-sans text-sm">{t("catalog_loading")}</p>
          </div>
        ) : (
          <>
            {/* Filter + Sort bar */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-stone-100/80 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">

              {/* Search box */}
              <div className="lg:col-span-5 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5 pointer-events-none" />
                <input
                  type="text"
                  placeholder={t("catalog_search_placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-sm pl-12 pr-4 py-3.5 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-bakery-gold/20 focus:border-bakery-gold transition-all font-sans text-bakery-dark"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 text-xs font-semibold"
                  >
                    {t("catalog_clear")}
                  </button>
                )}
              </div>

              {/* Count */}
              <div className="lg:col-span-3 text-xs text-stone-400 font-sans text-center lg:text-left">
                {t("catalog_found_count", { count: processedProducts.length })}
              </div>

              {/* Sort Selector */}
              <div className="lg:col-span-4 flex items-center justify-center lg:justify-end gap-3">
                <span className="text-xs text-stone-500 font-semibold flex items-center gap-1.5 font-sans">
                  <ArrowUpDown className="w-3.5 h-3.5 text-stone-400" />
                  <span>{t("catalog_sort_by")}</span>
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="text-xs bg-stone-50 hover:bg-stone-100 text-stone-700 font-semibold py-3 px-4 border border-stone-200 rounded-xl focus:outline-none cursor-pointer focus:ring-1 focus:ring-bakery-gold"
                >
                  <option value="popular">{t("catalog_sort_popular")}</option>
                  <option value="price-asc">{t("catalog_sort_price_asc")}</option>
                  <option value="price-desc">{t("catalog_sort_price_desc")}</option>
                </select>
              </div>

            </div>

            {/* Categories scroll row */}
            <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`py-2.5 px-5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                      isSelected
                        ? "bg-bakery-amber text-white shadow-md shadow-bakery-amber/20"
                        : "bg-white hover:bg-amber-50 text-stone-600 hover:text-bakery-gold border border-stone-100"
                    }`}
                  >
                    <span>{translateCategory(cat.name, t)}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isSelected ? "bg-white/20 text-white" : "bg-stone-100 text-stone-400"
                    }`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Empty search state */}
            {processedProducts.length === 0 && (
              <div className="text-center py-20 bg-white rounded-3xl border border-stone-100">
                <div className="text-5xl mb-4">🍩</div>
                <h4 className="font-serif text-xl font-bold text-bakery-dark">{t("catalog_no_products")}</h4>
                <p className="text-stone-400 text-sm mt-1 max-w-sm mx-auto font-sans">
                  {t("catalog_no_products_desc", { query: searchQuery })}
                </p>
                <button
                  onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}
                  className="mt-6 px-5 py-2.5 bg-amber-50 hover:bg-amber-100 text-bakery-gold-dark font-semibold text-xs rounded-xl transition-all"
                >
                  {t("catalog_reset")}
                </button>
              </div>
            )}

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <AnimatePresence mode="popLayout">
                {processedProducts.map((product, idx) => {
                  const inCartQty = cartItemsCount(product.id);
                  const outOfStock = product.stock === 0;

                  return (
                    <motion.div
                      key={product.id}
                      layoutId={`product-card-${product.id}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4, delay: idx * 0.03 }}
                      className={`bg-white rounded-[32px] overflow-hidden border border-stone-100 hover:border-amber-200 hover:shadow-xl group transition-all duration-300 flex flex-col justify-between ${outOfStock ? "opacity-60" : ""}`}
                    >
                      {/* Image */}
                      <div className="relative aspect-4/3 overflow-hidden p-3 pb-0">
                        <div className="w-full h-full rounded-[24px] overflow-hidden relative group-hover:shadow-md transition-shadow">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-550"
                            referrerPolicy="no-referrer"
                          />

                          {/* View overlay */}
                          {!outOfStock && (
                            <button
                              onClick={() => setSelectedProduct(product)}
                              className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center text-white font-sans text-xs font-bold gap-1.5"
                            >
                              <span className="p-2.5 bg-white/25 rounded-full backdrop-blur-md hover:bg-white/40 transition-colors">
                                <Eye className="w-4 h-4 text-white" />
                              </span>
                              <span className="bg-white/90 text-black px-3 py-1.5 rounded-full shadow-sm">{t("catalog_view_details")}</span>
                            </button>
                          )}

                          {/* Tags */}
                          {product.isFavorite && (
                            <div className="absolute top-3 left-3 bg-white/95 text-bakery-dark text-[10px] font-bold font-sans px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 text-bakery-gold fill-bakery-gold" />
                              <span>{t("catalog_signature")}</span>
                            </div>
                          )}
                          {outOfStock && (
                            <div className="absolute top-3 right-3 bg-stone-900/80 text-white text-[10px] font-bold font-mono px-2.5 py-1 rounded-full">
                              {t("catalog_out_of_stock")}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex gap-2 items-center text-[10px] text-stone-400 uppercase font-mono tracking-wider font-semibold">
                            <span>{translateCategory(product.category, t)}</span>
                          </div>
                          <h4
                            onClick={() => !outOfStock && setSelectedProduct(product)}
                            className={`font-serif text-lg font-bold text-bakery-dark mt-1 group-hover:text-bakery-gold transition-colors duration-150 ${!outOfStock ? "cursor-pointer" : ""}`}
                          >
                            {product.name}
                          </h4>
                          <p className="text-stone-500 text-xs mt-2 line-clamp-2 leading-relaxed font-sans min-h-[35px]">
                            {product.description}
                          </p>
                        </div>

                        {/* Bottom Action Area */}
                        <div className="mt-6 pt-4 border-t border-stone-50 flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-stone-400 text-[10px] uppercase tracking-wider font-mono">{t("catalog_price")}</span>
                            <span className="font-serif text-lg font-bold text-bakery-dark text-amber-950 font-mono">
                              {renderIDR(product.price)}
                            </span>
                          </div>

                          <button
                            onClick={() => !outOfStock && onAddToCart(product)}
                            disabled={outOfStock}
                            className={`p-2.5 rounded-2xl transition-all duration-300 flex items-center justify-center gap-1.5 ${
                              outOfStock
                                ? "bg-stone-100 text-stone-300 cursor-not-allowed"
                                : inCartQty > 0
                                ? "bg-stone-900 text-white hover:bg-stone-800 scale-95 cursor-pointer"
                                : "bg-bakery-amber hover:bg-bakery-gold text-bakery-dark hover:text-white cursor-pointer"
                            }`}
                            title={outOfStock ? t("catalog_out_of_stock") : t("modal_add_to_tray")}
                          >
                            <Plus className="w-4 h-4" />
                            {inCartQty > 0 && (
                              <span className="text-xs font-bold font-mono px-1">({inCartQty})</span>
                            )}
                          </button>
                        </div>
                      </div>

                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}

      </div>

      {/* Product Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto cursor-zoom-out"
            onClick={() => setSelectedProduct(null)}
          >
            <motion.div
              layoutId={`product-card-${selectedProduct.id}`}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-[40px] shadow-2xl border border-stone-100 max-w-2xl w-full text-bakery-dark relative select-none cursor-default overflow-hidden flex flex-col md:flex-row"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-5 right-5 p-2 bg-stone-900/10 hover:bg-stone-900/20 text-stone-700 hover:text-stone-900 rounded-full transition-colors z-20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left: Image */}
              <div className="relative md:w-1/2 aspect-square md:aspect-auto md:min-h-[420px]">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none"></div>

                {selectedProduct.isFavorite && (
                  <div className="absolute bottom-5 left-5 bg-white/95 text-stone-900 text-xs font-bold font-sans py-2 px-4 rounded-xl shadow-md flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-bakery-gold fill-bakery-gold" />
                    <span>{t("modal_traditional_signature")}</span>
                  </div>
                )}
              </div>

              {/* Right: Details */}
              <div className="md:w-1/2 p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase font-mono tracking-widest font-semibold bg-amber-50 text-bakery-gold-dark px-2.5 py-1 rounded-full">
                      {translateCategory(selectedProduct.category, t)}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl md:text-3xl font-bold tracking-tight text-bakery-dark">
                    {selectedProduct.name}
                  </h3>

                  <p className="text-stone-500 font-sans text-xs md:text-sm leading-relaxed">
                    {selectedProduct.description}
                  </p>

                  {/* Stock info */}
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className={`px-2.5 py-1 rounded-full font-bold ${selectedProduct.stock > 5 ? "bg-emerald-50 text-emerald-700" : selectedProduct.stock > 0 ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-600"}`}>
                      {selectedProduct.stock > 0 ? t("modal_stock", { stock: selectedProduct.stock }) : t("modal_out_of_stock")}
                    </span>
                  </div>

                  {/* Allergen */}
                  <div className="bg-stone-50 p-4 rounded-2xl flex flex-col gap-2 border border-stone-100">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider font-mono flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t("modal_allergen_warning")}</span>
                    </span>
                    <p className="text-[11px] text-stone-500 font-sans leading-normal">
                      {t("modal_allergen_text")}
                    </p>
                  </div>
                </div>

                {/* Lower Action */}
                <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-stone-400 uppercase font-mono tracking-wider font-semibold">{t("modal_gourmet_price")}</span>
                    <span className="font-serif text-2xl font-bold text-zinc-900 mt-1 font-mono">{renderIDR(selectedProduct.price)}</span>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    disabled={selectedProduct.stock === 0}
                    className="bg-bakery-amber hover:bg-bakery-gold text-bakery-dark hover:text-white font-serif font-bold text-sm px-6 py-3.5 rounded-full transition-all duration-300 shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>{t("modal_add_to_tray")}</span>
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
