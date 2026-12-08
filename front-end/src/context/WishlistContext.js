"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  useGetWishlistQuery,
  useAddWishlistMutation,
  useRemoveWishlistMutation,
  useClearWishlistServerMutation,
  useSyncWishlistMutation,
} from "../../lib/api/apiSlice";

const WishlistContext = createContext({
  items: [],
  has: () => false,
  toggle: () => {},
  remove: () => {},
  clear: () => {},
  reset: () => {},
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

// Signed-in users: the list lives in the database (follows them across devices).
// Guests: it lives in this browser, and is merged into their account at login.
export function WishlistProvider({ children }) {
  const { isAuth } = useAuth() || {};
  const authed = !!isAuth?.status;

  const [guestItems, setGuestItems] = useState([]);

  const { data } = useGetWishlistQuery(undefined, { skip: !authed });
  const [addServer] = useAddWishlistMutation();
  const [removeServer] = useRemoveWishlistMutation();
  const [clearServer] = useClearWishlistServerMutation();
  const [syncServer] = useSyncWishlistMutation();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setGuestItems(JSON.parse(raw));
    } catch {
      /* corrupted storage: start empty */
    }
  }, []);

  const persistGuest = useCallback((next) => {
    setGuestItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage full / blocked */
    }
  }, []);

  // Just logged in: move whatever the guest saved into the account, then drop the local copy
  useEffect(() => {
    if (!authed || guestItems.length === 0) return;
    syncServer(guestItems.map((i) => i._id));
    persistGuest([]);
  }, [authed, guestItems, syncServer, persistGuest]);

  const items = authed ? data?.items || [] : guestItems;

  const value = useMemo(() => {
    const has = (id) => items.some((i) => i._id === id);
    return {
      items,
      has,
      toggle: (product) => {
        if (authed) {
          if (has(product._id)) removeServer(product._id);
          else addServer(snapshot(product));
        } else {
          persistGuest(
            has(product._id) ? guestItems.filter((i) => i._id !== product._id) : [snapshot(product), ...guestItems],
          );
        }
      },
      remove: (id) => (authed ? removeServer(id) : persistGuest(guestItems.filter((i) => i._id !== id))),
      clear: () => (authed ? clearServer() : persistGuest([])),
      // local-only wipe, used on logout (the account's saved list stays in the DB)
      reset: () => persistGuest([]),
    };
  }, [items, authed, guestItems, addServer, removeServer, clearServer, persistGuest]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
