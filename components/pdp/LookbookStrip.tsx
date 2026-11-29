"use client";

import Image from "next/image";
import { useRef, useState } from "react";

export interface LookbookSlide {
  id: string | number;
  imageUrl: string;
  alt: string;
  title?: string;
  subtitle?: string;
}

export default function LookbookStrip({ slides }: { slides: LookbookSlide[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef({ x: 0, scroll: 0, moved: false });
  const [dragging, setDragging] = useState(false);

  const down = (x: number) => {
    const track = trackRef.current;
    if (!track) return;
    dragStart.current = { x, scroll: track.scrollLeft, moved: false };
    setDragging(true);
  };

  const move = (x: number) => {
    const track = trackRef.current;
    if (!track || !dragging) return;
    const distance = x - dragStart.current.x;
    if (Math.abs(distance) > 5) dragStart.current.moved = true;
    track.scrollLeft = dragStart.current.scroll - distance;
  };

  const end = () => setDragging(false);

  return <section className="h-[380px] overflow-hidden sm:h-[440px] md:h-[520px] lg:h-[580px]"><div ref={trackRef} onMouseDown={(event) => down(event.clientX)} onMouseMove={(event) => move(event.clientX)} onMouseUp={end} onMouseLeave={end} onTouchStart={(event) => down(event.touches[0].clientX)} onTouchMove={(event) => move(event.touches[0].clientX)} onTouchEnd={end} className={`flex h-full touch-pan-x select-none overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${dragging ? "cursor-grabbing" : "cursor-grab"}`}>{slides.map((slide, index) => <article key={slide.id} className="relative h-full min-w-[78vw] shrink-0 overflow-hidden md:min-w-[56vw] lg:min-w-[42vw]"><Image draggable={false} src={slide.imageUrl} alt={slide.alt} fill sizes="(max-width: 768px) 78vw, (max-width: 1024px) 56vw, 42vw" className="pointer-events-none block h-full w-full object-cover" priority={index < 2} />{(slide.title || slide.subtitle) && <><div className="pointer-events-none absolute inset-x-0 top-0 h-[46%] bg-gradient-to-b from-black/65 via-black/25 to-transparent" /><div className="pointer-events-none absolute left-6 top-6 select-none"><h2 className="font-editorial text-4xl leading-none text-white">{slide.title}</h2>{slide.subtitle && <p className="mt-3 text-sm text-stone-100">{slide.subtitle}</p>}</div></>}</article>)}</div></section>;
}
