// Shop product grid: reads products (with filters, sort and pagination from the URL) from the
// catalogue and renders the toolbar, the card grid and pagination.
import Link from "next/link";
import { listProducts, type SortKey } from "@/lib/catalog";
import ProductCard from "./ProductCard";
import FilterSortDrawer from "./shop/FilterSortDrawer";
import ShopGrid from "./shop/ShopGrid";
import { SHOP_MAX_PRICE } from "@/lib/shop-filters";

const PAGE_SIZE = 12;
type SearchParams = { [key: string]: string | string[] | undefined };

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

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

  const results = await listProducts({
    category,
    maxPrice: filters.price,
    minRating: filters.rating,
    inStock: filters.inStock,
    outOfStock: filters.outOfStock,
    sort: filters.sort as SortKey,
    page: filters.page,
    pageSize: PAGE_SIZE,
  });
  const items = results.items;
  const showPagination = filters.page > 1 || results.hasNext;

  return <div>
    {items.length > 0 ? <ShopGrid toolbarStart={<FilterSortDrawer />} toolbarEnd={<p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{results.total} {results.total === 1 ? "product" : "products"}{showPagination ? ` · page ${filters.page}` : ""}</p>}>
      {items.map((item) => <ProductCard key={item.id} item={item} />)}
    </ShopGrid> : <>
      <div className="flex items-center justify-between border-b border-sand pb-5"><FilterSortDrawer /><p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{results.total} {results.total === 1 ? "product" : "products"}{showPagination ? ` · page ${filters.page}` : ""}</p></div>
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
