export interface Product {
  id: string;
  name: string;
  category: string;       // category name (mapped from API category_id)
  categoryId?: string | null; // raw category UUID from API (optional for static fallback)
  price: number;          // in IDR, e.g., 35000
  formattedPrice: string; // e.g., "Rp 35k"
  description: string;
  image: string;
  isFavorite?: boolean;   // first 4 products with isFavorite set
  stock?: number;          // optional; undefined means in-stock
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  count: number;
}

/** Local order record stored in localStorage + API order reference */
export interface Order {
  id: string;            // Tokovio API order UUID
  localId?: string;      // legacy local "WNY-xxxxx" display reference
  date: string;
  items: CartItem[];
  itemsTotal: number;
  shippingCharge: number;
  grandTotal: number;
  shippingMethod: "delivery" | "pickup";
  status: "pending" | "paid" | "shipped" | "completed" | "returned" | "cancelled" | "awaiting_quote" | "received" | "baking" | "delivering";
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  note?: string;
  paymentUrl?: string;
}
