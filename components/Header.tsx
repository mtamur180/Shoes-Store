"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import CartElement from "./CartElement";
import CartDrawer from "./CartDrawer";
import MobileMenu from "./MobileMenu";

const iconButton = "flex h-11 w-11 items-center justify-center text-espresso hover:text-ink";

export default function Header() {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  if (path.startsWith("/admin")) return null;

  return <>
    <div className="bg-espresso px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[.14em] text-ivory">Free domestic shipping on orders over $150</div>
    <header className="sticky top-0 z-50 border-b border-sand bg-ivory/95 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-[1600px] items-center justify-between px-2 sm:px-5 lg:h-20 lg:px-8">
        {/* Left: menu + search on phones/tablets, text links on desktop */}
        <div className="flex flex-1 items-center lg:hidden">
          <button type="button" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className={iconButton}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
          </button>
          <Link href="/search" aria-label="Search" className={iconButton}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
          </Link>
        </div>
        <nav className="hidden flex-1 gap-7 text-[11px] font-medium uppercase tracking-[.14em] text-charcoal lg:flex">
          <Link href="/shop" className="py-3 hover:text-espresso">Shop</Link>
          <Link href="/collections/womens-cowboy-boots" className="py-3 hover:text-espresso">Women</Link>
          <Link href="/collections/mens-leather-boots" className="py-3 hover:text-espresso">Men</Link>
          <Link href="/collections/alligator-boots" className="py-3 hover:text-espresso">Exotics</Link>
        </nav>

        <Link href="/" aria-label="LUMZAE home" className="absolute left-1/2 -translate-x-1/2">
          <Image src="/brand/lumzae-horizontal-espresso.png" alt="LUMZAE" width={1720} height={532} priority sizes="(min-width:640px) 180px, 140px" className="h-9 w-auto sm:h-11 lg:h-[54px]" />
        </Link>

        {/* Right: account (desktop) + cart */}
        <div className="flex flex-1 items-center justify-end gap-1 text-[11px] font-medium uppercase tracking-[.14em] text-charcoal lg:gap-5">
          <Link href="/search" className="hidden py-3 hover:text-espresso lg:block">Search</Link>
          <Link href="/login" className="hidden py-3 hover:text-espresso lg:block">Account</Link>
          <Link href="/login" aria-label="Account" className={`${iconButton} hidden sm:flex lg:hidden`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
          </Link>
          <CartElement />
        </div>
      </div>
    </header>
    <MobileMenu open={menuOpen} onClose={closeMenu} />
    <CartDrawer />
  </>;
}
