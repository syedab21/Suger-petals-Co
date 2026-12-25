import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useProducts } from '../contexts/ProductContext';
import { formatMoney } from '../lib/orderUtils';
import { STORE_CONFIG } from '../lib/supabase';

const CART_KEY = 'sp_cart_v1';
const CartContext = createContext(null);

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function buildItemDisplayName(baseName, option, weight, occasion, customName) {
  const parts = [
    option,
    weight,
    occasion ? `Occasion: ${occasion}` : '',
    customName ? `Name: ${customName}` : '',
  ].filter((v) => v && String(v).trim());
  return parts.length ? `${baseName} (${parts.join(' · ')})` : baseName;
}

function buildCartKey(idOrName, option, weight, occasion, customName) {
  return [idOrName, option || '', weight || '', occasion || '', customName || '']
    .filter(Boolean)
    .join('__');
}

export function CartProvider({ children }) {
  const { products } = useProducts();
  const [rawItems, setRawItems] = useState(() => readStoredCart());

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(rawItems));
    } catch {
      /* ignore quota errors */
    }
  }, [rawItems]);

  // Live-hydrate images and titles from ProductContext while preserving chosen option, weight, occasion & custom name
  const items = useMemo(
    () =>
      rawItems.map((entry) => {
        const live = products.find(
          (p) => p.id === entry.id || p.title === entry.baseName || p.title === entry.name,
        );
        if (!live) return entry;
        const unitPrice = live.sale_price_in_cents ?? live.price_in_cents ?? 0;
        const baseName = live.title || live.name;
        const occasion = entry.occasion || '';
        const customName = entry.custom_name || entry.customName || '';
        const displayName = buildItemDisplayName(
          baseName,
          entry.option,
          entry.weight,
          occasion,
          customName,
        );
        return {
          ...entry,
          cartKey:
            entry.cartKey ||
            buildCartKey(live.id, entry.option, entry.weight, occasion, customName),
          id: live.id,
          baseName,
          name: displayName,
          title: displayName,
          occasion,
          custom_name: customName,
          image: live.image || entry.image || '',
          type: live.type || entry.type,
          price_in_cents: unitPrice,
          price_formatted: formatMoney(unitPrice, live.currency || STORE_CONFIG.currency),
        };
      }),
    [rawItems, products],
  );

  const addItem = (product, qty = 1, option = '', weight = '', meta = {}) => {
    const unitPrice = product.sale_price_in_cents ?? product.price_in_cents ?? 0;
    const baseName = product.title || product.name;
    const cleanOption = String(option || '').trim();
    const cleanWeight = String(weight || '').trim();
    const cleanOccasion = String(meta?.occasion || '').trim();
    const cleanCustomName = String(meta?.customName || meta?.custom_name || '').trim();
    const displayName = buildItemDisplayName(
      baseName,
      cleanOption,
      cleanWeight,
      cleanOccasion,
      cleanCustomName,
    );
    const key = buildCartKey(
      product.id || baseName,
      cleanOption,
      cleanWeight,
      cleanOccasion,
      cleanCustomName,
    );
    const addQty = Math.max(1, Number(qty || 1));

    setRawItems((old) => {
      const exists = old.some((i) => (i.cartKey || i.id || i.name) === key);
      if (exists) {
        return old.map((i) =>
          (i.cartKey || i.id || i.name) === key ? { ...i, quantity: i.quantity + addQty } : i,
        );
      }
      return [
        ...old,
        {
          cartKey: key,
          id: product.id || baseName,
          baseName,
          name: displayName,
          title: displayName,
          option: cleanOption,
          weight: cleanWeight,
          occasion: cleanOccasion,
          custom_name: cleanCustomName,
          type: product.type || product.category_slug || 'cakes',
          image: product.image || '',
          price_in_cents: unitPrice,
          price_formatted: formatMoney(unitPrice, STORE_CONFIG.currency),
          quantity: addQty,
        },
      ];
    });
  };

  const updateQty = (keyOrName, delta) => {
    setRawItems((old) =>
      old
        .map((i) =>
          (i.cartKey && i.cartKey === keyOrName) || i.name === keyOrName || i.id === keyOrName
            ? { ...i, quantity: Math.max(0, i.quantity + delta) }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const clearCart = () => setRawItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalInCents = items.reduce(
    (sum, i) => sum + Number(i.price_in_cents || 0) * i.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotalInCents,
        subtotalFormatted: formatMoney(subtotalInCents, STORE_CONFIG.currency),
        addItem,
        updateQty,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
