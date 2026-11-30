import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import apiClient from "@/lib/api";
import { demoShoes } from "@/lib/demo-shoes";
import { toProductCardData } from "@/lib/product-card";
import { sanitize } from "@/lib/sanitize";
import ProductCard from "@/components/ProductCard";
import SearchSortSelect from "@/components/shop/SearchSortSelect";
import ShopGrid from "@/components/shop/ShopGrid";

type Props = { searchParams: Promise<{ search?: string; sort?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const query = sanitize((await searchParams)?.search);
  return { title: query ? `Search: ${query} | LUMZAE` : "Search | LUMZAE" };
}

async function searchProducts(query: string): Promise<any[]> {
  try {
    const response = await apiClient.get(`/api/search?query=${encodeURIComponent(query)}`, { cache: "no-store" });
    if (response.ok) {
      const result = await response.json();
      if (Array.isArray(result)) return result;
    }
  } catch {
    // API not reachable — fall back to the demo catalog below
  }
  const needle = query.toLowerCase();
  return demoShoes.filter((shoe) => [shoe.title, shoe.description, shoe.category.name].some((text) => text.toLowerCase().includes(needle)));
}

function sortResults<T extends { title: string; price: number }>(items: T[], sort?: string) {
  const sorted = [...items];
  if (sort === "lowPrice") sorted.sort((a, b) => a.price - b.price);
  if (sort === "highPrice") sorted.sort((a, b) => b.price - a.price);
  if (sort === "titleAsc") sorted.sort((a, b) => a.title.localeCompare(b.title));
  return sorted;
}

const SearchPage = async ({ searchParams }: Props) => {
  const sp = await searchParams;
  const query = sanitize(sp?.search).slice(0, 100);
  const items = query ? sortResults((await searchProducts(query)).map(toProductCardData), sp?.sort) : [];

  return <main className="bg-white px-5 pb-24 pt-10 text-charcoal sm:px-8 lg:px-16">
    <form action="/search" method="get" role="search" className="flex h-14 items-center gap-3 rounded-md bg-ivory px-5">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><circle cx="7" cy="7" r="5.5" /><path d="M11 11l3.5 3.5" /></svg>
      <label htmlFor="search-input" className="sr-only">Search products</label>
      <input id="search-input" name="search" type="search" defaultValue={query} placeholder="Search boots, leathers, styles…" autoComplete="off" className="font-editorial h-full flex-1 border-0 bg-transparent p-0 text-[20px] outline-none placeholder:text-warmgrey/70 focus:ring-0" />
      {sp?.sort && <input type="hidden" name="sort" value={sp.sort} />}
    </form>

    {query ? <>
      <h1 className="font-editorial mt-10 text-[34px] font-light leading-tight sm:text-[40px]">Results for “{query}”</h1>
      {items.length > 0 ? <div className="mt-8"><ShopGrid
        toolbarStart={<p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{items.length} {items.length === 1 ? "result" : "results"}</p>}
        toolbarEnd={items.length > 1 ? <Suspense><SearchSortSelect /></Suspense> : undefined}
      >
        {items.map((item) => <ProductCard key={item.id} item={item} />)}
      </ShopGrid></div> : <div className="py-20 text-center">
        <p className="font-editorial text-3xl">No results for “{query}”</p>
        <p className="mt-3 text-warmgrey">Check the spelling or try a broader word, like “boots” or “leather”.</p>
        <Link href="/shop" className="mt-8 inline-block bg-espresso px-8 py-3.5 text-[11px] font-medium uppercase tracking-[.14em] text-white hover:bg-ink">Shop all</Link>
      </div>}
    </> : <div className="py-20 text-center">
      <h1 className="font-editorial text-[40px] font-light">Search</h1>
      <p className="mt-3 text-warmgrey">Type what you&apos;re looking for above and press Enter.</p>
    </div>}
  </main>;
};

export default SearchPage;
