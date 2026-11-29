"use client";
import Image from "next/image";
import { FaCartPlus } from "react-icons/fa6";
import { useProductStore } from "@/app/_zustand/store";
import type { PdpProduct } from "./types";

const items = ["Juniper", "Rio", "Marlow", "Sage"];

export default function RelatedProducts({ product }: { product: PdpProduct }) {
  const { addToCart, calculateTotals } = useProductStore();
  return <section className="bg-white px-5 py-20 sm:px-8">
    <h2 className="font-editorial text-4xl">You may also like</h2>
    <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      {items.map((title, index) => {
        const price = 220 + index * 15;
        return <article key={title}>
          <div className="relative aspect-[4/5] bg-[#f7f6f3]">
            <span className="absolute right-3 top-3 z-10 rounded-full bg-white px-3 py-1 text-[9px] uppercase tracking-[.12em]">{index === 1 ? "Pre-order" : "Best seller"}</span>
            <Image src={index % 2 ? "/editorial/western-hero.png" : "/editorial/holiday-products.png"} alt={title} fill className="object-cover" />
          </div>
          <div className="pt-4">
            <div className="flex justify-between gap-3"><h3 className="font-editorial text-2xl">{title}</h3><span>${price}</span></div>
            <p className="mt-2 text-[10px] uppercase tracking-[.12em] text-stone-600">{product.material}</p>
            <div className="mt-4 flex items-center justify-between"><div className="flex gap-2"><span className="h-4 w-4 rounded-full bg-[#301711]" /><span className="h-4 w-4 rounded-full bg-[#dfd2be]" /></div><button aria-label={`Quick add ${title}`} onClick={() => { addToCart({ id: `related-${index}`, title, price, image: "/editorial/holiday-products.png", amount: 1 }); calculateTotals(); }}><FaCartPlus /></button></div>
          </div>
        </article>;
      })}
    </div>
  </section>;
}
