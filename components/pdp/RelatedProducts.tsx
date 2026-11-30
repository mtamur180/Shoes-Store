import { relatedProducts } from "@/lib/catalog";
import type { PdpProduct } from "./types";
import RelatedProductsCarousel from "./RelatedProductsCarousel";

/** "You may also like": other products from the same category (then the rest of the catalogue). */
export default async function RelatedProducts({ product }: { product: PdpProduct }) {
  const items = await relatedProducts({ id: product.id, slug: product.slug, category: product.category });
  if (!items.length) return null;
  return <RelatedProductsCarousel items={items} />;
}
