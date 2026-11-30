"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useProductStore, type ProductInCart } from "@/app/_zustand/store";
import { useCartDrawer } from "@/app/_zustand/cartDrawerStore";
import { productImageUrl } from "@/lib/product-card";

const RETURN_DAYS = 30;
/** Standard shipping estimate shown in the cart, in calendar days from today. */
const SHIPPING_ESTIMATE_DAYS: [number, number] = [5, 12];

const money = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const shortDate = (date: Date) => date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const addDays = (days: number) => { const date = new Date(); date.setDate(date.getDate() + days); return date; };

function BagIcon({ className = "" }: { className?: string }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true" className={className}>
    <path d="M5 9h14l-1.2 11H6.2L5 9z" strokeLinejoin="round" /><path d="M9 9V7a3 3 0 016 0v2" />
  </svg>;
}

function CartLine({ line }: { line: ProductInCart }) {
  const { removeFromCart, updateCartAmount, calculateTotals } = useProductStore();
  const { closeCart } = useCartDrawer();
  const href = `/product/${line.slug || line.productId || line.id}`;
  // Older cart lines carry "Title — Colour / Size" in the title; show just the name
  const name = line.size || line.color ? line.title.split(" — ")[0] : line.title;
  const onSale = !!line.compareAtPrice && line.compareAtPrice > line.price;
  const setAmount = (amount: number) => { if (amount < 1) return; updateCartAmount(line.id, amount); calculateTotals(); };

  return <li className="grid grid-cols-[120px_1fr] gap-5 py-7 sm:grid-cols-[150px_1fr]">
    <Link href={href} onClick={closeCart} className="relative block aspect-square overflow-hidden bg-ivory">
      <Image src={productImageUrl(line.image)} alt={name} fill sizes="150px" className="object-cover" />
    </Link>
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <Link href={href} onClick={closeCart} className="font-editorial text-[20px] leading-tight text-charcoal hover:underline">{name}</Link>
        <button type="button" aria-label={`Remove ${name}`} onClick={() => { removeFromCart(line.id); calculateTotals(); }} className="-mr-1 -mt-0.5 p-1 text-warmgrey hover:text-espresso">
          <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" /></svg>
        </button>
      </div>
      {line.size && <p className="mt-1.5 text-[11px] uppercase tracking-[.14em] text-warmgrey">Size: {line.size}</p>}
      {line.color && <p className="mt-1 text-[11px] uppercase tracking-[.14em] text-warmgrey">Colour: {line.color}</p>}
      <p className="mt-3 flex items-baseline gap-2.5 text-[15px]">
        <span className={onSale ? "text-cognac" : "text-charcoal"}>{money(line.price)}</span>
        {onSale && <s className="text-warmgrey">{money(line.compareAtPrice!)}</s>}
      </p>
      <div className="mt-4 inline-flex h-10 items-center rounded-md border border-charcoal/70">
        <button type="button" aria-label={`Decrease quantity of ${name}`} disabled={line.amount <= 1} onClick={() => setAmount(line.amount - 1)} className="flex h-full w-10 items-center justify-center text-lg text-charcoal disabled:opacity-30">−</button>
        <span aria-live="polite" className="w-7 text-center text-[14px] text-charcoal">{line.amount}</span>
        <button type="button" aria-label={`Increase quantity of ${name}`} onClick={() => setAmount(line.amount + 1)} className="flex h-full w-10 items-center justify-center text-lg text-charcoal">+</button>
      </div>
    </div>
  </li>;
}

/** Slide-out cart from the right: lines, recommendations, shipping estimate and checkout. */
export default function CartDrawer() {
  const { open, closeCart } = useCartDrawer();
  const { products, total, allQuantity } = useProductStore();
  const pathname = usePathname();
  const closeButton = useRef<HTMLButtonElement>(null);
  const [showReturns, setShowReturns] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  useEffect(() => { closeCart(); }, [pathname, closeCart]);
  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeCart(); };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = previousOverflow; };
  }, [open, closeCart]);

  if (!mounted) return null;
  const count = allQuantity;

  return <div className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
    <div onClick={closeCart} className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
    <aside role="dialog" aria-modal="true" aria-label="Your cart" className={`absolute inset-y-0 right-0 flex w-full max-w-[620px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>
      <div className="flex items-center justify-between border-b border-sand px-6 py-6 sm:px-12">
        <p className="flex items-center gap-4 text-espresso"><BagIcon /><span className="font-editorial text-[20px]">{count} {count === 1 ? "item" : "items"}</span></p>
        <button ref={closeButton} type="button" aria-label="Close cart" onClick={closeCart} className="p-1 text-charcoal hover:text-espresso">
          <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M2 2l16 16M18 2L2 18" /></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 sm:px-12">
        <div className="mt-7 bg-ivory px-6 py-5 text-[15px] text-charcoal">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 010 11H11" /></svg>
            <span>Enjoy {RETURN_DAYS}-day returns &amp; exchanges.</span>
            <button type="button" aria-expanded={showReturns} onClick={() => setShowReturns(!showReturns)} className="border-b border-charcoal text-[12px] font-medium uppercase tracking-[.12em] hover:text-espresso">Details</button>
          </p>
          {showReturns && <p className="mt-3 text-[14px] text-warmgrey">Return or exchange unworn items in their original condition within {RETURN_DAYS} days of delivery.</p>}
        </div>

        {products.length === 0 ? <div className="py-16 text-center">
          <p className="font-editorial text-[28px] text-charcoal">Your cart is empty</p>
          <Link href="/shop" onClick={closeCart} className="mt-6 inline-block bg-espresso px-9 py-4 text-[12px] font-medium uppercase tracking-[.12em] text-white hover:bg-ink">Start shopping</Link>
        </div> : <ul role="list" className="divide-y divide-sand border-b border-sand">
          {products.map((line) => <CartLine key={line.id} line={line} />)}
        </ul>}

      </div>

      {products.length > 0 && <div className="border-t border-sand px-6 pb-5 pt-5 sm:px-12">
        <p className="text-[15px] text-charcoal">
          Standard shipping, estimated <strong className="font-medium">{shortDate(addDays(SHIPPING_ESTIMATE_DAYS[0]))} – {shortDate(addDays(SHIPPING_ESTIMATE_DAYS[1]))}</strong>
        </p>
        <Link href="/checkout" onClick={closeCart} className="mt-4 flex items-center justify-center gap-3 bg-espresso py-5 text-[13px] font-medium uppercase tracking-[.14em] text-white transition hover:bg-ink">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><rect x="3" y="7" width="10" height="7.5" rx="1" /><path d="M5.5 7V5a2.5 2.5 0 015 0v2" /></svg>
          Checkout <span aria-hidden="true">·</span> {money(total)} USD
        </Link>
        <button type="button" onClick={closeCart} className="mt-3 w-full py-2 text-[11px] uppercase tracking-[.14em] text-warmgrey hover:text-espresso">Continue shopping</button>
      </div>}
    </aside>
  </div>;
}
