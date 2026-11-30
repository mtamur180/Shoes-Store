import type { Metadata } from "next";
import Link from "next/link";
import { newestProducts } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import ShopGrid from "@/components/shop/ShopGrid";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "New Arrivals | LUMZAE", description: "The newest boots and leather goods from LUMZAE." };

export default async function NewArrivalsPage() {
  const items = await newestProducts(24);
  return <main className="bg-white text-charcoal">
    <div className="px-5 pb-6 pt-10 sm:px-8">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[.14em] text-warmgrey">
        <Link href="/" className="hover:text-espresso">Home</Link><span className="mx-2">/</span><span className="text-charcoal">New arrivals</span>
      </nav>
      <h1 className="font-editorial mt-5 text-[40px] leading-tight sm:text-[48px]">New Arrivals</h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-warmgrey">The latest styles to join the collection.</p>
    </div>
    <div className="px-5 pb-20 sm:px-8">
      <ShopGrid toolbarStart={<p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{items.length} {items.length === 1 ? "style" : "styles"}</p>}>
        {items.map((item) => <ProductCard key={item.id} item={item} />)}
      </ShopGrid>
    </div>
  </main>;
}
