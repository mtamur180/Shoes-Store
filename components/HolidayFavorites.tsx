"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FaCartPlus } from "react-icons/fa6";
import { useProductStore } from "@/app/_zustand/store";
import { openCartDrawer } from "@/app/_zustand/cartDrawerStore";

type Variation = { name: string; color: string; image: string; position: string };
type Product = { name: string; detail: string; price: string; badge: string; variations: Variation[] };

const image = "/editorial/holiday-products.png";
const products: Product[] = [
  { name: "Juniper", detail: "Embossed olive leather", price: "$260", badge: "New arrival", variations: [{ name: "Olive", color: "#28301b", image, position: "18%" }, { name: "Espresso", color: "#321710", image, position: "18%" }, { name: "Black", color: "#141414", image, position: "18%" }, { name: "Oxblood", color: "#aa1010", image, position: "18%" }, { name: "Sand", color: "#dec6a3", image, position: "18%" }] },
  { name: "Scarlet", detail: "Full-grain leather", price: "$199", badge: "Pre-order", variations: [{ name: "Scarlet", color: "#aa1010", image, position: "50%" }, { name: "Black cherry", color: "#321710", image, position: "50%" }] },
  { name: "Luna", detail: "Soft bone leather", price: "$220", badge: "New arrival", variations: [{ name: "Bone", color: "#dec6a3", image, position: "83%" }, { name: "Black", color: "#141414", image, position: "83%" }, { name: "Oxblood", color: "#aa1010", image, position: "83%" }, { name: "Walnut", color: "#80522e", image, position: "83%" }] },
  { name: "Sage", detail: "Sculpted olive leather", price: "$240", badge: "New arrival", variations: [{ name: "Olive", color: "#28301b", image, position: "18%" }, { name: "Chocolate", color: "#4a291e", image, position: "18%" }, { name: "Sand", color: "#dec6a3", image, position: "18%" }] },
  { name: "Rio", detail: "Polished red leather", price: "$275", badge: "Limited run", variations: [{ name: "Oxblood", color: "#aa1010", image, position: "50%" }, { name: "Black cherry", color: "#321710", image, position: "50%" }, { name: "Bone", color: "#dec6a3", image, position: "50%" }] },
  { name: "Marlow", detail: "Hand-finished bone leather", price: "$235", badge: "New arrival", variations: [{ name: "Bone", color: "#dec6a3", image, position: "83%" }, { name: "Walnut", color: "#80522e", image, position: "83%" }, { name: "Black", color: "#141414", image, position: "83%" }] },
];

function ProductCard({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const { addToCart, calculateTotals } = useProductStore();
  const variation = product.variations[active];
  const addCurrentVariation = () => {
    addToCart({ id: `${product.name}-${variation.name}`, title: product.name, color: variation.name, price: Number(product.price.replace("$", "")), image: variation.image, amount: 1 });
    calculateTotals();
    openCartDrawer();
  };
  return <article className="group min-w-0"><Link href="/shop" className="relative block aspect-[4/5] overflow-hidden bg-ivory"><span className="absolute left-4 top-4 z-10 rounded-full bg-ivory px-3 py-1 text-[11px] font-medium uppercase tracking-[.14em] text-espresso">{product.badge}</span><Image src={variation.image} alt={`${product.name} in ${variation.name}`} fill sizes="(max-width: 640px) 50vw, 22vw" className="object-cover brightness-[1.025]" style={{ objectPosition: `${variation.position} center` }} /></Link><div className="bg-ivory p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-editorial text-2xl">{product.name}</h3><p className="text-sm font-medium">{product.price}</p></div><p className="mt-2 text-[11px] uppercase tracking-[.11em] text-warmgrey">{product.detail}</p><div className="mt-4 min-h-7"><p className="flex h-7 items-center text-[11px] font-medium uppercase tracking-[.12em] text-warmgrey group-hover:hidden group-focus-within:hidden">{product.variations.length} colors</p><div className="hidden h-7 items-center justify-between gap-2 group-hover:flex group-focus-within:flex"><div className="flex gap-2">{product.variations.map((item, index) => <button key={item.name} type="button" aria-label={`Show ${item.name} ${product.name}`} onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} onClick={() => setActive(index)} className={`h-5 w-5 rounded-full border transition-colors ${active === index ? "border-ink ring-1 ring-ink ring-offset-2" : "border-sand"}`} style={{ backgroundColor: item.color }} />)}</div><button type="button" aria-label={`Add ${product.name} to cart`} onClick={addCurrentVariation} className="flex h-7 w-7 items-center justify-center text-ink transition hover:text-cognac"><FaCartPlus className="text-base" /></button></div></div></div></article>;
}

export default function HolidayFavorites() {
  const [page, setPage] = useState(0);
  const visibleCards = 3;
  const lastPage = products.length - visibleCards;
  const cardWidth = 100 / visibleCards;
  return <section className="bg-white px-5 py-10 sm:px-8"><div className="mx-auto grid max-w-[1800px] gap-7 lg:grid-cols-[.33fr_.67fr]"><div className="relative min-h-[520px] overflow-hidden lg:min-h-[700px]"><Image src="/editorial/holiday-lifestyle.png" alt="Holiday boots in a warm cabin" fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" /></div><div className="min-w-0"><div className="pb-9"><p className="text-[11px] uppercase tracking-[.2em] text-cognac">Women&apos;s</p><h2 className="font-editorial mt-3 text-4xl sm:text-5xl">Holiday Favorites</h2><p className="mt-3 text-warmgrey">Gift-worthy western styles for the season.</p><div className="mt-6 flex items-end justify-between"><Link href="/shop" className="inline-block border-b border-ink pb-1 text-xs font-medium uppercase tracking-[.14em]">Shop all</Link><div className="hidden gap-5 text-2xl font-light leading-none lg:flex"><button type="button" aria-label="Previous products" onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0} className={page === 0 ? "cursor-not-allowed text-warmgrey/40" : "text-ink"}>‹</button><button type="button" aria-label="Next products" onClick={() => setPage((current) => Math.min(lastPage, current + 1))} disabled={page === lastPage} className={page === lastPage ? "cursor-not-allowed text-warmgrey/40" : "text-ink"}>›</button></div></div></div><div className="-mx-5 snap-x snap-mandatory scroll-px-5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:overflow-hidden lg:px-0 [&::-webkit-scrollbar]:hidden"><div className="flex transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]" style={{ transform: `translateX(-${page * cardWidth}%)` }}>{products.map((product) => <div key={product.name} className="w-[82%] shrink-0 snap-start pr-3 sm:w-1/2 lg:w-1/3 lg:px-2"><ProductCard product={product} /></div>)}</div></div></div></div></section>;
}
