import { demoShoes } from "@/lib/demo-shoes";
import { demoPdpProduct } from "@/lib/pdp";
import type { PdpProduct } from "./types";
import RelatedProductsCarousel from "./RelatedProductsCarousel";
import { toProductCardData } from "@/lib/product-card";

const MAX_ITEMS = 8;

function categoryName(category: unknown): string {
  if (typeof category === "string") return category;
  if (category && typeof category === "object" && "name" in category) return String((category as { name: unknown }).name ?? "");
  return "";
}


async function fetchCategoryProducts(category: string): Promise<any[] | null> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base || !category) return null;
  try {
    const response = await fetch(`${base}/api/products?filters[category][$equals]=${encodeURIComponent(category)}&page=1`, { cache: "no-store" });
    if (!response.ok) return null;
    const result = await response.json();
    return Array.isArray(result) && result.length ? result : null;
  } catch {
    return null;
  }
}

export default async function RelatedProducts({ product }: { product: PdpProduct }) {
  // The demo PDP reuses Sophia's data for every slug, so in that case take the category from the demo catalog entry for this slug.
  const isDemo = product.id === demoPdpProduct.id;
  const demoMatch = demoShoes.find((shoe) => shoe.slug === product.slug);
  const category = (isDemo && demoMatch ? demoMatch.category.name : categoryName(product.category)) || demoMatch?.category.name || "";

  const fromApi = await fetchCategoryProducts(category);
  const source = fromApi ?? demoShoes.filter((shoe) => shoe.category.name === category);

  const items = source
    .filter((item) => item.slug !== product.slug && item.id !== product.id)
    .slice(0, MAX_ITEMS)
    .map(toProductCardData);

  if (!items.length) return null;
  return <RelatedProductsCarousel items={items} />;
}
