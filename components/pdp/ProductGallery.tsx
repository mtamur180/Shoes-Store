"use client";
import Image from "next/image";
import { useRef, useState } from "react";

/**
 * Product photos. Phones/tablets: one swipeable carousel with a counter and dots, so the
 * name, price and Add to cart follow right after. Desktop: the editorial grid.
 */
export default function ProductGallery({ images, title, onZoom }: { images: string[]; title: string; onZoom: (src: string) => void }) {
  const unique = Array.from(new Set(images));
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  };
  const goTo = (index: number) => {
    const track = trackRef.current;
    track?.scrollTo({ left: index * track.clientWidth, behavior: "smooth" });
  };

  return <>
    {/* Phones & tablets */}
    <div className="relative -mx-5 sm:-mx-8 lg:hidden">
      <div ref={trackRef} onScroll={onScroll} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-roledescription="carousel" aria-label={`${title} photos`}>
        {unique.map((src, index) => <button key={src} type="button" onClick={() => onZoom(src)} aria-label={`Enlarge photo ${index + 1} of ${unique.length}`} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-ivory">
          <Image src={src} alt={`${title} view ${index + 1}`} fill priority={index === 0} sizes="100vw" className="object-cover" />
        </button>)}
      </div>
      {unique.length > 1 && <>
        <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] tracking-[.14em] text-charcoal">{active + 1} / {unique.length}</span>
        <div className="mt-3 flex justify-center gap-2">
          {unique.map((src, index) => <button key={src} type="button" aria-label={`Show photo ${index + 1}`} aria-current={index === active} onClick={() => goTo(index)} className="flex h-6 w-6 items-center justify-center">
            <span className={`block h-1.5 rounded-full transition-all ${index === active ? "w-5 bg-espresso" : "w-1.5 bg-sand"}`} />
          </button>)}
        </div>
      </>}
    </div>

    {/* Desktop */}
    <div className="hidden grid-cols-2 gap-3 lg:grid">
      {images.concat(images).map((src, index) => <button type="button" key={`${src}-${index}`} onClick={() => onZoom(src)} className={`relative overflow-hidden bg-ivory ${index % 3 === 0 ? "col-span-2 aspect-[16/11]" : "aspect-[4/5]"}`}>
        <Image src={src} alt={`${title} view ${index + 1}`} fill sizes="40vw" className="object-cover" />
      </button>)}
    </div>
  </>;
}
