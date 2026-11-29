"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

const collections = [
  { eyebrow: "STRIDE EDIT", title: "The Everyday Collection", links: ["Shop now"], image: "/editorial/holiday-lifestyle.png", position: "50% center" },
  { eyebrow: "STRIDE GOODS", title: "Leather & Accessories", links: ["Shop now"], image: "/editorial/western-hero.png", position: "75% center" },
  { eyebrow: "STRIDE CORE", title: "Men's Boots", links: ["Shop all", "By material"], image: "/editorial/ranch-boots.png", position: "50% center" },
  { eyebrow: "STRIDE EDIT", title: "Women's Boots", links: ["Shop all", "New arrivals"], image: "/editorial/holiday-products.png", position: "82% center" },
];

export default function WorldOfStride() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(true);
  const updateNavigation = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanGoBack(track.scrollLeft > 4);
    setCanGoForward(track.scrollLeft < track.scrollWidth - track.clientWidth - 4);
    track.parentElement?.classList.toggle("is-scrolled", track.scrollLeft > 4);
  };
  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    const firstCard = track?.querySelector<HTMLElement>("[data-collection-card]");
    if (!track || !firstCard) return;
    track.parentElement?.classList.add("is-moving");
    track.scrollBy({ left: direction * (firstCard.offsetWidth + 16), behavior: "smooth" });
    window.setTimeout(() => { track.parentElement?.classList.remove("is-moving"); updateNavigation(); }, 550);
  };
  return <section className="bg-[#f7f5f0] py-16"><div className="px-5 sm:px-8"><div className="flex items-end justify-between gap-6"><div><h2 className="font-editorial text-4xl sm:text-5xl">The World of STRIDE</h2><p className="mt-3 text-sm text-stone-700">Explore distinctive leathers, modern western styles, and more.</p></div><div className="flex gap-5 text-2xl font-light leading-none"><button type="button" onClick={() => move(-1)} disabled={!canGoBack} aria-label="Previous collection" className={canGoBack ? "text-[#1a1512]" : "cursor-not-allowed text-stone-300"}>‹</button><button type="button" onClick={() => move(1)} disabled={!canGoForward} aria-label="Next collection" className={canGoForward ? "text-[#1a1512]" : "cursor-not-allowed text-stone-300"}>›</button></div></div></div><div className="world-collection-viewport relative mt-7"><div ref={trackRef} onScroll={updateNavigation} className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden">{collections.map((collection) => <article data-collection-card key={collection.title} className="group relative aspect-[4/5] w-[82vw] shrink-0 snap-start overflow-hidden bg-[#241812] sm:w-[48vw] lg:w-[31vw]"><Image src={collection.image} alt={collection.title} fill sizes="(max-width: 640px) 82vw, (max-width: 1024px) 48vw, 31vw" className="object-cover transition duration-500 group-hover:scale-[1.02]" style={{ objectPosition: collection.position }} /><div className="absolute inset-x-0 top-0 h-[54%] bg-gradient-to-b from-black/80 via-black/45 to-transparent" /><div className="relative flex h-full flex-col p-5 text-white sm:p-7"><p className="text-xs font-semibold uppercase tracking-[.14em] text-stone-200">{collection.eyebrow}</p><div className="mt-4"><h3 className="font-editorial max-w-sm text-4xl leading-[.98] sm:text-5xl">{collection.title}</h3><div className="mt-7 flex flex-wrap gap-x-7 gap-y-4">{collection.links.map((label) => <Link key={label} href="/shop" className="border-b border-white pb-2 text-xs font-semibold uppercase tracking-[.14em]">{label}</Link>)}</div></div></div></article>)}</div></div></section>;
}
