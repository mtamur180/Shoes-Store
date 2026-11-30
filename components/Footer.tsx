"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <footer className="border-t border-sand bg-ivory px-5 py-16 text-warmgrey sm:px-8">
    <div className="mx-auto grid max-w-[1600px] gap-14 lg:grid-cols-[1.2fr_.8fr]">
      <div>
        <Image src="/brand/lumzae-stacked-espresso.png" alt="LUMZAE" width={1394} height={1520} sizes="110px" className="h-28 w-auto" />
        <p className="mt-6 max-w-sm text-[15px] leading-[1.7]">Premium boots and leather goods in exceptional quality, at a fair price. Built for wherever you&apos;re headed next.</p>
      </div>
      <div className="grid grid-cols-2 gap-8 text-[15px] sm:grid-cols-3 sm:text-[11px] sm:uppercase sm:tracking-[.14em]">
        <div className="grid content-start gap-3 sm:gap-4">
          <p className="text-[11px] font-medium uppercase tracking-[.14em] text-espresso">Shop</p>
          <Link href="/shop" className="py-1 hover:text-espresso sm:py-0">Shop all</Link>
          <Link href="/new-arrivals" className="py-1 hover:text-espresso sm:py-0">New arrivals</Link>
          <Link href="/search" className="py-1 hover:text-espresso sm:py-0">Search</Link>
        </div>
        <div className="grid content-start gap-3 sm:gap-4">
          <p className="text-[11px] font-medium uppercase tracking-[.14em] text-espresso">Customer care</p>
          <Link href="/track-order" className="py-1 hover:text-espresso sm:py-0">Track your order</Link>
          <Link href="/shipping-returns" className="py-1 hover:text-espresso sm:py-0">Shipping &amp; returns</Link>
          <Link href="/size-guide" className="py-1 hover:text-espresso sm:py-0">Size guide</Link>
          <Link href="/faq" className="py-1 hover:text-espresso sm:py-0">FAQ</Link>
          <Link href="/contact" className="py-1 hover:text-espresso sm:py-0">Contact</Link>
        </div>
        <div className="grid content-start gap-3 sm:gap-4">
          <p className="text-[11px] font-medium uppercase tracking-[.14em] text-espresso">LUMZAE</p>
          <Link href="/about" className="py-1 hover:text-espresso sm:py-0">Our story</Link>
          <Link href="/privacy" className="py-1 hover:text-espresso sm:py-0">Privacy policy</Link>
          <Link href="/terms" className="py-1 hover:text-espresso sm:py-0">Terms of service</Link>
        </div>
      </div>
    </div>
    <div className="mx-auto mt-16 flex max-w-[1600px] flex-col gap-2 sm:flex-row sm:justify-between border-t border-sand pt-5 text-[11px] uppercase tracking-[.14em] text-warmgrey/80">
      <span>© {new Date().getFullYear()} LUMZAE</span>
      <span>Quality, honestly priced</span>
    </div>
  </footer>;
}
