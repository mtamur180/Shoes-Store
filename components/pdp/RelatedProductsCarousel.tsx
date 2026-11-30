"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";

export type RelatedItem = ProductCardData;

function Chevron({ direction }: { direction: "left" | "right" }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

export default function RelatedProductsCarousel({ items }: { items: RelatedItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows]);

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>("[data-card]");
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0");
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: "smooth" });
  };

  return <section className="border-t border-sand bg-white px-5 py-16 sm:px-8 lg:px-10">
    <div className="flex items-center justify-between">
      <h2 className="font-editorial text-3xl font-light text-charcoal sm:text-[40px]">You may also like</h2>
      {(canPrev || canNext) && <div className="flex items-center gap-4 text-charcoal">
        <button type="button" aria-label="Previous products" onClick={() => scrollByCard(-1)} disabled={!canPrev} className="p-1 transition disabled:opacity-25"><Chevron direction="left" /></button>
        <button type="button" aria-label="Next products" onClick={() => scrollByCard(1)} disabled={!canNext} className="p-1 transition disabled:opacity-25"><Chevron direction="right" /></button>
      </div>}
    </div>

    <div ref={trackRef} onScroll={updateArrows} className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((item) => <div key={item.id} data-card className="flex w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-3.75rem)/4)]">
        <ProductCard item={item} className="w-full" sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 78vw" />
      </div>)}
    </div>
  </section>;
}
