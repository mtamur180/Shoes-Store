"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import CartElement from "./CartElement";
import { STORE, money } from "@/lib/store-config";
import CartDrawer from "./CartDrawer";
import MobileMenu, { type MenuCategory, type MenuCollection } from "./MobileMenu";

const iconButton = "flex h-11 w-11 items-center justify-center text-espresso hover:text-ink";

export default function Header({ collections = [], categories = [] }: { collections?: MenuCollection[]; categories?: MenuCategory[] }) {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  if (path.startsWith("/admin")) return null;

  return <>
    <div className="bg-espresso px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[.14em] text-ivory">Free delivery on orders over {money(STORE.freeShippingThreshold)}</div>
    <header className="sticky top-0 z-50 border-b border-sand bg-ivory/95 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-[1600px] items-center justify-between px-2 sm:px-5 lg:h-20 lg:px-8">
        {/* Left: menu button (all sizes), search on phones, Men / Women / Sale on desktop */}
        <div className="flex flex-1 items-center gap-2 lg:gap-6">
          <button type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className={iconButton}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>
          <Link href="/search" aria-label="Search" className={`${iconButton} lg:hidden`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
          </Link>
          <nav aria-label="Shop by department" className="hidden gap-7 text-[11px] font-medium uppercase tracking-[.14em] text-charcoal lg:flex">
            {categories.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`} className="py-3 hover:text-espresso">{c.name}</Link>)}
            <Link href="/sale" className="py-3 text-cognac hover:text-espresso">Sale</Link>
          </nav>
        </div>

        <Link href="/" aria-label="LUMZAE home" className="absolute left-1/2 -translate-x-1/2">
          <Image src="/brand/lumzae-horizontal-espresso.png" alt="LUMZAE" width={1720} height={532} priority sizes="(min-width:640px) 180px, 140px" className="h-9 w-auto sm:h-11 lg:h-[54px]" />
        </Link>

        {/* Right: search (desktop) + cart */}
        <div className="flex flex-1 items-center justify-end gap-1 text-[11px] font-medium uppercase tracking-[.14em] text-charcoal lg:gap-5">
          <Link href="/search" className="hidden py-3 hover:text-espresso lg:block">Search</Link>
          <CartElement />
        </div>
      </div>
    </header>
    <MobileMenu open={menuOpen} onClose={closeMenu} categories={categories} collections={collections} />
    <CartDrawer />
  </>;
}
