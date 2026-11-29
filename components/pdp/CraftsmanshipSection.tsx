"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export interface CraftsmanshipSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  imageUrl: string;
}

const slides: CraftsmanshipSlide[] = [
  { id: "materials", eyebrow: "The Materials", title: "Chosen with Intention", description: "Leathers are selected for character, resilience, and the way they develop a story with every wear.", imageUrl: "/editorial/western-hero.png" },
  { id: "design", eyebrow: "The Design", title: "From Idea to Form", description: "Every line is refined for balance, comfort, and a western silhouette that feels timeless.", imageUrl: "/editorial/holiday-lifestyle.png" },
  { id: "construction", eyebrow: "The Construction", title: "Built to Last", description: "Durable methods and considered construction create footwear ready for the miles ahead.", imageUrl: "/editorial/ranch-boots.png" },
  { id: "details", eyebrow: "The Details", title: "Every Detail Considered", description: "Thoughtful finishing touches bring strength, ease, and unmistakable character to every pair.", imageUrl: "/editorial/holiday-products.png" },
  { id: "craft", eyebrow: "The Craft", title: "Made in León", description: "Generations of practiced hands bring knowledge, patience, and pride to each boot.", imageUrl: "/editorial/western-hero.png" },
];

export default function CraftsmanshipSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ x: 0, scroll: 0 });
  const [dragging, setDragging] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const updateNavigation = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollLeft(track.scrollLeft > 4);
    setCanScrollRight(track.scrollLeft < track.scrollWidth - track.clientWidth - 4);
  };
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(updateNavigation);
    observer.observe(track);
    updateNavigation();
    return () => observer.disconnect();
  }, []);
  const scrollOne = (direction: -1 | 1) => {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>("[data-craft-card]");
    if (!track || !card) return;
    track.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: "smooth" });
    window.setTimeout(updateNavigation, 500);
  };
  const pointerDown = (x: number) => { const track = trackRef.current; if (!track) return; dragRef.current = { x, scroll: track.scrollLeft }; setDragging(true); };
  const pointerMove = (x: number) => { const track = trackRef.current; if (!track || !dragging) return; track.scrollLeft = dragRef.current.scroll - (x - dragRef.current.x); };
  const pointerUp = () => { setDragging(false); updateNavigation(); };
  return <section className="flex min-h-[534px] flex-col justify-center overflow-hidden bg-[#f5f3ef] py-14 pl-5 sm:pl-8 lg:min-h-[600px] lg:py-16"><div className="grid gap-10 lg:grid-cols-[30%_70%] lg:gap-0"><div className="flex flex-col justify-center pr-8"><p className="mb-3 text-[11px] uppercase tracking-[.18em] text-neutral-600">Craftsmanship</p><h2 className="font-editorial text-3xl leading-tight text-[#1a1a1a] lg:text-[38px]">Behind the Boot</h2><p className="mt-4 max-w-xs text-sm leading-relaxed text-neutral-700">From the first material selection to the final stitch, every boot is shaped through a hands-on process where thoughtful design, quality materials and experienced craftsmanship come together.</p></div><div className="min-w-0"><div className="mb-5 flex justify-end gap-4 pr-5 sm:pr-8"><button type="button" aria-label="Previous craftsmanship story" onClick={() => scrollOne(-1)} disabled={!canScrollLeft} className={canScrollLeft ? "text-2xl font-light text-neutral-900 hover:opacity-70" : "cursor-not-allowed text-2xl font-light text-neutral-300"}>‹</button><button type="button" aria-label="Next craftsmanship story" onClick={() => scrollOne(1)} disabled={!canScrollRight} className={canScrollRight ? "text-2xl font-light text-neutral-900 hover:opacity-70" : "cursor-not-allowed text-2xl font-light text-neutral-300"}>›</button></div><div ref={trackRef} onScroll={updateNavigation} onMouseDown={(event) => pointerDown(event.clientX)} onMouseMove={(event) => pointerMove(event.clientX)} onMouseUp={pointerUp} onMouseLeave={pointerUp} onTouchStart={(event) => pointerDown(event.touches[0].clientX)} onTouchMove={(event) => pointerMove(event.touches[0].clientX)} onTouchEnd={pointerUp} className={`flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth touch-pan-x select-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${dragging ? "cursor-grabbing" : "cursor-grab"}`}>{slides.map((slide) => <article data-craft-card key={slide.id} className="group relative h-[440px] w-[78%] shrink-0 snap-start overflow-hidden bg-neutral-900 sm:w-[44%] lg:h-[500px] lg:w-[calc((100%-2.5rem)/2.45)]"><Image draggable={false} src={slide.imageUrl} alt={slide.title} fill sizes="(max-width: 640px) 78vw, (max-width: 1024px) 44vw, 30vw" className="pointer-events-none object-cover transition-transform duration-700 ease-out group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-all duration-500 group-hover:from-black/90 group-hover:via-black/45" /><div className="absolute inset-x-6 bottom-8 flex flex-col items-center text-center text-white"><p className="mb-1.5 text-[10px] uppercase tracking-[.2em] text-white/90">{slide.eyebrow}</p><h3 className="font-editorial text-2xl leading-snug lg:text-[26px]">{slide.title}</h3><p className="max-h-0 translate-y-2 overflow-hidden text-xs leading-relaxed text-white/90 opacity-0 transition-all duration-500 ease-out group-hover:mt-3 group-hover:max-h-28 group-hover:translate-y-0 group-hover:opacity-100 lg:text-[13px]">{slide.description}</p></div></article>)}</div></div></div></section>;
}
