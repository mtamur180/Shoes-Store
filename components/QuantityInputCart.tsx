"use client";
import { ProductInCart, useProductStore } from "@/app/_zustand/store";

/** Quantity stepper for a cart line (minimum 1). */
const QuantityInputCart = ({ product }: { product: ProductInCart }) => {
  const { updateCartAmount, calculateTotals } = useProductStore();

  const change = (delta: 1 | -1) => {
    const next = product.amount + delta;
    if (next < 1) return;
    updateCartAmount(product.id, next);
    calculateTotals();
  };

  return <div className="inline-flex h-11 items-center border border-sand">
    <button type="button" aria-label={`Decrease quantity of ${product.title}`} disabled={product.amount <= 1} onClick={() => change(-1)} className="flex h-full w-10 items-center justify-center text-lg text-warmgrey hover:text-espresso disabled:opacity-30">−</button>
    <span aria-live="polite" aria-label="Quantity" className="w-8 text-center text-[15px]">{product.amount}</span>
    <button type="button" aria-label={`Increase quantity of ${product.title}`} onClick={() => change(1)} className="flex h-full w-10 items-center justify-center text-lg text-warmgrey hover:text-espresso">+</button>
  </div>;
};

export default QuantityInputCart;
