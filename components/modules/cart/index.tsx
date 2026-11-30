"use client";
import { STORE, shippingFor } from "@/lib/store-config";

import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import { useEffect, useState } from "react";
import { useProductStore } from "@/app/_zustand/store";
import QuantityInputCart from "@/components/QuantityInputCart";
import { productImageUrl } from "@/lib/product-card";
import { sanitize } from "@/lib/sanitize";

export const FREE_SHIPPING_THRESHOLD = STORE.freeShippingThreshold;
export const money = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export const CartModule = () => {
  const { products, removeFromCart, calculateTotals, total } = useProductStore();
  // The cart lives in localStorage, so wait for the browser before rendering it (avoids a flash of "empty").
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const handleRemoveItem = (id: string, title: string) => {
    removeFromCart(id);
    calculateTotals();
    toast.success(`${title} removed from your cart`);
  };

  if (!mounted) return <div className="py-32 text-center text-warmgrey">Loading your cart…</div>;

  if (products.length === 0) {
    return <section className="flex flex-col items-center px-5 py-28 text-center sm:py-36">
      <h1 className="font-editorial text-[44px] font-light leading-tight sm:text-[52px]">Cart</h1>
      <p className="mt-5 text-[17px] text-warmgrey">Your cart is empty</p>
      <Link href="/shop" className="mt-8 bg-espresso px-9 py-4 text-[12px] font-medium uppercase tracking-[.12em] text-white transition hover:bg-ink">Start shopping</Link>
    </section>;
  }

  const itemCount = products.reduce((sum, product) => sum + product.amount, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - total);

  return <section className="mx-auto max-w-[1280px] px-5 pb-24 pt-12 sm:px-8 lg:pt-16">
    <div className="flex items-end justify-between border-b border-sand pb-6">
      <h1 className="font-editorial text-[40px] font-light leading-tight sm:text-[48px]">Cart</h1>
      <Link href="/shop" className="border-b border-charcoal pb-1 text-[11px] uppercase tracking-[.14em] hover:opacity-70">Continue shopping</Link>
    </div>

    <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
      <div>
        <div className="hidden grid-cols-[1fr_140px_110px] border-b border-sand pb-3 text-[11px] uppercase tracking-[.14em] text-warmgrey sm:grid">
          <span>Product</span><span className="text-center">Quantity</span><span className="text-right">Total</span>
        </div>
        <ul role="list" className="divide-y divide-sand">
          {products.map((product) => {
            const title = sanitize(product.title);
            const href = `/product/${product.id}`;
            return <li key={product.id} className="grid grid-cols-[96px_1fr] gap-5 py-7 sm:grid-cols-[120px_1fr_140px_110px] sm:items-center">
              <Link href={href} className="relative block aspect-square overflow-hidden bg-ivory">
                <Image src={productImageUrl(product.image)} alt={title} fill sizes="120px" className="object-cover" />
              </Link>
              <div className="flex flex-col justify-center">
                <Link href={href} className="font-editorial text-[20px] leading-tight hover:underline">{title}</Link>
                <p className="mt-1.5 text-[15px] text-warmgrey">{money(product.price)}</p>
                <div className="mt-4 flex items-center gap-5 sm:hidden">
                  <QuantityInputCart product={product} />
                  <span className="ml-auto text-[15px]">{money(product.price * product.amount)}</span>
                </div>
                <button type="button" onClick={() => handleRemoveItem(product.id, title)} className="mt-3 w-fit border-b border-warmgrey/50 text-[11px] uppercase tracking-[.14em] text-warmgrey hover:border-black hover:text-espresso">Remove</button>
              </div>
              <div className="hidden justify-center sm:flex"><QuantityInputCart product={product} /></div>
              <p className="hidden text-right text-[15px] sm:block">{money(product.price * product.amount)}</p>
            </li>;
          })}
        </ul>
      </div>

      <aside aria-labelledby="summary-heading" className="h-fit bg-ivory p-7 lg:sticky lg:top-28">
        <h2 id="summary-heading" className="font-editorial text-[26px] font-light">Order summary</h2>
        <p className="mt-4 text-[14px] text-warmgrey">
          {remainingForFreeShipping > 0 ? <>You&apos;re <strong className="font-medium text-charcoal">{money(remainingForFreeShipping)}</strong> away from free shipping.</> : "Your order ships free."}
        </p>
        <div className="mt-3 h-[3px] w-full bg-sand"><div className="h-full bg-espresso transition-all" style={{ width: `${Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100)}%` }} /></div>

        <dl className="mt-7 space-y-3 text-[15px]">
          <div className="flex justify-between"><dt className="text-warmgrey">Subtotal ({itemCount} {itemCount === 1 ? "item" : "items"})</dt><dd>{money(total)}</dd></div>
          <div className="flex justify-between"><dt className="text-warmgrey">Shipping</dt><dd>{shippingFor(total) ? money(shippingFor(total)) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-sand pt-4 text-[17px]"><dt>Total</dt><dd className="font-medium">{money(total + shippingFor(total))}</dd></div>
        </dl>
        <p className="mt-2 text-[13px] text-warmgrey">Pay in cash on delivery.</p>

        <Link href="/checkout" className="mt-7 block bg-espresso py-4 text-center text-[12px] font-medium uppercase tracking-[.12em] text-white transition hover:bg-ink">Checkout</Link>
        <ul className="mt-6 space-y-2 text-[13px] text-warmgrey">
          <li>✓ Free shipping on orders over {money(FREE_SHIPPING_THRESHOLD)}</li>
          <li>✓ 30-day returns</li>
        </ul>
      </aside>
    </div>
  </section>;
};
