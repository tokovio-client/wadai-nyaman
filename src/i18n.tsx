import React, { createContext, useContext, useState, ReactNode } from "react";

export type Language = "en" | "id";

// Translations dictionary covering all user-facing strings
export const translations = {
  // Navigation Tabs
  nav_home: {
    en: "Home Landing",
    id: "Beranda",
  },
  nav_home_short: {
    en: "Home",
    id: "Beranda",
  },
  nav_catalog: {
    en: "Bakery Catalog",
    id: "Katalog Roti",
  },
  nav_catalog_short: {
    en: "Catalog",
    id: "Katalog",
  },
  nav_cart: {
    en: "Cart Checkout",
    id: "Checkout Keranjang",
  },
  nav_cart_short: {
    en: "Cart",
    id: "Keranjang",
  },
  nav_tracking: {
    en: "Order Pipeline",
    id: "Status Pengiriman",
  },
  nav_tracking_short: {
    en: "Tracking",
    id: "Lacak",
  },
  nav_my_tray: {
    en: "My Tray",
    id: "Keranjang Saya",
  },

  // Hero & Header
  brand_title: {
    en: "Wadai Nyaman",
    id: "Wadai Nyaman",
  },
  brand_tagline: {
    en: "Homemade with Love & Tradition. Artisanal cakes and pastries, baked fresh daily. Experience pure Berau flavor.",
    id: "Dibuat Sendiri dengan Cinta & Tradisi. Kue dan roti buatan tangan, dipanggang segar setiap hari. Rasakan cita rasa Berau yang murni.",
  },
  brand_description: {
    en: "Combining heritage recipes with elite baking techniques. We deliver delicate textures, delightful sweetness, and aromatic warmth straight to your door.",
    id: "Memadukan resep warisan dengan teknik memanggang terbaik. Kami mengantarkan tekstur lembut, kemanisan yang pas, dan kehangatan aromatik langsung ke pintu Anda.",
  },
  header_order_now: {
    en: "Order Now",
    id: "Pesan Sekarang",
  },
  header_loved_by_locals: {
    en: "Loved by locals",
    id: "Disukai warga lokal",
  },
  header_orders_count: {
    en: "Over 1,200+ direct orders this month",
    id: "Lebih dari 1.200+ pesanan langsung bulan ini",
  },
  header_open_daily: {
    en: "Open Daily",
    id: "Buka Setiap Hari",
  },
  header_location: {
    en: "Location",
    id: "Lokasi",
  },
  header_response_time: {
    en: "Response Time",
    id: "Waktu Respon",
  },
  header_fast_response: {
    en: "Fast Response WA",
    id: "WA Respon Cepat",
  },
  header_logistics: {
    en: "Logistics",
    id: "Logistik",
  },
  header_delivery_available: {
    en: "Delivery Available",
    id: "Tersedia Pengiriman",
  },
  header_fresh_baked_daily: {
    en: "Baked fresh daily from raw local ingredients",
    id: "Dipanggang segar setiap hari dari bahan lokal alami",
  },
  header_badge_premium: {
    en: "Premium",
    id: "Premium",
  },
  header_badge_artisanal: {
    en: "Artisanal Bakery",
    id: "Roti Buatan Tangan",
  },

  // Our Story
  story_journey: {
    en: "Our Journey",
    id: "Perjalanan Kami",
  },
  story_title: {
    en: "Our Story",
    id: "Cerita Kami",
  },
  story_para1: {
    en: "Wadai Nyaman Bakery was born out of a profound passion for preserving Berau's sweet culinary traditions. We started as a backyard family oven baking custom Bingka cakes for special holidays.",
    id: "Wadai Nyaman Bakery lahir dari hasrat mendalam untuk melestarikan tradisi kuliner manis Berau. Kami memulai dari oven keluarga di halaman belakang yang memanggang kue Bingka pesanan untuk hari-hari raya khusus.",
  },
  story_para2: {
    en: "Our signature baking philosophy revolves around premium natural components: real cane sugar, farm-fresh duck eggs, rich hand-pressed coconut milk, and clean wheat grain. Today, we mix traditional processes with modern European pastry techniques to serve you the absolute best of both worlds.",
    id: "Filosofi memanggang khas kami berputar di sekitar bahan alami premium: gula tebu asli, telur bebek segar dari peternakan, santan kental perasan tangan, dan biji gandum bersih. Hari ini, kami memadukan proses tradisional dengan teknik pastri modern Eropa untuk menyajikan yang terbaik dari kedua dunia.",
  },
  story_operating_hours: {
    en: "Operating Hours",
    id: "Jam Operasional",
  },
  story_mon_fri: {
    en: "Monday - Friday",
    id: "Senin - Jumat",
  },
  story_sat: {
    en: "Saturday",
    id: "Sabtu",
  },
  story_sun_holiday: {
    en: "Sunday & Holiday",
    id: "Minggu & Hari Libur",
  },
  story_contacts: {
    en: "Contacts",
    id: "Kontak",
  },
  story_contacts_desc: {
    en: "Reach us directly via call or instant text message:",
    id: "Hubungi kami langsung via telepon atau pesan teks instan:",
  },
  story_open_maps: {
    en: "Open Google Maps",
    id: "Buka Google Maps",
  },

  // Catalog / Products Page
  catalog_banner_title: {
    en: "Wadai Nyaman Catalog",
    id: "Katalog Wadai Nyaman",
  },
  catalog_main_title: {
    en: "Artisanal Bakery Catalog",
    id: "Katalog Roti & Kue Tradisional",
  },
  catalog_banner_desc: {
    en: "Choose from our selection of locally baked Berau delicacies, fluffy bombolonis, soft buns, and buttery laminated croissants.",
    id: "Pilih dari seleksi kelezatan khas Berau yang dipanggang lokal, bomboloni empuk, roti lembut, dan croissant mentega berlapis.",
  },
  catalog_search_placeholder: {
    en: "Search for croissants, bingka, cakes...",
    id: "Cari croissant, bingka, kue...",
  },
  catalog_clear: {
    en: "Clear",
    id: "Hapus",
  },
  catalog_found_count: {
    en: "Found {count} luxury bakes",
    id: "Menampilkan {count} produk lezat",
  },
  catalog_sort_by: {
    en: "Sort by:",
    id: "Urutkan:",
  },
  catalog_sort_popular: {
    en: "💫 Popular & Recommends",
    id: "💫 Populer & Rekomendasi",
  },
  catalog_sort_price_asc: {
    en: "💰 Price: Low to High",
    id: "💰 Harga: Rendah ke Tinggi",
  },
  catalog_sort_price_desc: {
    en: "💎 Price: High to Low",
    id: "💎 Harga: Tinggi ke Rendah",
  },
  catalog_no_products: {
    en: "No Products Found",
    id: "Produk Tidak Ditemukan",
  },
  catalog_no_products_desc: {
    en: "We couldn't find any delicious match for \"{query}\". Try updating your spelling or choose another group!",
    id: "Kami tidak dapat menemukan hasil yang cocok untuk \"{query}\". Coba periksa ejaan Anda atau pilih kategori lain!",
  },
  catalog_reset: {
    en: "Reset Search & Filters",
    id: "Atur Ulang Pencarian",
  },
  catalog_loading: {
    en: "Loading our fresh bakery menu…",
    id: "Memuat menu roti segar kami…",
  },
  catalog_signature: {
    en: "SIGNATURE",
    id: "REKOMENDASI",
  },
  catalog_out_of_stock: {
    en: "HABIS",
    id: "HABIS",
  },
  catalog_view_details: {
    en: "View details",
    id: "Lihat detail",
  },
  catalog_price: {
    en: "Price",
    id: "Harga",
  },

  // Product Detail Modal
  modal_traditional_signature: {
    en: "Traditional Signature Bake",
    id: "Kue Khas Tradisional",
  },
  modal_allergen_warning: {
    en: "Allergen Warning",
    id: "Peringatan Alergen",
  },
  modal_allergen_text: {
    en: "Contains: Gluten, local dairy products, fresh eggs. Prepared in our kitchen sharing tree nuts contacts.",
    id: "Mengandung: Gluten, produk susu lokal, telur segar. Disiapkan di dapur kami yang juga mengolah kacang-kacangan.",
  },
  modal_gourmet_price: {
    en: "Gourmet Price",
    id: "Harga Spesial",
  },
  modal_add_to_tray: {
    en: "Add to Tray",
    id: "Tambah ke Keranjang",
  },
  modal_stock: {
    en: "Stok: {stock}",
    id: "Stok: {stock}",
  },
  modal_out_of_stock: {
    en: "Habis",
    id: "Habis",
  },

  // Cart Page
  cart_secure_checkout: {
    en: "SECURE CHECKOUT",
    id: "PEMBAYARAN AMAN",
  },
  cart_back_to_catalog: {
    en: "Back to Bakery Catalog",
    id: "Kembali ke Katalog",
  },
  cart_empty_title: {
    en: "Your baking tray is empty!",
    id: "Nampan panggang Anda kosong!",
  },
  cart_empty_desc: {
    en: "You haven't selected any bread, cakes, or pastries from our bakery yet. Let's find some sweets!",
    id: "Anda belum memilih roti, kue, atau pastri dari menu kami. Ayo cari yang manis-manis!",
  },
  cart_empty_btn: {
    en: "See Delicious Menu Catalog",
    id: "Lihat Katalog Menu Lezat",
  },
  cart_title: {
    en: "Shopping Cart Tray",
    id: "Keranjang Belanja",
  },
  cart_clear_tray: {
    en: "Clear Tray",
    id: "Kosongkan Keranjang",
  },
  cart_subtotal_col: {
    en: "Subtotal",
    id: "Subtotal",
  },
  cart_promo_title: {
    en: "Berau Delivery Promotion",
    id: "Promo Pengiriman Berau",
  },
  cart_promo_desc: {
    en: "Get free home delivery for orders above Rp 100k!",
    id: "Gratis ongkir untuk pesanan di atas Rp 100rb!",
  },
  cart_promo_unlocked: {
    en: "Free Shipping Unlocked!",
    id: "Gratis Ongkir Aktif!",
  },
  cart_promo_lock: {
    en: "Add {diff} more",
    id: "Tambah {diff} lagi",
  },
  cart_delivery_details_header: {
    en: "Delivery Details",
    id: "Detail Pengiriman",
  },
  cart_label_name: {
    en: "Sender/Recipient Name *",
    id: "Nama Pengirim/Penerima *",
  },
  cart_placeholder_name: {
    en: "e.g. Erwin Hermanto",
    id: "cth. Erwin Hermanto",
  },
  cart_label_phone: {
    en: "WhatsApp Number *",
    id: "Nomor WhatsApp *",
  },
  cart_placeholder_phone: {
    en: "e.g. 082256252010",
    id: "cth. 082256252010",
  },
  cart_label_email: {
    en: "Email Address *",
    id: "Alamat Email *",
  },
  cart_placeholder_email: {
    en: "e.g. erwin@example.com",
    id: "cth. erwin@example.com",
  },
  cart_fulfillment_method: {
    en: "Fulfillment Method",
    id: "Metode Pengiriman",
  },
  cart_method_delivery: {
    en: "🚀 Delivery",
    id: "🚀 Kirim ke Alamat",
  },
  cart_method_delivery_sub: {
    en: "Flat Rp 15k or free over 100k",
    id: "Flat Rp 15rb atau gratis di atas 100rb",
  },
  cart_method_pickup: {
    en: "🏠 Self-Pickup",
    id: "🏠 Ambil Sendiri",
  },
  cart_method_pickup_sub: {
    en: "Pick up at Jl. Mangga 3, Berau",
    id: "Ambil di Jl. Mangga 3, Berau",
  },
  cart_label_address: {
    en: "Delivery Address *",
    id: "Alamat Pengiriman *",
  },
  cart_placeholder_address: {
    en: "Detail Address e.g. Gang, RT, House number or Complex description",
    id: "Alamat lengkap cth. Gang, RT, Nomor rumah, atau patokan",
  },
  cart_label_note: {
    en: "Note for the Baker (Optional)",
    id: "Catatan untuk Pemanggang (Opsional)",
  },
  cart_placeholder_note: {
    en: "e.g. Wrap separately, add birthday greeting text tag...",
    id: "cth. Bungkus terpisah, tambahkan ucapan ulang tahun...",
  },
  cart_invoice_title: {
    en: "Order Invoice Detail",
    id: "Detail Tagihan Pesanan",
  },
  cart_invoice_items_total: {
    en: "Menu Items Total",
    id: "Total Item Menu",
  },
  cart_invoice_courier_fee: {
    en: "Berau Courier Fee",
    id: "Biaya Kurir Berau",
  },
  cart_invoice_free: {
    en: "FREE (PROMO)",
    id: "GRATIS (PROMO)",
  },
  cart_invoice_grand_total: {
    en: "Grand Total",
    id: "Total Keseluruhan",
  },
  cart_btn_processing: {
    en: "Processing Order…",
    id: "Memproses Pesanan…",
  },
  cart_btn_submit: {
    en: "Send Order to WhatsApp",
    id: "Kirim Pesanan ke WhatsApp",
  },
  cart_disclaimer: {
    en: "Our bakery team will reply to confirm delivery dispatch schedule immediately. Thank you for baking with love!",
    id: "Tim bakery kami akan segera membalas untuk konfirmasi jadwal pengantaran. Terima kasih!",
  },
  cart_err_empty: {
    en: "Your bakery cart is currently empty! Grab some fresh pastries first.",
    id: "Keranjang belanja Anda kosong! Pilih beberapa menu pastri terlebih dahulu.",
  },
  cart_err_name: {
    en: "Please enter your name for the order receipt.",
    id: "Silakan masukkan nama Anda untuk nota pesanan.",
  },
  cart_err_phone: {
    en: "Please enter a valid telephone number so we can contact you.",
    id: "Silakan masukkan nomor telepon agar kami dapat menghubungi Anda.",
  },
  cart_err_email: {
    en: "Please enter a valid email address for security verification.",
    id: "Silakan masukkan alamat email yang valid untuk verifikasi keamanan.",
  },
  cart_err_address: {
    en: "Please enter your full delivery address in Berau.",
    id: "Silakan masukkan alamat pengiriman lengkap Anda di Berau.",
  },

  // OTP Verification Modal
  otp_title: {
    en: "Security Verification",
    id: "Verifikasi Keamanan",
  },
  otp_header: {
    en: "Verify your contact",
    id: "Verifikasi Kontak Anda",
  },
  otp_sent_desc: {
    en: "We've sent a 6-digit verification code to {email}. Please enter it below to proceed.",
    id: "Kami telah mengirimkan 6 digit kode verifikasi ke {email}. Silakan masukkan kode tersebut di bawah ini.",
  },
  otp_verify_btn: {
    en: "Verify & Place Order",
    id: "Verifikasi & Kirim Pesanan",
  },
  otp_resend_btn: {
    en: "Resend verification code",
    id: "Kirim ulang kode verifikasi",
  },
  otp_error_digits: {
    en: "Please enter all 6 digits.",
    id: "Silakan masukkan ke-6 digit kode.",
  },

  // Orders Page
  orders_realtime_tracking: {
    en: "Real-Time Tracking",
    id: "Pelacakan Real-Time",
  },
  orders_status_history: {
    en: "Order Status & History",
    id: "Status & Riwayat Pesanan",
  },
  orders_subtitle: {
    en: "Verify your active order delivery pipeline, trace past receipts, and view bakery invoices.",
    id: "Pantau proses pengiriman pesanan aktif Anda, riwayat nota, dan tagihan.",
  },
  orders_refresh_status: {
    en: "Refresh Status",
    id: "Segarkan Status",
  },
  orders_clear_history: {
    en: "Clear History",
    id: "Hapus Riwayat",
  },
  orders_empty_title: {
    en: "No Orders Found",
    id: "Tidak Ada Pesanan",
  },
  orders_empty_desc: {
    en: "You have not placed any orders yet. Place an order on the Cart page first to see dynamic real-time status updates here!",
    id: "Anda belum memiliki riwayat pesanan. Silakan lakukan pemesanan di menu Keranjang untuk melihat pembaruan status!",
  },
  orders_browse_products: {
    en: "Browse Products",
    id: "Lihat Produk",
  },
  orders_go_to_cart: {
    en: "Go to Cart Tray",
    id: "Ke Keranjang",
  },
  orders_preordered_receipts: {
    en: "Pre-ordered Receipts",
    id: "Riwayat Nota Pesanan",
  },
  orders_tracking_pipeline: {
    en: "TRACKING PIPELINE",
    id: "PROSES PENGIRIMAN",
  },
  orders_progression_status: {
    en: "Order Progression Status",
    id: "Status Perkembangan Pesanan",
  },
  orders_no_header: {
    en: "ORDER NO.",
    id: "NO. PESANAN",
  },
  orders_step_1: {
    en: "1. Received",
    id: "1. Diterima",
  },
  orders_step_2: {
    en: "2. Baking",
    id: "2. Dipanggang",
  },
  orders_step_3: {
    en: "3. In Delivery",
    id: "3. Dikirim",
  },
  orders_step_4: {
    en: "4. Completed",
    id: "4. Selesai",
  },
  orders_desc_received: {
    en: "Our bakery dispatch has logged your order and is verifying payment/ingredient details.",
    id: "Tim kami telah mencatat pesanan Anda dan sedang memverifikasi pembayaran serta bahan baku.",
  },
  orders_desc_baking: {
    en: "The bakers are preparing your delicious croissants and custard tarts in our custom stone ovens!",
    id: "Pemanggang kami sedang menyiapkan croissant dan bingka lezat Anda di oven batu khusus!",
  },
  orders_desc_delivering: {
    en: "A professional courier has loaded your warm pastries and is heading to your designated address.",
    id: "Kurir profesional telah membawa roti hangat Anda dan sedang menuju ke alamat Anda.",
  },
  orders_desc_completed: {
    en: "The bakes have been successfully received. We hope you enjoy Wadai Nyaman's absolute best!",
    id: "Pesanan telah sukses diterima. Semoga Anda menikmati roti buatan Wadai Nyaman!",
  },
  orders_shipment_tracking: {
    en: "Shipment & Tracking",
    id: "Pengiriman & Pelacakan",
  },
  orders_track_package: {
    en: "Track Package",
    id: "Lacak Paket",
  },
  orders_delivery_proof_photo: {
    en: "Delivery Proof Photo",
    id: "Foto Bukti Pengiriman",
  },
  orders_updating_status: {
    en: "Updating status from server...",
    id: "Memperbarui status dari server…",
  },
  orders_payment_evidence_submitted: {
    en: "Payment Evidence Submitted",
    id: "Bukti Pembayaran Dikirim",
  },
  orders_waiting_verification: {
    en: "Waiting for manual verification by the bakery team.",
    id: "Menunggu verifikasi manual oleh tim bakery kami.",
  },
  orders_pay_now: {
    en: "Pay Now / Complete Payment",
    id: "Bayar Sekarang / Selesaikan Pembayaran",
  },
  orders_confirm_delivery_header: {
    en: "Confirm Delivery Receipt",
    id: "Konfirmasi Penerimaan",
  },
  orders_upload_proof_desc: {
    en: "Upload a photo proof of receipt (required)",
    id: "Unggah foto bukti penerimaan (wajib)",
  },
  orders_delivery_confirmed: {
    en: "Delivery Confirmed!",
    id: "Pengiriman Dikonfirmasi!",
  },
  orders_enjoy_bakes: {
    en: "We hope you enjoy your warm bakes!",
    id: "Semoga Anda menikmati roti hangat kami!",
  },
  orders_clear_history_confirm: {
    en: "Are you sure you want to clear your local order history? This does not cancel orders sent on WhatsApp.",
    id: "Apakah Anda yakin ingin menghapus riwayat pesanan lokal? Langkah ini tidak akan membatalkan pesanan di WhatsApp.",
  },

  // Complete Payment Portal
  payment_complete_header: {
    en: "Complete Payment",
    id: "Selesaikan Pembayaran",
  },
  payment_choose_method: {
    en: "How would you like to pay for order {id}?",
    id: "Bagaimana Anda ingin membayar pesanan {id}?",
  },
  payment_method_auto: {
    en: "Automated Payment",
    id: "Pembayaran Otomatis",
  },
  payment_method_auto_sub: {
    en: "QRIS, E-wallet, Virtual Account",
    id: "QRIS, E-wallet, Virtual Account",
  },
  payment_method_manual: {
    en: "Manual Bank Transfer",
    id: "Transfer Bank Manual",
  },
  payment_method_manual_sub: {
    en: "Transfer manually & upload receipt",
    id: "Transfer secara manual & unggah bukti transfer",
  },
  payment_manual_title: {
    en: "Manual Transfer Details",
    id: "Detail Transfer Manual",
  },
  payment_total_to_pay: {
    en: "Total to pay: {total}",
    id: "Total yang harus dibayar: {total}",
  },
  payment_target_accounts: {
    en: "Target Accounts",
    id: "Rekening Tujuan",
  },
  payment_upload_proof: {
    en: "Upload Proof of Transfer",
    id: "Unggah Bukti Transfer",
  },
  payment_tap_select_photo: {
    en: "Tap to select photo",
    id: "Ketuk untuk memilih foto",
  },
  payment_file_requirement: {
    en: "JPEG or PNG up to 10MB",
    id: "JPEG atau PNG hingga 10MB",
  },
  payment_submit_proof: {
    en: "Submit Proof of Payment",
    id: "Kirim Bukti Pembayaran",
  },
  payment_submitted_success: {
    en: "Payment Proof Submitted!",
    id: "Bukti Pembayaran Terkirim!",
  },
  payment_submitted_desc: {
    en: "Thank you. Your payment evidence has been uploaded. The bakery team will verify your transfer and update your order status shortly.",
    id: "Terima kasih. Bukti pembayaran Anda telah diunggah. Tim kami akan memverifikasi dan segera memperbarui status pesanan Anda.",
  },
  payment_back_to_order_btn: {
    en: "Back to Order",
    id: "Kembali ke Pesanan",
  },
  payment_copied: {
    en: "Copied!",
    id: "Tersalin!",
  },

  // Category Names (translated at runtime if matched)
  category_all: {
    en: "All Creations",
    id: "Semua Produk",
  },
  category_traditional: {
    en: "Traditional Cakes",
    id: "Kue Tradisional",
  },
  category_breads: {
    en: "Fresh Breads",
    id: "Roti Segar",
  },
  category_pastries: {
    en: "Pastries & Croissants",
    id: "Pastri & Croissant",
  },
  category_beverages: {
    en: "Signature Drinks",
    id: "Minuman Khas",
  },

  // Explore Creations Section
  explore_title: {
    en: "Explore Our Creations",
    id: "Jelajahi Kreasi Kami",
  },
  explore_desc: {
    en: "Handcrafted with custom secret recipes handed down generations. Select a category to filter our gourmet bakes.",
    id: "Dibuat dengan tangan menggunakan resep rahasia keluarga turun-temurun. Pilih kategori untuk menyaring roti lezat kami.",
  },
  explore_items_count: {
    en: "{count} items",
    id: "{count} menu",
  },

  // Customer Favorites Section
  favorites_badge_best_seller: {
    en: "BEST SELLER",
    id: "TERLARIS",
  },
  favorites_oven_fresh: {
    en: "Freshly Out of the Oven",
    id: "Segar dari Oven",
  },
  favorites_title_default: {
    en: "Customer Favorites",
    id: "Favorit Pelanggan",
  },
  favorites_title_bracket: {
    en: "Our Gourmet {category}",
    id: "Menu Spesial {category}",
  },
  favorites_order_btn: {
    en: "Order",
    id: "Pesan",
  },
  favorites_ordered_btn: {
    en: "Ordered ({count})",
    id: "Dipesan ({count})",
  },
  favorites_empty: {
    en: "No products currently listed in this culinary bracket.",
    id: "Tidak ada produk yang terdaftar di kategori kuliner ini.",
  },

  // Visual Gallery Section
  gallery_magic: {
    en: "Crafting the Magic",
    id: "Sentuhan Keajaiban",
  },
  gallery_title: {
    en: "Visual Gallery",
    id: "Galeri Foto",
  },
  gallery_lightbox_desc: {
    en: "Baked with passionate artisan techniques at Wadai Nyaman.",
    id: "Dipanggang dengan teknik artisan penuh gairah di Wadai Nyaman.",
  },

  // Ready to Feast / CTA section
  feast_ready: {
    en: "Ready to Feast?",
    id: "Siap Berpesta?",
  },
  feast_title: {
    en: "Ready to Order?",
    id: "Siap Memesan?",
  },
  feast_desc: {
    en: "Browse our full catalog menu, prepare your delivery options, and send orders to WhatsApp with a single tap. Let's feast today!",
    id: "Telusuri katalog lengkap kami, siapkan detail pengiriman Anda, dan kirim pesanan ke WhatsApp dengan sekali ketuk. Mari nikmati kelezatannya hari ini!",
  },
  feast_explore_btn: {
    en: "Explore Catalog",
    id: "Jelajahi Katalog",
  },
  feast_view_cart_btn: {
    en: "View My Cart ({count})",
    id: "Lihat Keranjang Saya ({count})",
  },

  // Toasts
  toast_increased_qty: {
    en: "Increased quantity of {name}!",
    id: "Jumlah {name} berhasil ditambah!",
  },
  toast_added_tray: {
    en: "Added {name} to your tray!",
    id: "Berhasil menambahkan {name} ke keranjang!",
  },
  toast_removed_tray: {
    en: "Removed {name} from tray.",
    id: "Berhasil menghapus {name} dari keranjang.",
  },
  toast_cleared_tray: {
    en: "Cleared your pastry tray.",
    id: "Keranjang belanja dikosongkan.",
  },
  toast_order_sent_wa: {
    en: "Order {id} sent to WhatsApp!",
    id: "Pesanan {id} terkirim ke WhatsApp!",
  },

  // Miscellaneous / Shared
  shared_est: {
    en: "Est. 2022",
    id: "Sejak 2022",
  },
  shared_wa_for_orders: {
    en: "• DM/WA for orders",
    id: "• Pesan via DM/WA",
  },
  shared_items_count: {
    en: "{count} pastries",
    id: "{count} kue/roti",
  },
  shared_all_creations: {
    en: "All Creations",
    id: "Semua Produk",
  },
};

export interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof typeof translations, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem("wn_language");
    if (saved === "en" || saved === "id") return saved;
    return "id"; // Default is Bahasa Indonesia
  });

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem("wn_language", newLang);
  };

  const t = (key: keyof typeof translations, params?: Record<string, string | number>): string => {
    const entry = translations[key];
    if (!entry) return String(key);
    let val = entry[lang] || entry["id"] || String(key);

    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        val = val.replace(`{${k}}`, String(v));
      });
    }
    return val;
  };

  return (
    <React.Fragment>
      <LanguageContext.Provider value={{ lang, setLang, t }}>
        {children}
      </LanguageContext.Provider>
    </React.Fragment>
  );
}

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useI18n must be used within a LanguageProvider");
  }
  return context;
}

export function translateCategory(nameOrId: string, t: any): string {
  const normalized = String(nameOrId).toLowerCase().trim().replace(/[\s-_]+/g, "");
  if (normalized === "all" || normalized === "allcreations") return t("category_all");
  if (normalized === "kuelebaran" || normalized === "traditionalcakes" || normalized === "soontan") return t("category_traditional");
  if (normalized === "rotimanis" || normalized === "freshbreads") return t("category_breads");
  if (normalized === "bomboloni" || normalized === "frenchbakery" || normalized === "pastriescroissants" || normalized === "antantan") return t("category_pastries");
  if (normalized === "signaturedrinks" || normalized === "beverages") return t("category_beverages");
  return nameOrId;
}
