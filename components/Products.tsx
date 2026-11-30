// Shop product grid: fetches products with the filters/sort from the URL, falls back to the
// demo catalog (with the same filters applied) when the API isn't reachable, and renders
// the toolbar, the 4-column card grid and pagination.
import Link from "next/link";
import apiClient from "@/lib/api";
import { demoShoes } from "@/lib/demo-shoes";
import { toProductCardData } from "@/lib/product-card";
import ProductCard from "./ProductCard";
import FilterSortDrawer from "./shop/FilterSortDrawer";
import ShopGrid from "./shop/ShopGrid";
import { SHOP_MAX_PRICE } from "@/lib/shop-filters";

const PAGE_SIZE = 12;
type SearchParams = { [key: string]: string | string[] | undefined };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const toSlug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function readFilters(searchParams: SearchParams) {
  return {
    inStock: one(searchParams.inStock) !== "false",
    outOfStock: one(searchParams.outOfStock) !== "false",
    price: Math.min(SHOP_MAX_PRICE, Number(one(searchParams.price)) || SHOP_MAX_PRICE),
    rating: Number(one(searchParams.rating)) || 0,
    sort: one(searchParams.sort) || "defaultSort",
    page: Math.max(1, Number(one(searchParams.page)) || 1),
  };
}

function sortProducts<T extends { title: string; price: number }>(products: T[], sort: string) {
  const sorted = [...products];
  if (sort === "titleAsc") sorted.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "titleDesc") sorted.sort((a, b) => b.title.localeCompare(a.title));
  if (sort === "lowPrice") sorted.sort((a, b) => a.price - b.price);
  if (sort === "highPrice") sorted.sort((a, b) => b.price - a.price);
  return sorted;
}

function demoResults(category: string | undefined, filters: ReturnType<typeof readFilters>) {
  const matches = demoShoes.filter((shoe) =>
    (!category || toSlug(shoe.category.name) === toSlug(category) || shoe.collectionSlug === category) &&
    shoe.price <= filters.price &&
    shoe.rating >= filters.rating &&
    ((filters.inStock && shoe.inStock > 0) || (filters.outOfStock && shoe.inStock <= 0)),
  );
  const sorted = sortProducts(matches, filters.sort);
  const start = (filters.page - 1) * PAGE_SIZE;
  return { products: sorted.slice(start, start + PAGE_SIZE), hasNext: start + PAGE_SIZE < sorted.length };
}

async function apiResults(category: string | undefined, filters: ReturnType<typeof readFilters>) {
  // stock mode mirrors the backend filter: both = any, only in stock = 1, only sold out = 0
  const stockMode = filters.inStock && filters.outOfStock ? "lte" : filters.inStock ? "equals" : filters.outOfStock ? "lt" : "gt";
  const query = [
    `filters[price][$lte]=${filters.price}`,
    `filters[rating][$gte]=${filters.rating}`,
    `filters[inStock][$${stockMode}]=1`,
    category ? `filters[category][$equals]=${encodeURIComponent(category)}` : "",
    `sort=${filters.sort}`,
    `page=${filters.page}`,
  ].filter(Boolean).join("&");
  const response = await apiClient.get(`/api/products?${query}`, { cache: "no-store" });
  if (!response.ok) return null;
  const result = await response.json();
  return Array.isArray(result) ? { products: result, hasNext: result.length >= PAGE_SIZE } : null;
}

function pageHref(searchParams: SearchParams, page: number) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    const v = one(value);
    if (v && key !== "page") params.set(key, v);
  }
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `?${query}` : "?";
}

const Products = async ({ params, searchParams }: { params: { slug?: string[] }; searchParams: SearchParams }) => {
  const category = params?.slug?.[0];
  const filters = readFilters(searchParams);

  let results: { products: any[]; hasNext: boolean } | null = null;
  try {
    results = await apiResults(category, filters);
  } catch {
    results = null;
  }
  // Demo catalog until the real catalog is connected (or when the API has no products yet)
  if (!results || (results.products.length === 0 && filters.page === 1 && !category)) results = demoResults(category, filters);

  const items = results.products.map(toProductCardData);
  const showPagination = filters.page > 1 || results.hasNext;

  return <div>
    {items.length > 0 ? <ShopGrid toolbarStart={<FilterSortDrawer />} toolbarEnd={<p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{items.length} {items.length === 1 ? "product" : "products"}{showPagination ? ` · page ${filters.page}` : ""}</p>}>
      {items.map((item) => <ProductCard key={item.id} item={item} />)}
    </ShopGrid> : <>
      <div className="flex items-center justify-between border-b border-sand pb-5"><FilterSortDrawer /><p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{items.length} {items.length === 1 ? "product" : "products"}{showPagination ? ` · page ${filters.page}` : ""}</p></div>
      <div className="py-24 text-center">
        <p className="font-editorial text-3xl">No products match these filters</p>
        <p className="mt-3 text-warmgrey">Try removing a filter or widening the price range.</p>
        <Link href="?" className="mt-8 inline-block bg-espresso px-8 py-3.5 text-[11px] font-medium uppercase tracking-[.14em] text-white hover:bg-ink">Clear filters</Link>
      </div>
    </>}

    {showPagination && <nav aria-label="Pagination" className="flex items-center justify-center gap-8 py-16 text-[11px] uppercase tracking-[.14em]">
      {filters.page > 1 ? <Link href={pageHref(searchParams, filters.page - 1)} className="border-b border-transparent pb-1 hover:border-charcoal">← Previous</Link> : <span className="text-warmgrey/40">← Previous</span>}
      <span className="text-warmgrey">Page {filters.page}</span>
      {results.hasNext ? <Link href={pageHref(searchParams, filters.page + 1)} className="border-b border-transparent pb-1 hover:border-charcoal">Next →</Link> : <span className="text-warmgrey/40">Next →</span>}
    </nav>}
  </div>;
};

export default Products;
