"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

export type CollectionCard = { id: string; eyebrow: string; title: string; href: string; image: string };

function Chevron({ direction }: { direction: "left" | "right" }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

/** "The World of LUMZAE" — a horizontal carousel of 4:5 collection cards with arrow navigation. */
export default function CollectionsCarousel({ title, subtitle, cards }: { title: string; subtitle?: string; cards: CollectionCard[] }) {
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
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(updateArrows);
    observer.observe(track);
    updateArrows();
    return () => observer.disconnect();
  }, [updateArrows]);

  const scrollByCard = (direction: 1 | -1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>("[data-collection-card]");
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap || "0");
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: "smooth" });
  };

  if (!cards.length) return null;

  return <section className="bg-white py-12 lg:py-14">
    <div className="px-4 sm:px-5">
      <h2 className="font-editorial text-[30px] font-light leading-tight text-charcoal sm:text-[38px]">{title}</h2>
      <div className="mt-3 flex items-center justify-between gap-6">
        {subtitle ? <p className="text-[15px] text-warmgrey sm:text-base">{subtitle}</p> : <span />}
        {(canPrev || canNext) && <div className="flex shrink-0 items-center gap-8 pr-4 text-charcoal max-sm:hidden">
          <button type="button" aria-label="Previous collections" onClick={() => scrollByCard(-1)} disabled={!canPrev} className="p-1 transition disabled:opacity-25"><Chevron direction="left" /></button>
          <button type="button" aria-label="Next collections" onClick={() => scrollByCard(1)} disabled={!canNext} className="p-1 transition disabled:opacity-25"><Chevron direction="right" /></button>
        </div>}
      </div>
    </div>

    <div ref={trackRef} onScroll={updateArrows} className="mt-6 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto scroll-smooth px-4 [scrollbar-width:none] sm:scroll-px-5 sm:px-5 [&::-webkit-scrollbar]:hidden">
      {cards.map((card) => <Link key={card.id} href={card.href} data-collection-card className="group relative aspect-[4/5] w-[82%] shrink-0 snap-start overflow-hidden bg-ink sm:w-[46%] lg:w-[calc((100%-1.25rem)/3.08)]">
        <Image src={card.image} alt={card.title} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 46vw, 82vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/55 via-black/20 to-transparent" aria-hidden="true" />
        <div className="absolute left-5 right-5 top-7 text-white">
          <p className="text-[11px] font-medium uppercase tracking-[.14em] text-white/90 sm:text-[15px]">{card.eyebrow}</p>
          <h3 className="font-editorial mt-2 text-[30px] font-light leading-tight sm:text-[36px]">{card.title}</h3>
          <span className="mt-4 inline-block border-b border-white pb-1.5 text-[11px] font-medium uppercase tracking-[.14em] sm:text-[15px]">Shop now</span>
        </div>
      </Link>)}
    </div>
  </section>;
}
