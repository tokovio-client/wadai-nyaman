import { useState, useEffect, FormEvent, KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { Trash2, Plus, Minus, Send, ShoppingBag, Truck, User, MapPin, Notebook, MessageSquare, ArrowLeft, ShieldCheck, Tag, Loader2, AlertCircle, Mail, Lock } from "lucide-react";
import { useI18n, translateCategory } from "../i18n";
import { CartItem, Order } from "../types";
import { placeOrder, requestOtp, verifyBuyerOtp } from "../api";

interface CartPageProps {
  cartItems: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onCheckoutSuccess: (order: Order) => void;
  onNavigateToCatalog: () => void;
}

export function CartPage({ 
  cartItems, 
  onUpdateQty, 
  onRemoveItem, 
  onClearCart, 
  onCheckoutSuccess,
  onNavigateToCatalog 
}: CartPageProps) {
  const { t, lang } = useI18n();
  // Form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [shippingMethod, setShippingMethod] = useState<"delivery" | "pickup">("delivery");
  const [note, setNote] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Security Verification States
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [verificationCode, setVerificationCode] = useState<string[]>(Array(6).fill(""));
  const [verificationError, setVerificationError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);

  // Load saved user particulars
  useEffect(() => {
    const savedName = localStorage.getItem("wn_customer_name");
    const savedPhone = localStorage.getItem("wn_customer_phone");
    const savedAddress = localStorage.getItem("wn_customer_address");
    const savedEmail = localStorage.getItem("wn_customer_email");
    if (savedName) setName(savedName);
    if (savedPhone) setPhone(savedPhone);
    if (savedAddress) setAddress(savedAddress);
    if (savedEmail) setEmail(savedEmail);
  }, []);

  // Developer helper effect: log predicted OTP to console for easy testing
  useEffect(() => {
    if (!showVerificationModal) return;
    
    const logPredictedOtp = () => {
      const t = new Date();
      const ss = String(t.getUTCSeconds()).padStart(2, '0');
      const mm = String(t.getUTCMinutes()).padStart(2, '0');
      const hours24 = t.getUTCHours();
      const hours12 = hours24 % 12 || 12;
      const hh = String(hours12).padStart(2, '0');
      const predicted = ss + mm + hh;
      console.info(`[DEVEL] Current Predicted OTP: ${predicted}`);
    };
    
    logPredictedOtp();
    const interval = setInterval(logPredictedOtp, 1000);
    return () => clearInterval(interval);
  }, [showVerificationModal]);


  // Compute prices
  const itemsTotal = cartItems.reduce((acc, curr) => acc + (curr.product.price * curr.quantity), 0);
  const shippingCharge = shippingMethod === "delivery" && itemsTotal < 100000 ? 15000 : 0;
  const grandTotal = itemsTotal + shippingCharge;

  const renderIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (cartItems.length === 0) {
      setErrorMsg(t("cart_err_empty"));
      return;
    }

    if (!name.trim()) {
      setErrorMsg(t("cart_err_name"));
      return;
    }

    if (!phone.trim()) {
      setErrorMsg(t("cart_err_phone"));
      return;
    }

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg(t("cart_err_email"));
      return;
    }

    if (shippingMethod === "delivery" && !address.trim()) {
      setErrorMsg(t("cart_err_address"));
      return;
    }

    // Save profile for future convenience
    localStorage.setItem("wn_customer_name", name.trim());
    localStorage.setItem("wn_customer_phone", phone.trim());
    localStorage.setItem("wn_customer_address", address.trim());
    localStorage.setItem("wn_customer_email", email.trim());

    setIsSubmitting(true);

    try {
      // Send OTP code via email
      await requestOtp(email.trim(), "email");
      setVerificationCode(Array(6).fill(""));
      setVerificationError("");
      setShowVerificationModal(true);
    } catch (err: any) {
      console.error("Failed to request verification OTP:", err);
      setErrorMsg(err.message || "Failed to send verification code. Please check your email address.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const executePlaceOrder = async () => {
    const code = verificationCode.join("");
    if (code.length < 6) {
      setVerificationError(t("otp_error_digits"));
      return;
    }

    setIsVerifying(true);
    setVerificationError("");

    try {
      // 1. Verify OTP first via API
      await verifyBuyerOtp(email.trim(), code);

      // 2. Proceed to submit the order after successful verification
      // Call Tokovio API to place the real order
      const apiOrder = await placeOrder({
        items: cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        customerInfo: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
        },
        shippingAddress: {
          address: shippingMethod === "delivery" ? address.trim() : t("cart_method_pickup_sub"),
          city: "Berau",
        },
        payment_method: "manual_transfer",
        shipping_method: shippingMethod === "delivery" ? "Kurir Lokal" : "Self-Pickup",
        shipping_price: shippingCharge,
        client_origin: window.location.origin,
      });

      const orderDate = new Date().toLocaleString("id-ID", { hour12: false });

      const newOrder: Order = {
        id: apiOrder.id,
        date: orderDate,
        items: [...cartItems],
        itemsTotal,
        shippingCharge,
        grandTotal,
        shippingMethod,
        status: apiOrder.status,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        customerAddress: shippingMethod === "delivery" ? address.trim() : undefined,
        note: note.trim() || undefined,
        paymentUrl: apiOrder.payment_url || undefined,
      };

      // Save to localStorage history
      const prevOrdersStr = localStorage.getItem("wn_orders_history");
      const prevOrders: Order[] = prevOrdersStr ? JSON.parse(prevOrdersStr) : [];
      localStorage.setItem("wn_orders_history", JSON.stringify([newOrder, ...prevOrders]));

      // Generate WhatsApp notification message
      let orderListText = "";
      cartItems.forEach((item) => {
        orderListText += `- *${item.product.name}* (x${item.quantity}) — ${renderIDR(item.product.price * item.quantity)}\n`;
      });

      const deliveryText = shippingMethod === "delivery"
        ? `Kirim ke Alamat (Ongkir: ${shippingCharge === 0 ? "GRATIS" : renderIDR(shippingCharge)})`
        : "Ambil Sendiri di Toko (Self-Pickup)";

      const formattedMessage =
`🍰 *PESANAN WADAI NYAMAN BAKERY* 🍰
Nomor Pesanan: ${apiOrder.id}
Tanggal: ${orderDate}

Halo admin, saya ingin memesan menu lezat berikut:

${orderListText}
Subtotal Menu: ${renderIDR(itemsTotal)}
Metode: ${deliveryText}
*Total Tagihan:* *${renderIDR(grandTotal)}*

----------------------------
*DATA PENERIMA:*
👤 *Nama:* ${name.trim()}
📞 *No. HP/WA:* ${phone.trim()}
📍 *Alamat:* ${shippingMethod === "delivery" ? address.trim() : t("cart_method_pickup_sub")}
📝 *Catatan Tambahan:* ${note.trim() ? note.trim() : "-"}

Mohon segera diproses dan dikonfirmasi pesanannya ya min! Terima kasih banyak. ❤️`;

      const encodedText = encodeURIComponent(formattedMessage);
      const waUrl = `https://api.whatsapp.com/send?phone=6282256252010&text=${encodedText}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      // Success callback
      setShowVerificationModal(false);
      onCheckoutSuccess(newOrder);
    } catch (err: any) {
      console.error("Order placement failed:", err);
      setVerificationError(err.message || "Verification failed. Please check the code and try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerificationCodeChange = (value: string, index: number) => {
    const cleanValue = value.replace(/\D/g, "");
    const newCode = [...verificationCode];
    newCode[index] = cleanValue;
    setVerificationCode(newCode);
    setVerificationError("");

    // Auto-focus next input if a digit is entered
    if (cleanValue && index < 5) {
      const nextInput = document.getElementById(`verify-code-input-${index + 1}`);
      if (nextInput) {
        (nextInput as HTMLInputElement).focus();
      }
    }
  };

  const handleVerificationCodeKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      const newCode = [...verificationCode];
      if (!newCode[index] && index > 0) {
        newCode[index - 1] = "";
        setVerificationCode(newCode);
        const prevInput = document.getElementById(`verify-code-input-${index - 1}`);
        if (prevInput) {
          (prevInput as HTMLInputElement).focus();
        }
      } else {
        newCode[index] = "";
        setVerificationCode(newCode);
      }
    }
  };

  const handleResendOtp = async () => {
    if (isResending) return;
    setIsResending(true);
    setVerificationError("");
    try {
      await requestOtp(email.trim(), "email");
      alert(lang === "id" ? `Kode verifikasi telah dikirim ulang ke ${email.trim()}` : `Verification code has been resent to ${email.trim()}`);
    } catch (err: any) {
      setVerificationError(err.message || "Failed to resend verification code.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="w-full bg-bakery-light py-10 px-6 min-h-[750px]">
      <div className="max-w-7xl mx-auto">
        
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex justify-between items-center">
          <button 
            onClick={onNavigateToCatalog}
            className="flex items-center gap-2 group text-stone-600 hover:text-bakery-gold transition-colors font-semibold text-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>{t("cart_back_to_catalog")}</span>
          </button>
          
          <span className="text-xs bg-amber-50 text-bakery-gold-dark font-sans px-3 py-1 rounded-full uppercase tracking-wider font-semibold">
            {t("cart_secure_checkout")}
          </span>
        </div>

        {cartItems.length === 0 ? (
          /* Empty State */
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto text-center py-20 px-6 bg-white rounded-[40px] shadow-sm border border-stone-100 flex flex-col items-center gap-6"
          >
            <div className="w-24 h-24 rounded-full bg-amber-50 flex items-center justify-center text-4xl shadow-inner select-none animate-bounce">
              🍞
            </div>
            <div className="space-y-2">
              <h3 className="font-serif text-3xl font-bold text-bakery-dark">{t("cart_empty_title")}</h3>
              <p className="text-stone-400 font-sans text-sm max-w-sm mx-auto leading-relaxed">
                {t("cart_empty_desc")}
              </p>
            </div>
            
            <button
              onClick={onNavigateToCatalog}
              className="bg-bakery-amber hover:bg-bakery-gold text-white font-serif font-bold text-sm px-8 py-3.5 rounded-full transition-all duration-300 shadow-md hover:-translate-y-0.5"
            >
              {t("cart_empty_btn")}
            </button>
          </motion.div>
        ) : (
          /* Two Column Cart Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: Cart listing details (7 Cols) */}
            <div className="lg:col-span-7 bg-white rounded-[40px] p-6 md:p-8 border border-stone-100/80 shadow-md space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-6 h-6 text-bakery-gold" />
                  <h3 className="font-serif text-2xl font-bold text-bakery-dark">{t("cart_title")}</h3>
                </div>
                <button
                  onClick={onClearCart}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 hover:underline transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t("cart_clear_tray")}</span>
                </button>
              </div>

              {/* Items listing table/rows */}
              <div className="divide-y divide-stone-100">
                {cartItems.map((item) => (
                  <div key={item.product.id} className="py-5 flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                    <div className="flex gap-4">
                      <img 
                        src={item.product.image} 
                        alt={item.product.name} 
                        className="w-16 h-16 rounded-2xl object-cover border border-stone-100"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <span className="text-[10px] text-stone-400 uppercase font-mono tracking-widest">{translateCategory(item.product.category, t)}</span>
                        <h4 className="font-serif text-base font-bold text-bakery-dark leading-snug">{item.product.name}</h4>
                        <p className="font-mono text-stone-900 font-semibold text-xs mt-1">{renderIDR(item.product.price)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 pt-2 sm:pt-0">
                      {/* Qty incrementors */}
                      <div className="flex items-center gap-2 border border-stone-100 p-1 rounded-full bg-stone-50">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, -1)}
                          className="p-1 hover:bg-white rounded-full text-stone-500 hover:text-stone-900 transition-colors shadow-xs"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono text-xs font-bold px-2.5 text-center min-w-[20px]">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.product.id, 1)}
                          className="p-1 hover:bg-white rounded-full text-stone-500 hover:text-stone-900 transition-colors shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Total and delete line item */}
                      <div className="flex items-center gap-4 text-right">
                        <div className="space-y-0.5">
                          <p className="text-[9px] uppercase text-stone-400 font-mono tracking-wider">{t("cart_subtotal_col")}</p>
                          <p className="font-mono text-sm text-bakery-dark font-bold">
                            {renderIDR(item.product.price * item.quantity)}
                          </p>
                        </div>

                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="p-2.5 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promotion / Free shipping progress info bar */}
              <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200/50 flex flex-col md:flex-row gap-3 items-center justify-between">
                <div className="flex items-center gap-3 text-center md:text-left">
                  <div className="text-2xl">🎁</div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-bakery-gold-dark font-serif">{t("cart_promo_title")}</p>
                    <p className="text-[11px] text-stone-500 font-sans">{t("cart_promo_desc")}</p>
                  </div>
                </div>

                {itemsTotal >= 100000 ? (
                  <span className="text-xs bg-emerald-500 text-white font-semibold px-3 py-1.5 rounded-full uppercase tracking-wider font-sans shadow-sm flex items-center gap-1.5 animate-pulse">
                    <ShieldCheck className="w-3.5 h-3.5 stroke-[3]" />
                    <span>{t("cart_promo_unlocked")}</span>
                  </span>
                ) : (
                  <span className="text-xs font-bold font-mono text-stone-600 bg-white/80 py-1.5 px-3 rounded-xl border border-amber-300/40">
                    {t("cart_promo_lock", { diff: renderIDR(100000 - itemsTotal) })}
                  </span>
                )}
              </div>

            </div>

            {/* Right Column: Checkout Form and billing details (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Profile/Receipt Details */}
              <div className="bg-white rounded-[40px] p-6 md:p-8 border border-stone-100/80 shadow-md">
                <form id="cart-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-stone-100">
                    <User className="w-5 h-5 text-bakery-gold" />
                    <h4 className="font-serif text-lg font-bold text-bakery-dark">{t("cart_delivery_details_header")}</h4>
                  </div>

                  {/* Recipient Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-stone-400" />
                      <span>{t("cart_label_name")}</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      placeholder={t("cart_placeholder_name")}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-sm p-3 border border-stone-200 rounded-2xl focus:outline-none focus:ring-1 focus:ring-bakery-gold focus:border-bakery-gold font-sans"
                    />
                  </div>

                  {/* Recipient Phone */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-stone-400" />
                      <span>{t("cart_label_phone")}</span>
                    </label>
                    <input 
                      type="tel" 
                      required
                      placeholder={t("cart_placeholder_phone")}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-sm p-3 border border-stone-200 rounded-2xl focus:outline-none focus:ring-1 focus:ring-bakery-gold focus:border-bakery-gold font-mono"
                    />
                  </div>

                  {/* Recipient Email */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-stone-400" />
                      <span>{t("cart_label_email")}</span>
                    </label>
                    <input 
                      type="email" 
                      required
                      placeholder={t("cart_placeholder_email")}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-sm p-3 border border-stone-200 rounded-2xl focus:outline-none focus:ring-1 focus:ring-bakery-gold focus:border-bakery-gold font-sans"
                    />
                  </div>

                  {/* Fulfillment strategy selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-stone-500 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-stone-400" />
                      <span>{t("cart_fulfillment_method")}</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setShippingMethod("delivery")}
                        className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                          shippingMethod === "delivery" 
                            ? "bg-amber-50/50 border-bakery-gold text-bakery-gold-dark" 
                            : "border-stone-200 hover:bg-stone-50 text-stone-500 bg-stone-50/50"
                        }`}
                      >
                        <span>{t("cart_method_delivery")}</span>
                        <span className="text-[10px] font-normal text-stone-400 leading-normal">{t("cart_method_delivery_sub")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShippingMethod("pickup")}
                        className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all text-center cursor-pointer ${
                          shippingMethod === "pickup" 
                            ? "bg-amber-50/50 border-bakery-gold text-bakery-gold-dark" 
                            : "border-stone-200 hover:bg-stone-50 text-stone-500 bg-stone-50/50"
                        }`}
                      >
                        <span>{t("cart_method_pickup")}</span>
                        <span className="text-[10px] font-normal text-stone-400 leading-normal">{t("cart_method_pickup_sub")}</span>
                      </button>
                    </div>
                  </div>

                  {/* Berau Location Address */}
                  {shippingMethod === "delivery" && (
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-stone-500 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        <span>{t("cart_label_address")}</span>
                      </label>
                      <textarea 
                        rows={3}
                        required
                        placeholder={t("cart_placeholder_address")}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full text-sm p-3 border border-stone-200 rounded-2xl focus:outline-none focus:ring-1 focus:ring-bakery-gold focus:border-bakery-gold font-sans"
                      />
                    </div>
                  )}

                  {/* Baker special directions */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 flex items-center gap-1.5">
                      <Notebook className="w-3.5 h-3.5 text-stone-400" />
                      <span>{t("cart_label_note")}</span>
                    </label>
                    <textarea 
                      rows={2}
                      placeholder={t("cart_placeholder_note")}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="w-full text-sm p-3 border border-stone-200 rounded-2xl focus:outline-none focus:ring-1 focus:ring-bakery-gold focus:border-bakery-gold font-sans"
                    />
                  </div>

                  {/* Handle checkout error validation notes */}
                {errorMsg && (
                  <div className="flex items-start gap-2 text-red-500 text-xs font-semibold leading-normal font-sans bg-red-50 p-3 rounded-xl border border-red-100">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>{errorMsg}</p>
                  </div>
                )}
                </form>
              </div>

              {/* Price Calculation Bill Card */}
              <div className="bg-gradient-to-br from-stone-900 to-amber-950 text-white rounded-[40px] p-6 md:p-8 space-y-6 shadow-md">
                <h4 className="font-serif text-lg font-bold border-b border-white/10 pb-3 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-amber-500" />
                  <span>{t("cart_invoice_title")}</span>
                </h4>

                <div className="space-y-3 text-xs md:text-sm font-sans font-medium">
                  
                  <div className="flex justify-between text-stone-300">
                    <span>{t("cart_invoice_items_total")}</span>
                    <span className="font-mono">{renderIDR(itemsTotal)}</span>
                  </div>

                  {shippingMethod === "delivery" && (
                    <div className="flex justify-between text-stone-300">
                      <span>{t("cart_invoice_courier_fee")}</span>
                      <span className="font-mono">
                        {shippingCharge === 0 ? t("cart_invoice_free") : renderIDR(shippingCharge)}
                      </span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-white/15 flex justify-between items-end">
                    <span className="font-serif text-base font-bold text-amber-100">{t("cart_invoice_grand_total")}</span>
                    <span className="font-mono text-xl md:text-2xl font-black text-amber-400">{renderIDR(grandTotal)}</span>
                  </div>

                </div>

                {/* Main Submit Action */}
                <button
                  type="submit"
                  form="cart-checkout-form"
                  disabled={isSubmitting}
                  className="w-full bg-bakery-amber hover:bg-bakery-gold text-white font-serif font-bold text-base p-4 rounded-2xl transition-all duration-300 shadow-md hover:shadow-xl cursor-pointer flex items-center justify-center gap-2.5 active:scale-99 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-wait"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{t("cart_btn_processing")}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>{t("cart_btn_submit")}</span>
                    </>
                  )}
                </button>

                <p className="text-[10px] text-center text-stone-400 font-sans leading-normal">
                  {t("cart_disclaimer")}
                </p>
              </div>

            </div>

          </div>
        )}

      </div>

      {showVerificationModal && createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity duration-300">
          <div className="bg-white w-full max-w-md rounded-[32px] border border-stone-100 overflow-hidden shadow-2xl animate-fade-in p-6 relative">
            <button 
              onClick={() => setShowVerificationModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 cursor-pointer transition p-1 hover:bg-stone-50 rounded-full"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            
            <div className="flex items-center space-x-3 border-b border-stone-100 pb-3 mb-6">
              <div className="p-2 bg-amber-50 rounded-full text-bakery-gold">
                <Lock className="w-4 h-4" />
              </div>
              <h3 className="font-serif text-sm font-bold text-bakery-dark uppercase tracking-wider">
                {t("otp_title")}
              </h3>
            </div>

            <div className="text-center space-y-4">
              <div className="flex justify-center my-3">
                <div className="p-3.5 bg-amber-50 text-bakery-gold rounded-full">
                  <ShieldCheck className="w-8 h-8 stroke-[1.5]" />
                </div>
              </div>

              <h2 className="font-serif text-lg font-bold text-bakery-dark">
                {t("otp_header")}
              </h2>
              
              <p className="text-stone-500 text-xs leading-relaxed font-sans max-w-xs mx-auto">
                {t("otp_sent_desc", { email: email })}
              </p>

              {/* Six circles code input */}
              <div className="flex justify-center space-x-2 my-6">
                {verificationCode.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    id={`verify-code-input-${idx}`}
                    onChange={(e) => handleVerificationCodeChange(e.target.value, idx)}
                    onKeyDown={(e) => handleVerificationCodeKeyDown(e, idx)}
                    className="w-11 h-11 border border-stone-200 rounded-full text-center font-sans font-bold text-base focus:outline-none focus:ring-1 focus:ring-bakery-gold bg-stone-50 text-bakery-dark transition"
                  />
                ))}
              </div>

              {verificationError && (
                <div className="text-[11px] text-red-700 font-serif italic flex items-center justify-center space-x-1.5 -mt-3 mb-4">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{verificationError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={executePlaceOrder}
                disabled={verificationCode.some(d => !d) || isVerifying}
                className={`w-full py-3.5 rounded-full text-xs font-serif font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer ${
                  verificationCode.some(d => !d)
                    ? "bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-100"
                    : "bg-bakery-amber text-white hover:bg-bakery-gold shadow-md"
                }`}
              >
                {isVerifying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>{t("otp_verify_btn")}</span>
              </button>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending}
                  className={`text-xs font-sans font-bold text-bakery-gold-dark hover:text-bakery-gold tracking-wide underline cursor-pointer ${
                    isResending ? "opacity-50 cursor-not-allowed animate-pulse" : ""
                  }`}
                >
                  {isResending ? "Resending..." : t("otp_resend_btn")}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}
