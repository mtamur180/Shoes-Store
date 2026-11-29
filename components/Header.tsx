"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import CartElement from "./CartElement";

export default function Header() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return <><div className="bg-[#15110e] px-4 py-2 text-center text-[10px] font-semibold uppercase tracking-[.18em] text-[#f8f4ea]">Free domestic shipping on orders over $150</div><header className="sticky top-0 z-50 border-b border-[#dfd5c5] bg-[#f7f3eb]/95 backdrop-blur"><div className="mx-auto flex h-20 max-w-[1600px] items-center justify-between px-5 sm:px-8"><nav className="hidden flex-1 gap-7 text-[11px] font-bold uppercase tracking-[.14em] md:flex"><Link href="/shop">Shop</Link><Link href="/shop">New arrivals</Link><Link href="/shop">Our story</Link></nav><Link href="/" className="font-editorial absolute left-1/2 -translate-x-1/2 text-3xl tracking-[-.08em] sm:text-4xl">STRIDE</Link><div className="flex flex-1 items-center justify-end gap-5 text-[11px] font-bold uppercase tracking-[.14em]"><Link href="/login" className="hidden sm:block">Account</Link><CartElement /></div></div></header></>;
}
