"use client";
import Image from "next/image";
import Link from "next/link";
import { openCartDrawer } from "@/app/_zustand/cartDrawerStore";
import { useProductStore } from "@/app/_zustand/store";
import type { ProductCardData } from "@/lib/product-card";

export type { ProductCardData };

function badgeFor(item: ProductCardData): { label: string; dark: boolean } | null {
  if (item.inStock <= 0) return { label: "Sold out", dark: true };
  if (item.inStock <= 3) return { label: `Only ${item.inStock} left`, dark: true };
  if (item.badge) return { label: item.badge, dark: false };
  if (item.rating >= 5) return { label: "Best seller", dark: false };
  return { label: "New arrival", dark: false };
}

const money = (value: number) => `$${value.toLocaleString("en-US")}`;

function BagPlusIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
    <path d="M6 8h12l-1 12H7L6 8z" strokeLinejoin="round" />
    <path d="M9 8V6.5a3 3 0 016 0V8" />
    <path d="M12 11.5v5M9.5 14h5" strokeLinecap="round" />
  </svg>;
}

/**
 * Product card: square image with a pill badge, then a beige info box with name, price,
 * category, a round swatch and a quick-add button.
 */
export default function ProductCard({ item, className = "", sizes = "(min-width:1024px) 25vw, (min-width:640px) 50vw, 90vw" }: { item: ProductCardData; className?: string; sizes?: string }) {
  const { addToCart, calculateTotals } = useProductStore();
  const badge = badgeFor(item);
  const href = `/product/${item.slug}`;

  const quickAdd = () => {
    addToCart({ id: item.id, productId: item.id, slug: item.slug, title: item.title, price: item.price, compareAtPrice: item.compareAtPrice, image: item.image, amount: 1 });
    calculateTotals();
    openCartDrawer();
  };

  return <article className={`group flex flex-col ${className}`}>
    <Link href={href} className="relative block aspect-square overflow-hidden bg-ivory">
      {badge && <span className={`absolute right-2 top-2 z-10 rounded-full px-2.5 py-1 text-[11px] sm:px-3 sm:py-1.5 font-medium uppercase tracking-[.1em] shadow-sm ${badge.dark ? "bg-navy text-white" : "bg-ivory text-charcoal"}`}>{badge.label}</span>}
      <Image src={item.image} alt={item.title} fill sizes={sizes} className="object-cover transition duration-500 group-hover:scale-[1.03]" />
    </Link>

    <div className="mt-2 flex flex-1 flex-col bg-ivory px-3 pb-3 pt-2.5 sm:mt-5 sm:px-4 sm:pb-4 sm:pt-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <Link href={href} className="font-editorial text-[17px] leading-tight sm:text-[20px] text-charcoal hover:underline">{item.title}</Link>
        <p className="flex shrink-0 items-baseline gap-2 text-[13px] text-charcoal sm:gap-2.5 sm:text-[15px]">
          {item.compareAtPrice && item.compareAtPrice > item.price && <s className="text-warmgrey">{money(item.compareAtPrice)}</s>}
          <span className={item.compareAtPrice && item.compareAtPrice > item.price ? "text-cognac" : undefined}>{money(item.price)}</span>
        </p>
      </div>
      {item.subtitle && <p className="mt-1.5 text-[11px] uppercase tracking-[.14em] text-warmgrey">{item.subtitle}</p>}
      <div className="mt-3 flex items-center justify-between sm:mt-4">
        <Link href={href} aria-label={`View ${item.title}`} className="relative block h-9 w-9 overflow-hidden rounded-full sm:h-11 sm:w-11 border border-charcoal ring-2 ring-inset ring-white">
          <Image src={item.image} alt="" fill sizes="44px" className="scale-[2.2] object-cover" />
        </Link>
        {item.hasSizes
          ? <Link href={href} aria-label={`Choose a size for ${item.title}`} className="-mr-1.5 flex h-10 w-10 items-center justify-center text-warmgrey transition hover:text-espresso"><BagPlusIcon /></Link>
          : <button type="button" aria-label={`Quick add ${item.title}`} disabled={item.inStock <= 0} onClick={quickAdd} className="-mr-1.5 flex h-10 w-10 items-center justify-center text-warmgrey transition hover:text-espresso disabled:cursor-not-allowed disabled:opacity-30"><BagPlusIcon /></button>}
      </div>
    </div>
  </article>;
}
