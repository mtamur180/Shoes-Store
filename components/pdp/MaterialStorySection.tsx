"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { MaterialStory } from "./types";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d={direction === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function ArrowRight() {
  return <svg width="40" height="12" viewBox="0 0 40 12" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M0 6h38M33 1l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

/**
 * "Behind the Boot" material variant: one large image with a white card of text slides,
 * progress segments and prev/next arrows.
 */
export default function MaterialStorySection({ story }: { story: Required<Pick<MaterialStory, "eyebrow" | "title" | "image">> & MaterialStory }) {
  const slides = story.slides.filter((slide) => slide.body?.trim());
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);
  if (!slides.length) return null;

  const last = slides.length - 1;
  const go = (index: number) => setActive(Math.max(0, Math.min(last, index)));

  return <section aria-roledescription="carousel" aria-label={`${story.eyebrow}: ${story.title}`} className="relative overflow-hidden bg-ivory">
    <div className="relative h-[360px] w-full sm:h-[460px] lg:absolute lg:inset-y-0 lg:left-[40%] lg:right-0 lg:h-auto">
      <Image src={story.image} alt={story.title} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
    </div>

    <div className="relative px-4 pb-12 sm:px-8 lg:flex lg:min-h-[700px] lg:items-center lg:px-[4%] lg:py-24">
      <div
        className="relative -mt-20 rounded-[28px] bg-white px-6 py-10 text-center shadow-[0_10px_40px_rgba(0,0,0,.06)] sm:px-12 lg:mt-0 lg:w-[44%] lg:px-[4.5%] lg:py-16"
        onTouchStart={(event) => { touchX.current = event.touches[0].clientX; }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const delta = event.changedTouches[0].clientX - touchX.current;
          if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        <p className="font-editorial text-[26px] font-light text-charcoal sm:text-[32px]">{story.eyebrow}</p>
        <h2 className="font-editorial mt-2 text-[28px] font-light uppercase leading-tight tracking-[.04em] text-charcoal sm:text-[40px]">{story.title}</h2>
        <span className="mx-auto mt-6 block h-px w-20 bg-espresso" aria-hidden="true" />

        {/* All slides share one grid cell so the card keeps the height of the tallest slide. */}
        <div className="mt-8 grid" aria-live="polite">
          {slides.map((slide, index) => <div key={index} aria-hidden={index !== active} className={`col-start-1 row-start-1 transition-all duration-500 ease-out ${index === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}>
            {slide.heading && <h3 className="mb-3 text-[15px] uppercase tracking-[.08em] text-charcoal">{slide.heading}</h3>}
            <p className="mx-auto max-w-xl text-[15px] leading-7 text-warmgrey sm:text-base">{slide.body}</p>
            {index === 0 && last > 0 && <button type="button" tabIndex={index === active ? 0 : -1} onClick={() => go(1)} className="mt-7 inline-flex items-center gap-3 text-[11px] uppercase tracking-[.14em] text-warmgrey transition hover:text-espresso">
              Scroll to discover <ArrowRight />
            </button>}
          </div>)}
        </div>

        {last > 0 && <div className="mt-9 flex items-center gap-5 sm:gap-8">
          <div className="flex flex-1 gap-2">
            {slides.map((slide, index) => <button key={index} type="button" aria-label={`Show slide ${index + 1} of ${slides.length}`} aria-current={index === active} onClick={() => go(index)} className="group flex-1 py-2">
              <span className={`block h-[2px] w-full transition-colors duration-300 ${index === active ? "bg-espresso" : "bg-sand group-hover:bg-warmgrey/40"}`} />
            </button>)}
          </div>
          <div className="flex items-center gap-4 text-charcoal">
            <button type="button" aria-label="Previous slide" onClick={() => go(active - 1)} disabled={active === 0} className="p-1 transition disabled:opacity-25"><Chevron direction="left" /></button>
            <button type="button" aria-label="Next slide" onClick={() => go(active + 1)} disabled={active === last} className="p-1 transition disabled:opacity-25"><Chevron direction="right" /></button>
          </div>
        </div>}
      </div>
    </div>
  </section>;
}
