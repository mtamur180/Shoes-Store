"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { demoCollections } from "@/lib/demo-collections";

const NAV_LINKS = [
  { href: "/shop", label: "Shop all" },
  ...demoCollections.map((collection) => ({ href: `/collections/${collection.slug}`, label: collection.title })),
  { href: "/search", label: "Search" },
];

function Chevron() {
  return <svg width="9" height="14" viewBox="0 0 9 14" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M1.5 1.5L7 7l-5.5 5.5" /></svg>;
}

/** Slide-in navigation from the left for phones and tablets. */
export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => { onClose(); }, [pathname, onClose]);
  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = previousOverflow; };
  }, [open, onClose]);

  return <div className={`fixed inset-0 z-[70] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
    <div onClick={onClose} className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
    <nav aria-label="Main menu" className={`absolute inset-y-0 left-0 flex w-[88%] max-w-[400px] flex-col rounded-r-2xl bg-ivory shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex justify-end px-5 pt-5">
        <button ref={closeButton} type="button" aria-label="Close menu" onClick={onClose} className="flex h-11 w-11 items-center justify-center text-warmgrey hover:text-espresso">
          <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" /></svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-7 pb-6">
        <ul className="mt-1">
          {NAV_LINKS.map((link) => <li key={link.href}>
            <Link href={link.href} className={`flex min-h-[52px] items-center justify-between font-editorial text-[22px] ${pathname === link.href ? "text-cognac" : "text-charcoal"} hover:text-espresso`}>
              {link.label}<Chevron />
            </Link>
          </li>)}
        </ul>

        <p className="mt-9 text-[11px] uppercase tracking-[.14em] text-warmgrey">Explore</p>
        <div className="-mx-7 mt-4 flex snap-x scroll-px-7 gap-3 overflow-x-auto px-7 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {demoCollections.map((collection) => <Link key={collection.slug} href={`/collections/${collection.slug}`} className="w-[62%] shrink-0 snap-start">
            <div className="relative aspect-[4/5] overflow-hidden bg-sand">
              <Image src={collection.image} alt={collection.title} fill sizes="60vw" className="object-cover" />
            </div>
            <p className="font-editorial mt-2.5 text-[17px] leading-tight text-charcoal">{collection.title}</p>
          </Link>)}
        </div>
      </div>

      <div className="border-t border-sand px-7 py-5">
        <p className="text-[13px] text-warmgrey">Free domestic shipping on orders over $150</p>
        <div className="mt-4 flex items-center gap-7 text-[14px] text-charcoal">
          <Link href="/login" className="flex min-h-[44px] items-center gap-2.5 hover:text-espresso">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
            Account
          </Link>
          <Link href="/search" className="flex min-h-[44px] items-center gap-2.5 hover:text-espresso">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
            Search
          </Link>
        </div>
      </div>
    </nav>
  </div>;
}
