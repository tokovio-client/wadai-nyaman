import { useState, useEffect, useCallback, useRef, ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { Order } from "../types";
import { fetchOrder, ApiOrder, fetchStore, uploadPaymentEvidence, confirmDelivery } from "../api";
import { AlertCircle, Clock, ShoppingBag, MapPin, Phone, CheckCircle2, ChevronRight, RefreshCw, FileText, PackageCheck, Send, Activity, ShieldCheck, HelpCircle, ExternalLink, Loader2, Lock, Upload, X, Camera, ImageIcon, Copy, Info, CreditCard, ArrowLeft } from "lucide-react";
import { useI18n, translateCategory } from "../i18n";

interface OrdersPageProps {
  onNavigateToCatalog: () => void;
  onNavigateToCart: () => void;
}

export function OrdersPage({ onNavigateToCatalog, onNavigateToCart }: OrdersPageProps) {
  const { t, lang } = useI18n();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [liveOrderData, setLiveOrderData] = useState<ApiOrder | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Store metadata
  const [store, setStore] = useState<any>(null);

  // Payment Proof Upload States
  const [showPaymentPortal, setShowPaymentPortal] = useState(false);
  const [paymentStage, setPaymentStage] = useState<"choose" | "manual" | "uploading" | "done" | "error">("choose");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<string | null>(null);
  const [uploadState, setUploadState] = useState<"idle" | "uploading" | "done">("idle");
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Delivery Confirm States
  const [deliveryPhoto, setDeliveryPhoto] = useState<File | null>(null);
  const [deliveryPreview, setDeliveryPreview] = useState<string | null>(null);
  const [deliveryStage, setDeliveryStage] = useState<"idle" | "confirm" | "uploading" | "done" | "error">("idle");
  const [deliveryError, setDeliveryError] = useState("");
  const deliveryFileRef = useRef<HTMLInputElement>(null);

  // Fetch store details on mount
  useEffect(() => {
    fetchStore()
      .then((data) => setStore(data))
      .catch((err) => console.warn("Failed to load store metadata", err));
  }, []);

  // Load history from localStorage
  useEffect(() => {
    const historyStr = localStorage.getItem("wn_orders_history");
    if (historyStr) {
      try {
        const parsed: Order[] = JSON.parse(historyStr);
        setOrders(parsed);
        if (parsed.length > 0 && !selectedOrderId) {
          setSelectedOrderId(parsed[0].id);
        }
      } catch (err) {
        console.error("Error parsing history orders", err);
      }
    }
  }, [refreshKey]);

  // Fetch live order status from API whenever selected order changes
  const fetchLiveStatus = useCallback(async (orderId: string) => {
    if (!orderId) return;
    setLiveLoading(true);

    try {
      const live = await fetchOrder(orderId);
      setLiveOrderData(live);
      // Also update the cached order status in localStorage
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: live.status } : o
        )
      );
    } catch (err) {
      console.warn("Could not fetch live order status", err);
      setLiveOrderData(null);
    } finally {
      setLiveLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedOrderId) {
      fetchLiveStatus(selectedOrderId);
    } else {
      setLiveOrderData(null);
    }
  }, [selectedOrderId, fetchLiveStatus]);

  const handleCopy = (num: string, id: string) => {
    navigator.clipboard.writeText(num);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleEvidenceFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Image must be smaller than 10 MB.");
      return;
    }
    setUploadError("");
    setEvidenceFile(file);
    setEvidencePreview(URL.createObjectURL(file));
  };

  const handleUploadPaymentProof = async () => {
    if (!evidenceFile || !selectedOrderId) return;
    setUploadState("uploading");
    setUploadError("");
    try {
      await uploadPaymentEvidence(selectedOrderId, evidenceFile);
      setUploadState("done");
      setPaymentStage("done");
      await fetchLiveStatus(selectedOrderId);
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload. Please try again.");
      setUploadState("idle");
    }
  };

  const handleDeliveryFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setDeliveryError("Please select an image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setDeliveryError("Image must be smaller than 10 MB.");
      return;
    }
    setDeliveryError("");
    setDeliveryPhoto(file);
    setDeliveryPreview(URL.createObjectURL(file));
  };

  const handleConfirmDeliverySubmit = async () => {
    if (!deliveryPhoto || !selectedOrderId) {
      setDeliveryError("Please upload a photo as evidence.");
      return;
    }
    setDeliveryStage("uploading");
    setDeliveryError("");
    try {
      await confirmDelivery(selectedOrderId, deliveryPhoto);
      setDeliveryStage("done");
      await fetchLiveStatus(selectedOrderId);
    } catch (err: any) {
      setDeliveryError(err.message || "Something went wrong.");
      setDeliveryStage("error");
    }
  };

  const handleDeliveryReset = () => {
    setDeliveryStage("idle");
    setDeliveryPhoto(null);
    setDeliveryPreview(null);
    setDeliveryError("");
  };

  const renderIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Find currently active focused order
  const activeOrder = orders.find((o) => o.id === selectedOrderId);

  // Map Tokovio API status to our display status pipeline
  const getDisplayStatus = (order: Order): "received" | "baking" | "delivering" | "completed" => {
    const apiStatus = liveOrderData?.status ?? order.status;
    switch (apiStatus) {
      case "paid":
      case "pending":
      case "awaiting_quote":
        return "received";
      case "shipped":
        return "delivering";
      case "completed":
        return "completed";
      case "cancelled":
      case "returned":
        return "completed"; // Show as end state
      default:
        return "received";
    }
  };

  const getStatusLabel = (status: "received" | "baking" | "delivering" | "completed") => {
    switch (status) {
      case "received": return t("orders_progression_status");
      case "baking": return lang === "id" ? "Sedang Dipanggang" : "In The Oven (Baking)";
      case "delivering": return lang === "id" ? "Dalam Pengiriman" : "Out for Delivery (Courier)";
      case "completed": return lang === "id" ? "Selesai & Diterima" : "Delivered & Completed";
    }
  };

  // Get raw API status badge label
  const getApiStatusBadge = (order: Order) => {
    const s = liveOrderData?.status ?? order.status;
    const badges: Record<string, { label: string; cls: string }> = {
      pending:        { label: lang === "id" ? "Menunggu" : "Pending",  cls: "bg-stone-200 text-stone-600" },
      paid:           { label: lang === "id" ? "Dibayar" : "Paid",   cls: "bg-emerald-100 text-emerald-700" },
      shipped:        { label: lang === "id" ? "Dikirim" : "Shipped",   cls: "bg-sky-500 text-white" },
      completed:      { label: lang === "id" ? "Selesai" : "Completed",   cls: "bg-emerald-500 text-white" },
      cancelled:      { label: lang === "id" ? "Batal" : "Cancelled",   cls: "bg-red-100 text-red-600" },
      returned:       { label: lang === "id" ? "Retur" : "Returned",     cls: "bg-orange-100 text-orange-700" },
      awaiting_quote: { label: lang === "id" ? "Cek Ongkir" : "Courier Quote", cls: "bg-amber-500 text-white animate-pulse" },
    };
    return badges[s] ?? { label: s, cls: "bg-stone-200 text-stone-600" };
  };

  // Clear out individual order history
  const handleClearHistory = () => {
    if (window.confirm(t("orders_clear_history_confirm"))) {
      localStorage.removeItem("wn_orders_history");
      setOrders([]);
      setSelectedOrderId(null);
    }
  };

  const renderPaymentPortal = () => {
    if (!showPaymentPortal || !activeOrder) return null;

    let paymentConfig = null;
    try {
      paymentConfig = store?.payment_config ? JSON.parse(store.payment_config) : null;
    } catch (e) {
      console.error("Failed to parse payment_config", e);
    }
    const bankAccounts = paymentConfig?.bankAccounts || [];
    const manualEnabled = !!paymentConfig?.manualEnabled;

    return createPortal(
      <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity duration-300">
        <div className="bg-white w-full max-w-md rounded-[32px] border border-stone-100 overflow-hidden shadow-2xl animate-fade-in text-left p-6 relative">
          <button
            onClick={() => {
              setShowPaymentPortal(false);
              setPaymentStage("choose");
              setEvidenceFile(null);
              setEvidencePreview(null);
              setUploadError("");
            }}
            className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 cursor-pointer transition p-1 hover:bg-stone-50 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>

          {paymentStage === "choose" && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 border-b border-stone-100 pb-3 mb-6">
                <div className="p-2 bg-amber-50 rounded-full text-bakery-gold">
                  <CreditCard className="w-4 h-4" />
                </div>
                <h3 className="font-serif text-sm font-bold text-bakery-dark uppercase tracking-wider">
                  Complete Payment
                </h3>
              </div>

              <p className="text-stone-500 text-xs leading-relaxed font-sans mb-6">
                {t("payment_choose_method", { id: activeOrder.id.slice(0, 8).toUpperCase() })}
              </p>

              <div className="space-y-4">
                {activeOrder.paymentUrl && (
                  <button
                    onClick={() => {
                      if (activeOrder.paymentUrl) {
                        window.open(activeOrder.paymentUrl, "_blank");
                      }
                    }}
                    className="w-full flex items-center justify-between p-4 border border-stone-100 rounded-3xl hover:border-bakery-gold hover:bg-stone-50/50 transition-all group cursor-pointer text-left"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center text-bakery-gold shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-serif text-sm font-bold text-bakery-dark">{t("payment_method_auto")}</p>
                        <p className="text-[10px] text-stone-400 font-sans mt-0.5">{t("payment_method_auto_sub")}</p>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-stone-300 group-hover:text-bakery-gold transition-colors" />
                  </button>
                )}

                {manualEnabled && (
                  <button
                    onClick={() => setPaymentStage("manual")}
                    className="w-full flex items-center justify-between p-4 border border-stone-100 rounded-3xl hover:border-bakery-gold hover:bg-stone-50/50 transition-all group cursor-pointer text-left"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-amber-50 rounded-full flex items-center justify-center text-bakery-gold shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-serif text-sm font-bold text-bakery-dark">{t("payment_method_manual")}</p>
                        <p className="text-[10px] text-stone-400 font-sans mt-0.5">{t("payment_method_manual_sub")}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-bakery-gold transition-colors" />
                  </button>
                )}

                {!activeOrder.paymentUrl && !manualEnabled && (
                  <p className="text-xs text-stone-400 italic text-center py-4">
                    No payment methods configured for this store.
                  </p>
                )}
              </div>
            </div>
          )}

          {paymentStage === "manual" && (
            <div>
              <div className="flex items-center space-x-3 border-b border-stone-100 pb-3 mb-6">
                <button
                  onClick={() => setPaymentStage("choose")}
                  className="p-1 hover:bg-stone-50 rounded-full text-stone-400 hover:text-stone-700 transition cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <h3 className="font-serif text-sm font-bold text-bakery-dark uppercase tracking-wider">
                  {t("payment_manual_title")}
                </h3>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-stone-50 border border-stone-100 rounded-2xl mb-6">
                <Info className="w-4.5 h-4.5 text-bakery-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-bakery-dark font-sans leading-relaxed">
                    {t("payment_total_to_pay", { total: renderIDR(activeOrder.grandTotal) })}
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6 max-h-48 overflow-y-auto pr-1 no-scrollbar animate-fade-in">
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest font-mono">{t("payment_target_accounts")}</p>
                {bankAccounts.length > 0 ? (
                  bankAccounts.map((acc: any, idx: number) => (
                    <div key={idx} className="bg-stone-50 p-3.5 rounded-2xl border border-stone-100/50 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-bold text-bakery-gold-dark uppercase tracking-wider font-mono">{acc.bankName}</p>
                        <p className="text-sm font-mono font-bold text-bakery-dark tracking-wider my-0.5">{acc.accountNumber}</p>
                        <p className="text-[9px] text-stone-400 font-sans">a/n {acc.accountHolder}</p>
                      </div>
                      <button
                        onClick={() => handleCopy(acc.accountNumber, idx.toString())}
                        className="p-2 hover:bg-white border border-transparent hover:border-stone-200 rounded-xl text-bakery-gold transition cursor-pointer shrink-0"
                        title="Copy account number"
                      >
                        {copiedId === idx.toString() ? (
                          <span className="text-[9px] font-sans font-bold text-emerald-600">{t("payment_copied")}</span>
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-stone-400 italic">No bank accounts configured by seller.</p>
                )}
              </div>

              <div className="mb-6 animate-fade-in">
                <p className="text-[9px] font-bold text-stone-400 uppercase tracking-widest font-mono mb-3">{t("payment_upload_proof")}</p>
                <div
                  onClick={() => fileRef.current?.click()}
                  className={`relative h-32 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all overflow-hidden p-2
                    ${evidencePreview ? 'border-bakery-gold bg-stone-50/10' : 'border-stone-200 hover:border-bakery-gold hover:bg-stone-50'}`}
                >
                  {evidencePreview ? (
                    <img src={evidencePreview} alt="Receipt preview" className="w-full h-full object-contain" />
                  ) : (
                    <>
                       <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center text-stone-400">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      <p className="text-xs text-bakery-dark font-sans font-bold">{t("payment_tap_select_photo")}</p>
                      <p className="text-[9px] text-stone-400 font-serif italic">{t("payment_file_requirement")}</p>
                    </>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleEvidenceFileChange} />
              </div>

              {uploadError && (
                <div className="flex items-center space-x-1.5 text-[11px] text-red-700 font-serif italic mb-4">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{uploadError}</span>
                </div>
              )}

              <button
                onClick={handleUploadPaymentProof}
                disabled={!evidenceFile || uploadState === "uploading"}
                className={`w-full py-3 rounded-full text-xs font-serif font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer ${
                  !evidenceFile || uploadState === "uploading"
                    ? "bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-100"
                    : "bg-bakery-amber text-white hover:bg-bakery-gold shadow-md"
                }`}
              >
                {uploadState === "uploading" ? (
                  <><Loader2 className="w-3.5 h-3.5 animate-spin text-white" /><span>{lang === "id" ? "Mengunggah..." : "Uploading..."}</span></>
                ) : (
                  <><Upload className="w-3.5 h-3.5" /><span>{t("payment_submit_proof")}</span></>
                )}
              </button>
            </div>
          )}

          {paymentStage === "done" && (
            <div className="text-center py-6 space-y-4">
              <div className="flex justify-center">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-full">
                  <CheckCircle2 className="w-8 h-8 stroke-[1.5]" />
                </div>
              </div>
              <h2 className="font-serif text-base font-bold text-bakery-dark">
                {t("payment_submitted_success")}
              </h2>
              <p className="text-stone-500 text-xs leading-relaxed font-sans max-w-xs mx-auto">
                {t("payment_submitted_desc")}
              </p>
              <button
                onClick={() => {
                  setShowPaymentPortal(false);
                  setPaymentStage("choose");
                  setEvidenceFile(null);
                  setEvidencePreview(null);
                  setUploadError("");
                }}
                className="w-full py-3 bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-full text-xs font-serif font-bold uppercase tracking-wider transition cursor-pointer"
              >
                {t("payment_back_to_order_btn")}
              </button>
            </div>
          )}
        </div>
      </div>,
      document.body
    );
  };

  return (
    <div className="w-full bg-bakery-light py-10 px-6 min-h-[750px]">
      <div className="max-w-7xl mx-auto">
        
        {/* Page title and descriptive headings */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 pb-6 border-b border-stone-200">
          <div>
            <span className="text-xs font-semibold text-bakery-accent tracking-widest uppercase font-sans">
              {t("orders_realtime_tracking")}
            </span>
            <h3 className="font-serif text-3xl md:text-4xl font-bold text-bakery-dark">
              {t("orders_status_history")}
            </h3>
            <p className="text-stone-500 font-sans text-xs md:text-sm mt-1">
              {t("orders_subtitle")}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setRefreshKey(prev => prev + 1);
                if (selectedOrderId) fetchLiveStatus(selectedOrderId);
              }}
              className="px-4 py-2 bg-white hover:bg-stone-50 text-stone-700 font-semibold text-xs border border-stone-200 rounded-xl transition duration-200 flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${liveLoading ? "animate-spin text-bakery-amber" : ""}`} />
              <span>{t("orders_refresh_status")}</span>
            </button>

            {orders.length > 0 && (
              <button
                onClick={handleClearHistory}
                className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 font-semibold text-xs rounded-xl transition duration-200 cursor-pointer"
              >
                {t("orders_clear_history")}
              </button>
            )}
          </div>
        </div>

        {orders.length === 0 ? (
          /* Empty Order Page State */
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-xl mx-auto text-center py-20 px-6 bg-white rounded-[40px] shadow-sm border border-stone-100 flex flex-col items-center gap-6"
          >
            <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center text-3xl shadow-inner select-none">
              📃
            </div>
            <div className="space-y-2">
              <h4 className="font-serif text-2xl font-bold text-bakery-dark">{t("orders_empty_title")}</h4>
              <p className="text-stone-400 font-sans text-xs max-w-sm mx-auto leading-relaxed">
                {t("orders_empty_desc")}
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={onNavigateToCatalog}
                className="bg-bakery-amber hover:bg-bakery-gold text-white font-serif font-bold text-xs px-6 py-3 rounded-full transition-all duration-300 shadow-md"
              >
                {t("orders_browse_products")}
              </button>
              <button
                onClick={onNavigateToCart}
                className="bg-stone-900 hover:bg-stone-800 text-white font-serif font-bold text-xs px-6 py-3 rounded-full transition-all duration-300"
              >
                {t("orders_go_to_cart")}
              </button>
            </div>
          </motion.div>
        ) : (
          /* Two Column Order History Pipeline */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Sidebar List of previous orders (5 columns) */}
            <div className="lg:col-span-5 bg-white rounded-[40px] border border-stone-100 p-6 md:p-8 space-y-6 shadow-sm">
              <h4 className="font-serif text-lg font-bold text-bakery-dark border-b border-stone-100 pb-3">
                {t("orders_preordered_receipts")}
              </h4>

              <div className="space-y-3 max-h-[500px] overflow-y-auto no-scrollbar">
                {orders.map((order) => {
                  const isFocused = selectedOrderId === order.id;
                  const badge = getApiStatusBadge(order);
                  const totalItems = order.items.reduce((acc, c) => acc + c.quantity, 0);

                  return (
                    <div
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`p-4 rounded-3xl border transition-all cursor-pointer flex justify-between items-center ${
                        isFocused 
                          ? "bg-amber-50/50 border-bakery-gold text-bakery-gold-dark shadow-sm"
                          : "border-stone-100 hover:bg-stone-50 text-stone-600"
                      }`}
                    >
                      <div className="space-y-1 max-w-[210px]">
                        <p className="font-mono text-[10px] font-bold text-stone-400 truncate">{order.id}</p>
                        <p className="text-[10px] text-stone-400 font-sans">{order.date}</p>
                        <p className="text-[11px] font-medium font-sans truncate text-stone-500">
                          {t("shared_items_count", { count: totalItems })} • <span className="font-mono">{renderIDR(order.grandTotal)}</span>
                        </p>
                      </div>

                      {/* Right Tag badge style */}
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <ChevronRight className={`w-4 h-4 text-stone-300 transition-transform ${isFocused ? "translate-x-0.5 text-bakery-gold" : ""}`} />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Right Detailed focused Tracking Status & Reciept (7 Columns) */}
            <div className="lg:col-span-7 bg-white rounded-[40px] border border-stone-100 p-6 md:p-8 space-y-8 shadow-sm">
              {activeOrder ? (
                <>
                  {/* Status header with Tracking progress */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-start border-b border-stone-100 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold font-mono text-stone-400">{t("orders_tracking_pipeline")}</span>
                        </div>
                        <h4 className="font-serif text-2xl font-black text-bakery-dark mt-1">
                          {t("orders_progression_status")}
                        </h4>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-xs font-bold text-stone-400">{t("orders_no_header")}</p>
                        <p className="font-mono text-sm font-black text-bakery-dark text-amber-950">{activeOrder.id}</p>
                      </div>
                    </div>

                    {/* Simulating Pipeline Graphics */}
                    {(() => {
                      const computedVal = getDisplayStatus(activeOrder);
                      const steps: Array<"received" | "baking" | "delivering" | "completed"> = ["received", "baking", "delivering", "completed"];
                      const activeIndex = steps.indexOf(computedVal);

                      return (
                        <div className="py-6 px-4 md:px-6 bg-stone-50 rounded-3xl border border-stone-100">
                          
                          {/* Main Step Line Grid */}
                          <div className="relative flex justify-between items-center">
                            
                            {/* Inner active bar helper */}
                            <div className="absolute left-4 right-4 h-1 bg-stone-200 top-1/2 -translate-y-1/2 z-0">
                              <div 
                                className="h-full bg-bakery-amber transition-all duration-1000"
                                style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                              />
                            </div>

                            {/* Circle Items */}
                            {steps.map((st, sIdx) => {
                              const done = sIdx <= activeIndex;
                              const current = sIdx === activeIndex;

                              return (
                                <div key={st} className="relative z-10 flex flex-col items-center gap-2">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                                    current 
                                      ? "bg-bakery-amber text-white scale-110 ring-4 ring-amber-100" 
                                      : done 
                                      ? "bg-stone-900 text-amber-400" 
                                      : "bg-white text-stone-300 border border-stone-200"
                                  }`}>
                                    <span className="text-xs font-bold font-mono">{sIdx + 1}</span>
                                  </div>
                                </div>
                              );
                            })}

                          </div>

                          {/* Captions Text Grid */}
                          <div className="grid grid-cols-4 gap-1 text-[10px] md:text-xs text-center font-sans font-semibold text-stone-500 pt-4">
                            <span className={activeIndex >= 0 ? "text-bakery-dark" : "text-stone-300"}>{t("orders_step_1")}</span>
                            <span className={activeIndex >= 1 ? "text-bakery-dark font-bold" : "text-stone-300"}>{t("orders_step_2")}</span>
                            <span className={activeIndex >= 2 ? "text-bakery-dark font-bold" : "text-stone-300"}>{t("orders_step_3")}</span>
                            <span className={activeIndex >= 3 ? "text-bakery-dark font-bold" : "text-stone-300"}>{t("orders_step_4")}</span>
                          </div>

                          {/* Extra Helper status alerts */}
                          <div className="mt-6 pt-4 border-t border-stone-200/60 flex items-center gap-3">
                            <div className="p-2 bg-amber-100 text-bakery-gold rounded-xl">
                              <Activity className="w-5 h-5 stroke-[2.5]" />
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-xs font-bold text-bakery-dark">{getStatusLabel(computedVal)}</p>
                              <p className="text-[10px] text-stone-400 font-sans leading-relaxed">
                                {computedVal === "received" && t("orders_desc_received")}
                                {computedVal === "baking" && t("orders_desc_baking")}
                                {computedVal === "delivering" && t("orders_desc_delivering")}
                                {computedVal === "completed" && t("orders_desc_completed")}
                              </p>
                            </div>
                          </div>

                        </div>
                      );
                    })()}

                    {/* Shipment & Tracking Details */}
                    {liveOrderData && (liveOrderData.courier || liveOrderData.tracking_number) && (
                      <div className="py-4.5 px-5 bg-sky-50/40 rounded-3xl border border-sky-100/50 space-y-2.5">
                        <p className="text-[10px] font-bold font-mono text-sky-600 uppercase tracking-wider">{t("orders_shipment_tracking")}</p>
                        <div className="flex justify-between items-center text-xs font-sans">
                          <div>
                            <p className="font-bold text-stone-800">{liveOrderData.courier || "Courier Partner"}</p>
                            <p className="text-stone-500 font-mono mt-0.5">{liveOrderData.tracking_number || "Awaiting Tracking Number"}</p>
                          </div>
                          {liveOrderData.tracking_link && (
                            <a
                              href={liveOrderData.tracking_link}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl flex items-center gap-1 transition shadow-xs cursor-pointer"
                            >
                              <span>{t("orders_track_package")}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Delivery Confirmation Photo */}
                    {liveOrderData?.delivery_photo_url && (
                      <div className="space-y-2.5">
                        <p className="text-[10px] font-bold font-mono text-stone-400 uppercase tracking-wider">{t("orders_delivery_proof_photo")}</p>
                        <div className="relative aspect-video rounded-3xl overflow-hidden border border-stone-100 shadow-sm">
                          <img
                            src={liveOrderData.delivery_photo_url}
                            alt="Delivery Confirmation Proof"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>
                    )}

                    {/* Live tracking info or loading */}
                    {liveLoading && (
                      <div className="flex items-center gap-2 text-xs text-stone-400 font-sans py-2">
                        <Loader2 className="w-4 h-4 animate-spin text-bakery-amber" />
                        <span>{t("orders_updating_status")}</span>
                      </div>
                    )}

                    {/* Payment evidence (waiting manual confirmation) */}
                    {liveOrderData?.payment_evidence_url && (
                      <div className="rounded-3xl border border-stone-150 bg-stone-50/50 p-4.5 space-y-2">
                        <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider font-mono">
                          {t("orders_payment_evidence_submitted")}
                        </p>
                        <div className="relative aspect-video rounded-2xl overflow-hidden border border-stone-100 shadow-xs max-h-36">
                          <img
                            src={liveOrderData.payment_evidence_url}
                            alt="Payment receipt proof"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <p className="text-[10px] text-stone-400 text-center italic mt-1 leading-normal font-sans">
                          {t("orders_waiting_verification")}
                        </p>
                      </div>
                    )}

                    {/* Pay Now Button (if pending) */}
                    {liveOrderData && (liveOrderData.status === "pending" || liveOrderData.status === "awaiting_quote") && (
                      <button
                        onClick={() => {
                          setPaymentStage("choose");
                          setShowPaymentPortal(true);
                        }}
                        className="flex items-center gap-2 justify-center w-full py-3.5 px-5 bg-bakery-amber hover:bg-bakery-gold text-white rounded-2xl transition font-serif font-bold text-sm shadow-sm cursor-pointer"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>{t("orders_pay_now")}</span>
                      </button>
                    )}

                    {/* Deliver Confirm Uploader Box */}
                    {liveOrderData?.status === "shipped" && !liveOrderData.delivery_photo_url && (
                      <div className="rounded-3xl border border-stone-150 bg-stone-50/30 p-5 space-y-4 shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-50 rounded-full text-bakery-gold shrink-0">
                            <Camera className="w-5 h-5" />
                          </div>
                          <div>
                            <h3 className="font-serif font-bold text-bakery-dark text-sm">{t("orders_confirm_delivery_header")}</h3>
                            <p className="text-[10px] text-stone-400 font-sans">{t("orders_upload_proof_desc")}</p>
                          </div>
                        </div>

                        {deliveryStage === "done" ? (
                          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-50 p-4 flex flex-col items-center gap-2 text-center text-xs">
                            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                            <p className="font-serif font-bold text-emerald-800">{t("orders_delivery_confirmed")}</p>
                            <p className="text-stone-500 font-sans">{t("orders_enjoy_bakes")}</p>
                          </div>
                        ) : (
                          <>
                            <div
                              onClick={() => deliveryFileRef.current?.click()}
                              className={`relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed cursor-pointer transition-all min-h-[120px] overflow-hidden p-3
                                ${deliveryPreview ? "border-amber-450 bg-amber-50/10" : "border-stone-200 hover:border-bakery-gold hover:bg-stone-50"}`}
                            >
                              {deliveryPreview ? (
                                <img src={deliveryPreview} alt="Receipt proof preview" className="w-full h-28 object-cover rounded-xl" />
                              ) : (
                                <>
                                  <ImageIcon className="h-5 w-5 text-stone-300 animate-pulse" />
                                  <span className="text-xs text-stone-500 font-semibold font-sans">{t("payment_tap_select_photo")}</span>
                                  <span className="text-[9px] text-stone-400 font-sans">{t("payment_file_requirement")}</span>
                                </>
                              )}
                              <input
                                ref={deliveryFileRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleDeliveryFileChange}
                              />
                            </div>

                            {deliveryPreview && (
                              <button
                                onClick={(e) => { e.stopPropagation(); setDeliveryPhoto(null); setDeliveryPreview(null); }}
                                className="text-[10px] text-red-500 hover:underline flex items-center gap-1 cursor-pointer font-semibold self-start"
                              >
                                <X className="h-3 w-3" /> {lang === "id" ? "Hapus foto" : "Remove photo"}
                              </button>
                            )}

                            {deliveryError && (
                              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-[11px] font-semibold leading-normal">
                                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                                <span>{deliveryError}</span>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={handleConfirmDeliverySubmit}
                              disabled={deliveryStage === "uploading" || !deliveryPhoto}
                              className={`w-full py-2.5 rounded-full text-xs font-serif font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
                                !deliveryPhoto || deliveryStage === "uploading"
                                  ? "bg-stone-200 text-stone-400 cursor-not-allowed border border-stone-100"
                                  : "bg-bakery-amber text-white hover:bg-bakery-gold"
                              }`}
                            >
                              {deliveryStage === "uploading" ? (
                                <><Loader2 className="h-3.5 w-3.5 animate-spin text-white" /> {lang === "id" ? "Mengonfirmasi..." : "Confirming..."}</>
                              ) : (
                                <><Upload className="h-3.5 w-3.5" /> {lang === "id" ? "Konfirmasi Pengantaran" : "Confirm Delivery"}</>
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Receipt Invoice Details */}
                  <div className="space-y-5">
                    <h5 className="font-serif text-base font-bold text-bakery-dark border-b border-stone-50 pb-2 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-stone-400" />
                      <span>{lang === "id" ? "Rincian Menu Pesanan" : "Order Items Breakdown"}</span>
                    </h5>

                    {/* Products details list */}
                    <div className="space-y-3">
                      {activeOrder.items.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center text-xs font-sans text-stone-600">
                          <div className="flex gap-2">
                            <span className="font-mono text-stone-400">x{item.quantity}</span>
                            <span className="font-semibold text-bakery-dark">{item.product.name}</span>
                          </div>
                          <span className="font-mono">{renderIDR(item.product.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Detailed address particulars summary */}
                    <div className="py-4 border-t border-b border-stone-100 grid grid-cols-2 gap-4 text-xs font-sans text-stone-600">
                      
                      <div className="space-y-3">
                        <div className="space-y-0.5">
                          <p className="text-[9px] uppercase text-stone-400 font-mono tracking-wider">{lang === "id" ? "Nama Penerima" : "Recipient Name"}</p>
                          <p className="font-bold text-bakery-dark">{activeOrder.customerName}</p>
                        </div>

                        <div className="space-y-0.5">
                          <p className="text-[9px] uppercase text-stone-400 font-mono tracking-wider">{lang === "id" ? "Nomor WhatsApp" : "WhatsApp Phone"}</p>
                          <p className="font-mono font-medium">{activeOrder.customerPhone}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-0.5">
                          <p className="text-[9px] uppercase text-stone-400 font-mono tracking-wider">{lang === "id" ? "Metode Pengiriman" : "Shipment Mode"}</p>
                          <p className="font-bold text-bakery-dark capitalize flex items-center gap-1">
                            <span>{activeOrder.shippingMethod === "delivery" ? t("cart_method_delivery") : t("cart_method_pickup")}</span>
                          </p>
                        </div>

                        <div className="space-y-0.5">
                          <p className="text-[9px] uppercase text-stone-400 font-mono tracking-wider">{lang === "id" ? "Alamat Pengiriman" : "Delivery Address"}</p>
                          <p className="line-clamp-2" title={activeOrder.customerAddress}>
                            {activeOrder.customerAddress || t("cart_method_pickup_sub")}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Extra Notes if any */}
                    {activeOrder.note && (
                      <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200/10 text-xs font-sans text-stone-500">
                        <strong className="text-stone-700">{lang === "id" ? "Catatan untuk Pemanggang:" : "Note for Baker:"}</strong> {activeOrder.note}
                      </div>
                    )}

                    {/* Fee Summary Invoice */}
                    <div className="space-y-2 text-xs font-sans font-medium text-stone-500 border-b border-stone-100 pb-4">
                      
                      <div className="flex justify-between">
                        <span>{t("cart_invoice_items_total")}</span>
                        <span className="font-mono">{renderIDR(activeOrder.itemsTotal)}</span>
                      </div>

                      {activeOrder.shippingMethod === "delivery" && (
                        <div className="flex justify-between">
                          <span>{t("cart_invoice_courier_fee")}</span>
                          <span className="font-mono">
                            {activeOrder.shippingCharge === 0 ? t("cart_invoice_free") : renderIDR(activeOrder.shippingCharge)}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between text-sm text-bakery-dark font-bold font-serif pt-2 border-t border-stone-150">
                        <span className="text-amber-950 font-black">{t("cart_invoice_grand_total")}</span>
                        <span className="font-mono text-amber-950 text-base">{renderIDR(activeOrder.grandTotal)}</span>
                      </div>
                    </div>

                    {/* Customer help link */}
                    <div className="pt-2 flex flex-col md:flex-row gap-3 items-center justify-between text-xs text-stone-400">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>{lang === "id" ? "ID Nota berhasil dicatat" : "Receipt ID successfully logged"}</span>
                      </span>

                      <a
                        href={`https://wa.me/6282256252010?text=Halo%20admin%2C%20saya%20ingin%20tanya%20status%20untuk%20nomor%20pesanan%20${activeOrder.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2.5 px-5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl transition font-sans font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Send className="w-3.5 h-3.5 text-amber-400" />
                        <span>{lang === "id" ? "Tanya Admin untuk Detail" : "Ask Admin for Details"}</span>
                      </a>
                    </div>

                  </div>
                </>
              ) : (
                <div className="text-center py-20 text-stone-400 font-sans">
                  {lang === "id" ? "Pilih nota pesanan dari daftar untuk melihat status pelacakan dan rincian lengkap informasi." : "Select an order receipt from the list to view tracking statuses and full breakdown information details."}
                </div>
              )}
            </div>

          </div>
        )}

      </div>
      {renderPaymentPortal()}
    </div>
  );
}
