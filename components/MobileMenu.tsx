"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { STORE, money } from "@/lib/store-config";

export type MenuCollection = { slug: string; title: string; image: string };
export type MenuCategory = { slug: string; name: string; image: string; children: { slug: string; name: string }[] };

function Chevron({ back = false }: { back?: boolean }) {
  return <svg width="9" height="14" viewBox="0 0 9 14" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true" className={back ? "rotate-180" : ""}><path d="M1.5 1.5L7 7l-5.5 5.5" /></svg>;
}

const rowClass = "flex min-h-[52px] w-full items-center justify-between font-editorial text-[22px] text-charcoal hover:text-espresso";

/**
 * Slide-in menu from the left (all screen sizes).
 * Level 1: Men, Women, Sale… — tapping a parent opens level 2 with its subcategories.
 */
export default function MobileMenu({ open, onClose, categories, collections }: { open: boolean; onClose: () => void; categories: MenuCategory[]; collections: MenuCollection[] }) {
  const pathname = usePathname();
  const closeButton = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const parent = categories.find((c) => c.slug === active);

  useEffect(() => { onClose(); }, [pathname, onClose]);
  useEffect(() => { if (!open) setActive(null); }, [open]);
  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") (active ? setActive(null) : onClose()); };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = previousOverflow; };
  }, [open, onClose, active]);

  return <div className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
    <div onClick={onClose} className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
    <nav aria-label="Main menu" className={`absolute inset-y-0 left-0 flex w-[88%] max-w-[420px] flex-col overflow-hidden rounded-r-2xl bg-ivory shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center justify-between px-5 pt-5">
        {parent
          ? <button type="button" onClick={() => setActive(null)} className="flex h-11 items-center gap-3 px-2 text-[11px] uppercase tracking-[.14em] text-warmgrey hover:text-espresso"><Chevron back />Back</button>
          : <span />}
        <button ref={closeButton} type="button" aria-label="Close menu" onClick={onClose} className="flex h-11 w-11 items-center justify-center text-warmgrey hover:text-espresso">
          <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M2 2l14 14M16 2L2 16" /></svg>
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        {/* Level 1 */}
        <div className={`absolute inset-0 overflow-y-auto px-7 pb-6 transition-transform duration-300 ${parent ? "-translate-x-full" : "translate-x-0"}`} aria-hidden={!!parent}>
          <ul className="mt-1">
            {categories.map((c) => <li key={c.slug}>
              {c.children.length
                ? <button type="button" onClick={() => setActive(c.slug)} aria-expanded={active === c.slug} className={rowClass}>{c.name}<Chevron /></button>
                : <Link href={`/collections/${c.slug}`} className={rowClass}>{c.name}<Chevron /></Link>}
            </li>)}
            <li><Link href="/sale" className={`${rowClass} !text-cognac`}>Sale<Chevron /></Link></li>
          </ul>
          <ul className="mt-6 border-t border-sand pt-4 text-[15px]">
            <li><Link href="/new-arrivals" className="flex min-h-[44px] items-center text-charcoal hover:text-espresso">New arrivals</Link></li>
            <li><Link href="/shop" className="flex min-h-[44px] items-center text-charcoal hover:text-espresso">Shop all</Link></li>
            <li><Link href="/track-order" className="flex min-h-[44px] items-center text-charcoal hover:text-espresso">Track your order</Link></li>
          </ul>
          {collections.length > 0 && <>
            <p className="mt-8 text-[11px] uppercase tracking-[.14em] text-warmgrey">Explore</p>
            <div className="-mx-7 mt-4 flex snap-x scroll-px-7 gap-3 overflow-x-auto px-7 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {collections.map((collection) => <Link key={collection.slug} href={`/collections/${collection.slug}`} className="w-[62%] shrink-0 snap-start">
                <div className="relative aspect-[4/5] overflow-hidden bg-sand"><Image src={collection.image} alt={collection.title} fill sizes="260px" className="object-cover" /></div>
                <p className="font-editorial mt-2.5 text-[17px] leading-tight text-charcoal">{collection.title}</p>
              </Link>)}
            </div>
          </>}
        </div>

        {/* Level 2: subcategories of the chosen parent */}
        <div className={`absolute inset-0 overflow-y-auto px-7 pb-6 transition-transform duration-300 ${parent ? "translate-x-0" : "translate-x-full"}`} aria-hidden={!parent}>
          {parent && <>
            <p className="font-editorial mt-1 text-[30px] text-charcoal">{parent.name}</p>
            <ul className="mt-3">
              <li><Link href={`/collections/${parent.slug}`} className={`${rowClass} text-[20px]`}>All {parent.name}<Chevron /></Link></li>
              {parent.children.map((child) => <li key={child.slug}>
                <Link href={`/collections/${child.slug}`} className={`${rowClass} text-[20px] ${pathname === `/collections/${child.slug}` ? "!text-cognac" : ""}`}>{child.name}<Chevron /></Link>
              </li>)}
            </ul>
            {parent.image && <Link href={`/collections/${parent.slug}`} className="mt-6 block">
              <div className="relative aspect-[4/3] overflow-hidden bg-sand"><Image src={parent.image} alt={parent.name} fill sizes="380px" className="object-cover" /></div>
            </Link>}
          </>}
        </div>
      </div>

      <div className="border-t border-sand px-7 py-5">
        <p className="text-[13px] text-warmgrey">Free delivery on orders over {money(STORE.freeShippingThreshold)}</p>
        <Link href="/search" className="mt-3 flex min-h-[44px] items-center gap-2.5 text-[14px] text-charcoal hover:text-espresso">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
          Search
        </Link>
      </div>
    </nav>
  </div>;
}
