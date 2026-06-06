/**
 * Tokovio API client for Wadai Nyaman Bakery storefront.
 * All public storefront endpoints use X-API-Key authentication.
 * Order placement uses POST /stores/{slug}/orders.
 * Order tracking is public via GET /orders/{id}.
 */

const BASE_URL = import.meta.env.VITE_TOKOVIO_BASE_URL as string;
const API_KEY = import.meta.env.VITE_TOKOVIO_API_KEY as string;
const STORE_SLUG = import.meta.env.VITE_TOKOVIO_STORE_SLUG as string;

const HEADERS = {
  "X-API-Key": API_KEY,
  "Content-Type": "application/json",
};

// ─── Response Types ──────────────────────────────────────────────────────────

export interface ApiProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  is_active: boolean;
  image_url: string;
  category_id: string | null;
  images?: Array<{ id: string; url: string; position: number }>;
  variants?: Array<{ id: string; name: string; price: number; stock: number; sku: string }>;
  created_at: string;
}

export interface ApiCategory {
  id: string;
  name: string;
  description: string;
}

export interface ApiStore {
  id: string;
  slug: string;
  name: string;
  description: string;
  logo_url: string;
  theme_config: string;
  payment_config: string;
  shipping_config: string;
  seo_config: string;
  is_published: boolean;
  custom_storefront_url: string;
  created_at: string;
}

export interface ApiShippingMethod {
  courier: string;
  service: string;
  price: number;
}

export interface PlaceOrderRequest {
  items: Array<{
    productId: string;
    variantId?: string;
    quantity: number;
  }>;
  customerInfo: {
    name: string;
    phone: string;
    email?: string;
  };
  shippingAddress: {
    address: string;
    city?: string;
    postal_code?: string;
  };
  payment_method: string;
  shipping_method: string;
  shipping_price: number;
  is_preorder?: boolean;
  client_origin?: string;
}

export interface ApiOrder {
  id: string;
  buyer_name: string;
  buyer_phone: string;
  buyer_email: string;
  buyer_address: string;
  total_amount: number;
  shipping_cost: number;
  courier: string;
  tracking_number: string;
  tracking_link: string;
  status: "pending" | "paid" | "shipped" | "completed" | "returned" | "cancelled" | "awaiting_quote";
  payment_method: string;
  payment_url: string;
  payment_evidence_url: string;
  delivery_photo_url: string;
  is_preorder: boolean;
  created_at: string;
  items: Array<{
    id: string;
    product_id: string;
    product_name: string;
    variant_id: string | null;
    variant_name: string | null;
    quantity: number;
    price: number;
  }>;
}

// ─── API Functions ────────────────────────────────────────────────────────────

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      ...HEADERS,
      ...(options?.headers || {}),
    },
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "Unknown error");
    throw new Error(`API Error ${res.status}: ${errorText}`);
  }

  return res.json() as Promise<T>;
}

/** Fetch all products for the store */
export async function fetchProducts(): Promise<ApiProduct[]> {
  return apiFetch<ApiProduct[]>(`/stores/${STORE_SLUG}/products`);
}

/** Fetch all categories for the store */
export async function fetchCategories(): Promise<ApiCategory[]> {
  return apiFetch<ApiCategory[]>(`/stores/${STORE_SLUG}/categories`);
}

/** Fetch store details */
export async function fetchStore(): Promise<ApiStore> {
  return apiFetch<ApiStore>(`/stores/${STORE_SLUG}`);
}

/** Fetch available shipping methods */
export async function fetchShippingMethods(): Promise<{ data: ApiShippingMethod[] }> {
  return apiFetch<{ data: ApiShippingMethod[] }>(`/stores/${STORE_SLUG}/shipping-methods`);
}

/** Place a new order — returns the created Order */
export async function placeOrder(payload: PlaceOrderRequest): Promise<ApiOrder> {
  return apiFetch<ApiOrder>(`/stores/${STORE_SLUG}/orders`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/** Get a single order by ID (public, no auth needed) */
export async function fetchOrder(orderId: string): Promise<ApiOrder> {
  const res = await fetch(`${BASE_URL}/orders/${orderId}`);
  if (!res.ok) {
    throw new Error(`Failed to load order: ${res.status}`);
  }
  return res.json() as Promise<ApiOrder>;
}

/** Request OTP for security verification */
export async function requestOtp(target: string, method: "email" | "sms" = "email"): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/request-otp", {
    method: "POST",
    body: JSON.stringify({ target, method }),
  });
}

/** Verify Buyer OTP code */
export async function verifyBuyerOtp(target: string, code: string): Promise<{ success: boolean; message?: string }> {
  return apiFetch<{ success: boolean; message?: string }>("/auth/verify-buyer-otp", {
    method: "POST",
    body: JSON.stringify({ target, code }),
  });
}

/** Upload payment proof for a manual transfer order */
export async function uploadPaymentEvidence(orderId: string, file: File): Promise<{ success: boolean }> {
  const formData = new FormData();
  formData.append("evidence", file);

  const res = await fetch(`${BASE_URL}/orders/${orderId}/payment-evidence`, {
    method: "POST",
    headers: {
      "X-API-Key": API_KEY,
    },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`HTTP Error ${res.status}: ${text}`);
  }

  return res.json() as Promise<{ success: boolean }>;
}

/** Confirm delivery with an optional photo */
export async function confirmDelivery(orderId: string, photo?: File): Promise<{ success: boolean }> {
  const formData = new FormData();
  if (photo) {
    formData.append("photo", photo);
  }

  const res = await fetch(`${BASE_URL}/orders/${orderId}/deliver`, {
    method: "POST",
    headers: {
      "X-API-Key": API_KEY,
    },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`HTTP Error ${res.status}: ${text}`);
  }

  return res.json() as Promise<{ success: boolean }>;
}

export { STORE_SLUG };

