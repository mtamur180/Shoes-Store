"use client";
import { useEffect, useState } from "react";
import { useProductStore } from "@/app/_zustand/store";
import { useCartDrawer } from "@/app/_zustand/cartDrawerStore";

/** Header cart icon: opens the slide-out cart and shows the item count. */
const CartElement = () => {
  const { allQuantity } = useProductStore();
  const { openCart } = useCartDrawer();
  // The cart is restored from browser storage, so render the count only in the browser
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = mounted ? allQuantity : 0;

  return <button type="button" onClick={openCart} aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`} className="relative flex h-11 w-11 items-center justify-center text-espresso hover:text-ink">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M5 9h14l-1.2 11H6.2L5 9z" strokeLinejoin="round" /><path d="M9 9V7a3 3 0 016 0v2" />
    </svg>
    {count > 0 && <span className="absolute right-0.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-cognac px-1 text-[9px] font-medium text-white">{count}</span>}
  </button>;
};

export default CartElement;
