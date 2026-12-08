"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import QuickViewModal from "@/components/itemModal/QuickViewModal";

// One shared quick-view modal for the whole site. Any component can open it:
//   const { openQuickView } = useQuickView();  openQuickView(product);
// ProductCard falls back to this when no onOpenPopup prop is passed, so a card
// works anywhere without wiring its own modal.
const QuickViewContext = createContext({ openQuickView: null });

export const QuickViewProvider = ({ children }) => {
  const [product, setProduct] = useState(null);
  const openQuickView = useCallback((p) => setProduct(p), []);
  const close = useCallback(() => setProduct(null), []);
  const value = useMemo(() => ({ openQuickView }), [openQuickView]);

  return (
    <QuickViewContext.Provider value={value}>
      {children}
      <QuickViewModal product={product} onClose={close} />
    </QuickViewContext.Provider>
  );
};

export const useQuickView = () => useContext(QuickViewContext);
