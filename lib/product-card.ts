/** Shared shape + mapper for product cards (shop, search, related products). Safe to import on the server. */
export type ProductCardData = {
  id: string;
  slug: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  subtitle: string;
  rating: number;
  inStock: number;
  /** True when the shopper must pick a size on the product page */
  hasSizes?: boolean;
  /** Badge set in admin (overrides the automatic one) */
  badge?: string;
};

export function productImageUrl(path?: string | null): string {
  if (!path) return "/editorial/holiday-products.png";
  return /^https?:\/\//.test(path) || path.startsWith("/") ? path : `/${path}`;
}

function categoryName(category: unknown): string {
  if (typeof category === "string") return category;
  if (category && typeof category === "object" && "name" in category) return String((category as { name: unknown }).name ?? "");
  return "";
}

/** Maps a product from the API (Prisma shape) or the demo catalog to card data. */
export function toProductCardData(product: any): ProductCardData {
  return {
    id: String(product.id),
    slug: String(product.slug),
    title: String(product.title),
    price: Number(product.price) || 0,
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : undefined,
    image: productImageUrl(product.mainImage ?? product.image),
    subtitle: categoryName(product.category),
    rating: Number(product.rating) || 0,
    inStock: Number(product.inStock ?? 1),
  };
}
