import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  deleteProduct,
  FALLBACK_PRODUCTS,
  fetchProducts,
  upsertProduct,
} from '../api/productService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const ProductContext = createContext(null);

export function ProductProvider({ children }) {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const list = await fetchProducts();
      setProducts(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Realtime sync on public.products + silent refetch on window focus
  useEffect(() => {
    const onFocus = () => {
      refresh();
    };
    window.addEventListener('focus', onFocus);

    let channel = null;
    if (isSupabaseConfigured && supabase) {
      channel = supabase
        .channel('public:products')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'products' },
          () => {
            refresh();
          },
        )
        .subscribe();
    }

    return () => {
      window.removeEventListener('focus', onFocus);
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [refresh]);

  const saveProduct = async (payload) => {
    const saved = await upsertProduct(payload);
    await refresh();
    return saved;
  };

  const removeProduct = async (id) => {
    await deleteProduct(id);
    await refresh();
  };

  return (
    <ProductContext.Provider
      value={{ products, loading, refresh, saveProduct, removeProduct }}
    >
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error('useProducts must be used within ProductProvider');
  return ctx;
}
