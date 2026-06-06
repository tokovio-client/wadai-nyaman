/**
 * React hooks for Tokovio API data fetching.
 * Provides loading/error states and caches results.
 */
import { useState, useEffect, useCallback } from "react";
import {
  fetchProducts,
  fetchCategories,
  ApiProduct,
  ApiCategory,
} from "./api";
import { Product, Category } from "./types";

// ─── Mappers ──────────────────────────────────────────────────────────────────

const CATEGORY_IMAGES: Record<string, string> = {
  "kue-lebaran": "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?q=80&w=600&auto=format&fit=crop",
  "roti-manis": "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?q=80&w=600&auto=format&fit=crop",
  "bomboloni": "https://images.unsplash.com/photo-1530610476181-d834309647bb?q=80&w=600&auto=format&fit=crop",
  "soontan": "https://images.unsplash.com/photo-1587314168485-3236d6710814?q=80&w=600&auto=format&fit=crop",
  "antantan": "https://images.unsplash.com/photo-1557827983-012eb6ea8dc1?q=80&w=600&auto=format&fit=crop",
  "french-bakery": "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&auto=format&fit=crop"
};

function getCategorySlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
}

function formatIDR(price: number): string {
  if (price >= 1000000) return `Rp ${(price / 1000000).toFixed(1)}jt`;
  if (price >= 1000) return `Rp ${Math.round(price / 1000)}k`;
  return `Rp ${price}`;
}

/**
 * Map an API product to our local Product type.
 * Category name is resolved using the provided categories map.
 */
export function mapApiProduct(
  p: ApiProduct,
  categoriesById: Map<string, string>,
  index: number
): Product {
  const categoryName = p.category_id
    ? categoriesById.get(p.category_id) ?? "other"
    : "other";

  // Normalize category name to slug-like format matching legacy data
  const categorySlug = categoryName
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]/g, "");

  return {
    id: p.id,
    name: p.name,
    category: categorySlug,
    categoryId: p.category_id,
    price: p.price,
    formattedPrice: formatIDR(p.price),
    description: p.description,
    image: p.image_url || `https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop`,
    stock: p.stock,
    isFavorite: index < 4 && p.stock > 0, // first 4 active products are "featured"
  };
}

/** Map API categories to local Category type */
export function mapApiCategory(c: ApiCategory, productCount: number): Category {
  const slug = getCategorySlug(c.name);
  return {
    id: c.id,
    name: c.name,
    image: CATEGORY_IMAGES[slug] || `https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=400&auto=format&fit=crop`,
    count: productCount,
  };
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

interface UseProductsResult {
  products: Product[];
  categories: Category[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

let cachedProducts: Product[] | null = null;
let cachedCategories: Category[] | null = null;

export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>(cachedProducts ?? []);
  const [categories, setCategories] = useState<Category[]>(cachedCategories ?? []);
  const [loading, setLoading] = useState(!cachedProducts);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [apiProducts, apiCategories] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);

      const rawProducts = apiProducts ?? [];
      const rawCategories = apiCategories ?? [];

      // Build lookup map: categoryId → categoryName
      const categoriesById = new Map<string, string>(
        rawCategories.map((c) => [c.id, c.name])
      );

      const mappedProducts = rawProducts
        .filter((p) => p && p.is_active)
        .map((p, i) => mapApiProduct(p, categoriesById, i));

      // Build "All" category + per-category counts
      const allCategory: Category = {
        id: "all",
        name: "All Creations",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=600&auto=format&fit=crop",
        count: mappedProducts.length,
      };

      const mappedCategories: Category[] = [
        allCategory,
        ...rawCategories.map((c) => {
          const count = mappedProducts.filter((p) => p.categoryId === c.id).length;
          return mapApiCategory(c, count);
        }),
      ];

      cachedProducts = mappedProducts;
      cachedCategories = mappedCategories;
      setProducts(mappedProducts);
      setCategories(mappedCategories);
    } catch (err) {
      console.error("Failed to fetch products from Tokovio API:", err);
      setError("Gagal memuat produk dari server.");
      cachedProducts = [];
      cachedCategories = [];
      setProducts([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!cachedProducts) {
      load();
    }
  }, [load]);

  return { products, categories, loading, error, refetch: load };
}
