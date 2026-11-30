"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/collections", label: "Collections" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/messages", label: "Messages" },
];

export default function AdminShell({ children, email }: { children: React.ReactNode; email?: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = <nav className="flex flex-col gap-1 p-3">
    {NAV.map((item) => <Link key={item.href} href={item.href} className={`rounded-md px-3 py-2.5 text-[14px] ${isActive(item.href) ? "bg-espresso text-white" : "text-charcoal hover:bg-ivory"}`}>{item.label}</Link>)}
    <div className="my-3 border-t border-sand" />
    <Link href="/" target="_blank" className="rounded-md px-3 py-2.5 text-[14px] text-warmgrey hover:bg-ivory">View shop ↗</Link>
    <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="rounded-md px-3 py-2.5 text-left text-[14px] text-warmgrey hover:bg-ivory">Sign out</button>
    {email && <p className="mt-2 truncate px-3 text-[12px] text-warmgrey/80">{email}</p>}
  </nav>;

  return <div className="min-h-screen bg-ivory/60 text-charcoal">
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-sand bg-white px-4 lg:hidden">
      <button type="button" aria-label="Open admin menu" onClick={() => setOpen(true)} className="flex h-10 w-10 items-center justify-center">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
      </button>
      <span className="text-[13px] font-medium uppercase tracking-[.14em]">Admin</span>
      <span className="w-10" />
    </header>
    {open && <div className="fixed inset-0 z-40 lg:hidden">
      <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
      <aside className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-white shadow-xl">{nav}</aside>
    </div>}
    <div className="lg:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 overflow-y-auto border-r border-sand bg-white lg:block">
        <Link href="/admin" className="flex items-center gap-2 border-b border-sand px-5 py-4">
          <Image src="/brand/lumzae-horizontal-espresso.png" alt="LUMZAE" width={1720} height={532} className="h-8 w-auto" />
          <span className="text-[11px] uppercase tracking-[.14em] text-warmgrey">Admin</span>
        </Link>
        {nav}
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  </div>;
}
