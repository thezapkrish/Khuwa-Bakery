import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  BusinessSettings,
  Category,
  GalleryItem,
  OrderDraft,
  Product,
  ReviewItem,
} from '../types';

interface StorefrontContextValue {
  settings: BusinessSettings | null;
  categories: Category[];
  products: Product[];
  reviews: ReviewItem[];
  gallery: GalleryItem[];
  loading: boolean;
  error: string | null;
  orderDraft: OrderDraft | null;
  setOrderDraft: (draft: OrderDraft | null) => void;
  refresh: () => Promise<void>;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderDraft, setOrderDraft] = useState<OrderDraft | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/storefront');
      if (!res.ok) {
        throw new Error('Could not load bakery catalog.');
      }
      const data = await res.json();
      setSettings(data.settings || null);
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setReviews(data.reviews || []);
      setGallery(data.gallery || []);
    } catch (err: any) {
      setError(err?.message || 'Unable to connect to the bakery storefront.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <StorefrontContext.Provider
      value={{
        settings,
        categories,
        products,
        reviews,
        gallery,
        loading,
        error,
        orderDraft,
        setOrderDraft,
        refresh,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) throw new Error('useStorefront must be used inside StorefrontProvider');
  return ctx;
}
