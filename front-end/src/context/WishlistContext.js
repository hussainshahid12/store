"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const WishlistContext = createContext({
  items: [],
  has: () => false,
  toggle: () => {},
  remove: () => {},
  clear: () => {},
});

const KEY = "wishlist:v1";

// Keep only what the cards need, so stale data stays small
const snapshot = (p) => ({
  _id: p._id,
  title: p.title,
  thumbnail: p.thumbnail,
  price: p.price,
  discountPercentage: p.discountPercentage,
  rating: p.rating,
  brand: p.brand,
  category: p.category,
  stock: p.stock,
});

export function WishlistProvider({ children }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* corrupted storage: start empty */
    }
  }, []);

  const persist = useCallback((next) => {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage full / blocked */
    }
  }, []);

  const value = useMemo(
    () => ({
      items,
      has: (id) => items.some((i) => i._id === id),
      toggle: (product) =>
        persist(
          items.some((i) => i._id === product._id)
            ? items.filter((i) => i._id !== product._id)
            : [snapshot(product), ...items],
        ),
      remove: (id) => persist(items.filter((i) => i._id !== id)),
      clear: () => persist([]),
    }),
    [items, persist],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
