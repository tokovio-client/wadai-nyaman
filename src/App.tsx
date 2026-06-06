import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShoppingBag, ChevronUp, MessageSquare, Instagram, Check, Phone, ArrowUp, Home, Compass, UserCheck, Receipt, Globe } from "lucide-react";
import { LanguageProvider, useI18n } from "./i18n";
import { BakeryHeader } from "./components/BakeryHeader";
import { ExploreCreations } from "./components/ExploreCreations";
import { CustomerFavorites } from "./components/CustomerFavorites";
import { VisualGallery } from "./components/VisualGallery";
import { OurStory } from "./components/OurStory";
import { ProductsPage } from "./components/ProductsPage";
import { CartPage } from "./components/CartPage";
import { OrdersPage } from "./components/OrdersPage";
import { Product, CartItem, Order } from "./types";

interface Toast {
  id: string;
  message: string;
}

function MainApp() {
  const { lang, setLang, t } = useI18n();
  const toggleLanguage = () => {
    setLang(lang === "id" ? "en" : "id");
  };
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [activeTab, setActiveTab] = useState<"home" | "products" | "cart" | "orders">("home");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Monitor scroll height to show back-to-top button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sync state or notify when active tab shifts to make user feel natural
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeTab]);

  // Helper to trigger micro-toast messages
  const showToast = (message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Add item to shopping tray
  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        showToast(t("toast_increased_qty", { name: product.name }));
        return prev.map((item) => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      showToast(t("toast_added_tray", { name: product.name }));
      return [...prev, { product, quantity: 1 }];
    });
  };

  // Live item count in cart
  const getProductQtyInCart = (productId: string) => {
    return cartItems.find((item) => item.product.id === productId)?.quantity || 0;
  };

  // Update item quantity
  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === productId);
      if (!existing) return prev;
      
      const newQty = existing.quantity + delta;
      if (newQty <= 0) {
        showToast(t("toast_removed_tray", { name: existing.product.name }));
        return prev.filter((item) => item.product.id !== productId);
      }
      return prev.map((item) => 
        item.product.id === productId 
          ? { ...item, quantity: newQty } 
          : item
      );
    });
  };

  // Remove single line item
  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => {
      const item = prev.find((i) => i.product.id === productId);
      if (item) {
        showToast(t("toast_removed_tray", { name: item.product.name }));
      }
      return prev.filter((i) => i.product.id !== productId);
    });
  };

  // Empty entire cart
  const handleClearCart = () => {
    setCartItems([]);
    showToast(t("toast_cleared_tray"));
  };

  const handleCheckoutSuccess = (order: Order) => {
    setCartItems([]); // Reset current cart
    setActiveTab("orders"); // Route directly to live tracking order status
    showToast(t("toast_order_sent_wa", { id: order.id }));
  };

  const totalCartItems = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  // Smooth scroll up helper
  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-bakery-light relative text-bakery-dark pb-16 md:pb-0">
      
      {/* Top Sticky Mini Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-stone-100 py-3.5 px-6 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo brand home button */}
          <div 
            onClick={() => setActiveTab("home")} 
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-9 h-9 bg-bakery-amber text-bakery-dark rounded-xl flex items-center justify-center font-serif font-black shadow-sm group-hover:scale-105 transition-all">
              W
            </div>
            <span className="font-serif font-bold text-lg tracking-wide bg-gradient-to-r from-bakery-dark to-stone-800 bg-clip-text text-transparent group-hover:text-bakery-gold transition-colors">
              {t("brand_title")}
            </span>
          </div>

          {/* Nav Items Link router */}
          <div className="flex items-center gap-4">
            {/* Language Toggle */}
            <div className="flex items-center border border-stone-200 rounded-full p-0.5 bg-stone-50/50 text-[10px] font-bold font-sans">
              <button
                onClick={() => setLang("id")}
                className={`px-2.5 py-0.5 rounded-full cursor-pointer transition-all duration-200 ${lang === "id" ? "bg-bakery-amber text-bakery-dark font-black" : "text-stone-400 hover:text-stone-600"}`}
              >
                ID
              </button>
              <button
                onClick={() => setLang("en")}
                className={`px-2.5 py-0.5 rounded-full cursor-pointer transition-all duration-200 ${lang === "en" ? "bg-bakery-amber text-bakery-dark font-black" : "text-stone-400 hover:text-stone-600"}`}
              >
                EN
              </button>
            </div>

            {/* Desktop Quick Views Toggle Tab links */}
            <div className="hidden md:flex items-center gap-6 text-xs uppercase tracking-wider font-bold text-stone-500 font-sans">
              <button 
                onClick={() => setActiveTab("home")} 
                className={`transition-colors cursor-pointer ${
                  activeTab === "home" ? "text-bakery-gold border-b-2 border-bakery-gold pb-1" : "hover:text-bakery-gold"
                }`}
              >
                {t("nav_home")}
              </button>
              
              <button 
                onClick={() => setActiveTab("products")} 
                className={`transition-colors cursor-pointer ${
                  activeTab === "products" ? "text-bakery-gold border-b-2 border-bakery-gold pb-1" : "hover:text-bakery-gold"
                }`}
              >
                {t("nav_catalog")}
              </button>

              <button 
                onClick={() => setActiveTab("cart")} 
                className={`transition-colors cursor-pointer ${
                  activeTab === "cart" ? "text-bakery-gold border-b-2 border-bakery-gold pb-1" : "hover:text-bakery-gold"
                }`}
              >
                {t("nav_cart")}
              </button>

              <button 
                onClick={() => setActiveTab("orders")} 
                className={`transition-colors cursor-pointer ${
                  activeTab === "orders" ? "text-bakery-gold border-b-2 border-bakery-gold pb-1" : "hover:text-bakery-gold"
                }`}
              >
                {t("nav_tracking")}
              </button>
            </div>

            {/* Desktop Cart Action Counter pill */}
            <button
              onClick={() => setActiveTab("cart")}
              className="relative px-4 py-2 bg-gradient-to-r from-stone-900 to-amber-950 text-white rounded-full font-serif font-bold text-xs tracking-wide shadow-sm hover:shadow-lg transition-all duration-300 flex items-center gap-2 group hover:-translate-y-0.5 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400 group-hover:animate-bounce" />
              <span className="hidden sm:inline">{t("nav_my_tray")}</span>
              
              <AnimatePresence>
                {totalCartItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1.5 -right-1.5 bg-bakery-amber text-bakery-dark w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold font-mono shadow-md border border-white"
                  >
                    {totalCartItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>

        </div>
      </nav>

      {/* Main Dynamically Swapped Screen Router Container */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <BakeryHeader onOrderNowClick={() => setActiveTab("products")} />

              <div id="creations">
                <ExploreCreations 
                  selectedCategoryId={selectedCategoryId} 
                  onSelectCategory={(id) => {
                    setSelectedCategoryId(id);
                    // Scroll to favorites on home page
                    setTimeout(() => {
                      scrollToSection("favorites");
                    }, 100);
                  }} 
                />
              </div>

              <div id="favorites">
                <CustomerFavorites 
                  selectedCategoryId={selectedCategoryId} 
                  onOrderClick={handleAddToCart}
                  cartItemsCount={getProductQtyInCart}
                />
              </div>

              <div id="gallery">
                <VisualGallery />
              </div>

              <div id="about">
                <OurStory />
              </div>

              {/* Ready to Order Call-to-actions */}
              <section className="py-20 px-6 bg-gradient-to-b from-stone-50 to-white border-t border-stone-100 flex flex-col items-center justify-center text-center">
                <div className="max-w-xl space-y-6">
                  <span className="text-stone-400 text-xs font-semibold tracking-widest uppercase font-sans">
                    {t("feast_ready")}
                  </span>
                  <h3 className="font-serif text-4xl md:text-5xl font-bold text-bakery-dark">
                    {t("feast_title")}
                  </h3>
                  <p className="text-stone-500 font-sans text-sm md:text-base leading-relaxed">
                    {t("feast_desc")}
                  </p>

                  <div className="pt-4 flex flex-col sm:flex-row gap-4 items-center justify-center">
                    <button
                      onClick={() => setActiveTab("products")}
                      className="w-full sm:w-auto bg-[#e6a127] hover:bg-[#d98218] text-white font-serif font-bold text-base px-8 py-4 rounded-full transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Compass className="w-5 h-5 text-stone-900" />
                      <span>{t("feast_explore_btn")}</span>
                    </button>

                    <button
                      onClick={() => setActiveTab("cart")}
                      className="w-full sm:w-auto border-2 border-[#e6a127] hover:bg-[#e6a127]/10 text-bakery-amber font-serif font-bold text-base px-8 py-3.5 rounded-full transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      <span>{t("feast_view_cart_btn", { count: totalCartItems })}</span>
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {activeTab === "products" && (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <ProductsPage 
                onAddToCart={handleAddToCart} 
                cartItemsCount={getProductQtyInCart} 
              />
            </motion.div>
          )}

          {activeTab === "cart" && (
            <motion.div
              key="cart"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <CartPage 
                cartItems={cartItems}
                onUpdateQty={handleUpdateCartQty}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                onCheckoutSuccess={handleCheckoutSuccess}
                onNavigateToCatalog={() => setActiveTab("products")}
              />
            </motion.div>
          )}

          {activeTab === "orders" && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <OrdersPage 
                onNavigateToCatalog={() => setActiveTab("products")}
                onNavigateToCart={() => setActiveTab("cart")}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Real Footer with exact copyright */}
      <footer className="bg-stone-900 text-stone-400 py-12 px-6 border-t border-stone-800 text-center text-xs space-y-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 justify-between items-center text-stone-500">
          <div className="flex items-center gap-3">
            <span className="font-serif font-extrabold text-white text-sm">{t("brand_title").toUpperCase()}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>{t("shared_est")}</span>
          </div>
          <div className="flex gap-6">
            <a href="https://wa.me/6282256252010" className="hover:text-amber-400 transition-colors">Direct WhatsApp</a>
            <a href="https://maps.google.com/?q=Jl.+Mangga+3,+Berau" className="hover:text-amber-400 transition-colors">Jl. Mangga 3, Berau</a>
          </div>
        </div>

        <div className="pt-6 border-t border-stone-800/60 text-[11px] text-stone-600">
          Wadai Nyaman - Berau © 2022 - 2026 {t("shared_wa_for_orders")}
        </div>
      </footer>

      {/* Sticky Bottom Navigation Bar on Mobile devices */}
      <div className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-stone-100 py-2 px-6 z-40 flex items-center justify-between shadow-2xl rounded-t-2xl">
        <button 
          onClick={() => setActiveTab("home")} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
            activeTab === "home" ? "text-bakery-gold" : "text-stone-400"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>{t("nav_home_short")}</span>
        </button>

        <button 
          onClick={() => setActiveTab("products")} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
            activeTab === "products" ? "text-bakery-gold" : "text-stone-400"
          }`}
        >
          <Compass className="w-5 h-5" />
          <span>{t("nav_catalog_short")}</span>
        </button>

        <button 
          onClick={() => setActiveTab("cart")} 
          className={`relative flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
            activeTab === "cart" ? "text-bakery-gold" : "text-stone-400"
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          <span>{t("nav_cart_short")}</span>
          {totalCartItems > 0 && (
            <span className="absolute -top-1 -right-2 bg-bakery-amber text-bakery-dark text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono border border-white">
              {totalCartItems}
            </span>
          )}
        </button>

        <button 
          onClick={() => setActiveTab("orders")} 
          className={`flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer ${
            activeTab === "orders" ? "text-bakery-gold" : "text-stone-400"
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span>{t("nav_tracking_short")}</span>
        </button>

        <button 
          onClick={toggleLanguage}
          className="flex flex-col items-center gap-0.5 text-[10px] font-semibold cursor-pointer text-stone-400"
        >
          <Globe className="w-5 h-5" />
          <span>{lang.toUpperCase()}</span>
        </button>
      </div>

      {/* Floating Action Up Scroll Bubble */}
      <div className="fixed bottom-20 md:bottom-6 right-6 z-35 flex flex-col gap-3">
        {/* Scroll back to top bubble */}
        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="p-3 bg-stone-900 hover:bg-stone-800 text-white rounded-full shadow-lg transition-all duration-300 flex items-center justify-center hover:-translate-y-1 cursor-pointer"
              title="Scroll to top"
            >
              <ChevronUp className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Toast Notification System */}
      <div className="fixed bottom-24 left-6 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className="bg-stone-950/95 text-white text-xs font-semibold py-3 px-4 rounded-xl shadow-lg flex items-center gap-2.5 backdrop-blur-xs border border-white/10 pointer-events-auto"
            >
              <div className="w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[9px]">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </div>
              <span>{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}
