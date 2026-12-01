// Storefront catalogue: reads products, collections and reviews straight from the database.
// While the database has no published products yet, the demo catalogue is used instead so the
// shop is never empty.
import { cache } from "react";
import prisma from "@/utils/db";
import { slugify } from "@/lib/admin-api";
import { demoShoes } from "@/lib/demo-shoes";
import { demoCollections } from "@/lib/demo-collections";
import { demoPdpProduct } from "@/lib/pdp";
import { productImageUrl, toProductCardData, type ProductCardData } from "@/lib/product-card";
import type { MaterialStory, PdpProduct, StoryStyle } from "@/components/pdp/types";

export type SortKey = "defaultSort" | "newest" | "titleAsc" | "titleDesc" | "lowPrice" | "highPrice";

const productInclude = {
  category: { select: { name: true, slug: true, parent: { select: { slug: true } } } },
  variants: { orderBy: { sortOrder: "asc" as const }, include: { sizes: { orderBy: { sortOrder: "asc" as const } } } },
  reviews: { where: { status: "approved" }, select: { rating: true } },
};

type DbProduct = Awaited<ReturnType<typeof loadPublishedProducts>>[number];

const loadPublishedProducts = cache(async () =>
  prisma.product.findMany({ where: { isPublished: true }, include: productInclude, orderBy: { createdAt: "desc" } }),
);

/** True once at least one product is published (then demo data is no longer shown). */
export const hasRealCatalog = cache(async () => {
  try {
    return (await prisma.product.count({ where: { isPublished: true } })) > 0;
  } catch (error) {
    console.error("Catalog unavailable, showing demo products:", error);
    return false;
  }
});

const imagesOf = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && !!v).map(productImageUrl) : []);

function stockOf(product: DbProduct) {
  const sizes = product.variants.flatMap((variant) => variant.sizes);
  return sizes.length ? sizes.reduce((sum, size) => sum + size.stock, 0) : product.inStock;
}

function ratingOf(product: { reviews: { rating: number }[] }) {
  if (!product.reviews.length) return { rating: 0, count: 0 };
  return { rating: product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length, count: product.reviews.length };
}

export function toCard(product: DbProduct): ProductCardData {
  const firstImage = product.variants.map((v) => imagesOf(v.images)[0]).find(Boolean) || productImageUrl(product.mainImage);
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? undefined,
    image: firstImage,
    subtitle: product.material || product.category?.name || "",
    rating: ratingOf(product).rating,
    inStock: stockOf(product),
    hasSizes: product.variants.some((v) => v.sizes.length > 0),
  };
}

function sortCards<T extends { title: string; price: number }>(items: T[], sort: SortKey) {
  const sorted = [...items];
  if (sort === "titleAsc") sorted.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "titleDesc") sorted.sort((a, b) => b.title.localeCompare(a.title));
  if (sort === "lowPrice") sorted.sort((a, b) => a.price - b.price);
  if (sort === "highPrice") sorted.sort((a, b) => b.price - a.price);
  return sorted; // defaultSort/newest: newest first (DB order)
}

export type ListOptions = {
  category?: string; // category slug, e.g. "mens-boots"
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  outOfStock?: boolean;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
};

/** Products for the shop grid, with filters, sorting and pagination. */
export async function listProducts(options: ListOptions = {}) {
  const { category, maxPrice = Infinity, minRating = 0, inStock = true, outOfStock = true, sort = "defaultSort", page = 1, pageSize = 12 } = options;
  let cards: ProductCardData[];
  let categoryName = "";

  if (await hasRealCatalog()) {
    let products = await loadPublishedProducts();
    if (category) {
      products = products.filter((p) => p.category && (p.category.slug === category || p.category.parent?.slug === category || slugify(p.category.name) === category));
      categoryName = products[0]?.category?.name ?? "";
    }
    cards = products.map(toCard);
  } else {
    const demo = category ? demoShoes.filter((s) => slugify(s.category.name) === category || s.collectionSlug === category) : demoShoes;
    categoryName = demo[0]?.category.name ?? "";
    cards = demo.map(toProductCardData);
  }

  cards = cards.filter((c) => c.price <= maxPrice && (minRating === 0 || c.rating >= minRating) && ((inStock && c.inStock > 0) || (outOfStock && c.inStock <= 0)));
  const sorted = sortCards(cards, sort);
  const start = (page - 1) * pageSize;
  return { items: sorted.slice(start, start + pageSize), total: sorted.length, hasNext: start + pageSize < sorted.length, categoryName };
}

export async function searchProducts(query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  if (await hasRealCatalog()) {
    const products = await loadPublishedProducts();
    return products
      .filter((p) => [p.title, p.description, p.material ?? "", p.category?.name ?? "", ...p.variants.map((v) => v.color)].some((t) => t.toLowerCase().includes(needle)))
      .map(toCard);
  }
  return demoShoes.filter((s) => [s.title, s.description, s.category.name].some((t) => t.toLowerCase().includes(needle))).map(toProductCardData);
}

export async function newestProducts(count = 8) {
  return (await listProducts({ sort: "newest", pageSize: count })).items;
}

/** Same-category products for "You may also like". */
export async function relatedProducts(product: { id: string; slug: string; category: string }, count = 8) {
  if (await hasRealCatalog()) {
    const products = await loadPublishedProducts();
    const same = products.filter((p) => p.id !== product.id && p.category?.name === product.category);
    const rest = products.filter((p) => p.id !== product.id && p.category?.name !== product.category);
    return [...same, ...rest].slice(0, count).map(toCard).filter((c) => c.inStock > 0 || same.length < 2);
  }
  const demoMatch = demoShoes.find((s) => s.slug === product.slug);
  const categoryName = demoMatch?.category.name ?? product.category;
  return demoShoes.filter((s) => s.slug !== product.slug && s.category.name === categoryName).slice(0, count).map(toProductCardData);
}

function asStoryStyle(value: unknown): StoryStyle {
  return value === "material" ? "material" : "gallery";
}

function asMaterialStory(value: unknown): MaterialStory | null {
  if (!value || typeof value !== "object") return null;
  const story = value as Record<string, unknown>;
  const slides = Array.isArray(story.slides)
    ? story.slides.filter((s): s is Record<string, unknown> => !!s && typeof s === "object").map((s) => ({ heading: String(s.heading ?? ""), body: String(s.body ?? "") })).filter((s) => s.body.trim())
    : [];
  return { eyebrow: String(story.eyebrow ?? ""), title: String(story.title ?? ""), image: String(story.image ?? ""), slides };
}

/** Full product page data, or null when the product doesn't exist / isn't published. */
export async function getProductPage(slugOrId: string): Promise<PdpProduct | null> {
  if (!(await hasRealCatalog())) {
    const demo = demoShoes.find((s) => s.slug === slugOrId);
    return { ...demoPdpProduct, slug: slugOrId, ...(demo ? { title: demo.title, price: demo.price, category: demo.category.name, description: demo.description } : {}) };
  }
  const product = await prisma.product.findFirst({
    where: { isPublished: true, OR: [{ slug: slugOrId }, { id: slugOrId }] },
    include: {
      category: { select: { name: true } },
      variants: { orderBy: { sortOrder: "asc" }, include: { sizes: { orderBy: { sortOrder: "asc" } } } },
      reviews: { where: { status: "approved" }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!product) return null;

  const { rating, count } = ratingOf(product);
  const fallbackImages = [productImageUrl(product.mainImage)];
  const variants = product.variants.length
    ? product.variants.map((v) => ({
        id: v.id,
        color: v.color,
        colorHex: v.colorHex,
        images: imagesOf(v.images).length ? imagesOf(v.images) : fallbackImages,
        sizes: v.sizes.map((s) => ({ id: s.id, value: s.size, stock: s.stock })),
      }))
    : [{ id: "default", color: "Default", colorHex: "#2C1A0E", images: fallbackImages, sizes: [] }];

  const specs = Array.isArray(product.specs)
    ? (product.specs as unknown[]).filter((row): row is [string, string] => Array.isArray(row) && row.length === 2).map(([a, b]) => [String(a), String(b)] as [string, string])
    : [];

  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    category: product.category?.name ?? "",
    eyebrow: product.category?.name ?? "",
    price: product.price,
    compareAtPrice: product.compareAtPrice ?? undefined,
    rating,
    reviewCount: count,
    description: product.description,
    material: product.material ?? "",
    badge: product.badge ?? "",
    variants,
    specifications: specs,
    reviews: product.reviews.map((r) => ({ id: r.id, name: r.name, rating: r.rating, date: r.createdAt.toLocaleDateString("en-US"), body: r.title ? `${r.title} — ${r.body}` : r.body, verified: false })),
    storyStyle: asStoryStyle(product.storyStyle),
    materialStory: asMaterialStory(product.materialStory),
  };
}

export type StoreCollection = { slug: string; title: string; eyebrow: string; description: string; image: string };

/** Collections for the menu / "World of LUMZAE" (DB first, demo fallback). */
export const listCollections = cache(async (filter: "menu" | "featured" | "all" = "all"): Promise<StoreCollection[]> => {
  try {
    const rows = await prisma.collection.findMany({
      where: filter === "menu" ? { showInMenu: true } : filter === "featured" ? { featured: true } : undefined,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    if (rows.length || (await prisma.collection.count()) > 0) {
      return rows.map((c) => ({ slug: c.slug, title: c.title, eyebrow: c.eyebrow, description: c.description, image: c.image ? productImageUrl(c.image) : "/editorial/western-hero.png" }));
    }
  } catch (error) {
    console.error("Collections unavailable:", error);
  }
  return demoCollections.map((c) => ({ slug: c.slug, title: c.title, eyebrow: "Collection", description: c.description, image: c.image }));
});

/** One collection with its products, or null. */
export async function getCollection(slug: string) {
  const row = await prisma.collection.findUnique({
    where: { slug },
    include: { products: { orderBy: { sortOrder: "asc" }, include: { product: { include: productInclude } } } },
  }).catch(() => null);
  if (row) {
    return {
      slug: row.slug, title: row.title, eyebrow: row.eyebrow, description: row.description,
      image: row.image ? productImageUrl(row.image) : "/editorial/western-hero.png",
      products: row.products.map((cp) => cp.product).filter((p) => p.isPublished).map(toCard),
    };
  }
  const demo = demoCollections.find((c) => c.slug === slug);
  if (!demo || (await hasRealCatalog())) return null;
  return {
    slug: demo.slug, title: demo.title, eyebrow: "Collection", description: demo.description, image: demo.image,
    products: demoShoes.filter((s) => (demo.productSlugs as readonly string[]).includes(s.slug)).map(toProductCardData),
  };
}

/** All published product slugs (sitemap). */
export async function allProductSlugs() {
  if (!(await hasRealCatalog())) return demoShoes.map((s) => s.slug);
  return (await loadPublishedProducts()).map((p) => p.slug);
}

// ---------------- Categories (Men / Women → subcategories) ----------------

export type MenuCategory = { slug: string; name: string; image: string; children: { slug: string; name: string }[] };

const shortName = (name: string, parentName?: string) => (parentName ? name.replace(new RegExp(`^${parentName}'s\\s+`, "i"), "") : name);


/** Built-in menu used when the database has no categories or can't be reached. */
const SUBS: [string, string, string][] = [["Sneakers", "new-sneakers-men", "new-sneakers-women"], ["Formal", "men-formal-shoes", "women-formal-shoes"], ["Moccs", "moccs-men", "moccs-women"], ["Boots", "boots-men", "boots-women"], ["Casual", "casual-men", "casual-women"], ["Chappal", "men-chappal", "women-chappal"], ["Sandal", "men-sandal", "women-sandal"], ["Peshawari", "peshawari", "peshawari-women"]];
const DEFAULT_TREE: MenuCategory[] = [
  { slug: "men", name: "Men", image: "", children: SUBS.map(([name, slug]) => ({ slug, name })) },
  { slug: "women", name: "Women", image: "", children: SUBS.map(([name, , slug]) => ({ slug, name })) },
];

/** Top-level categories with their subcategories, for the header and menu. */
export const getCategoryTree = cache(async (): Promise<MenuCategory[]> => {
  try {
    const parents = await prisma.category.findMany({
      where: { parentId: null, slug: { not: null } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { children: { where: { slug: { not: null } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
    });
    if (!parents.length) return DEFAULT_TREE;
    return parents.map((p) => ({
      slug: p.slug!, name: p.name, image: p.image ? productImageUrl(p.image) : "",
      children: p.children.map((c) => ({ slug: c.slug!, name: shortName(c.name, p.name) })),
    }));
  } catch (error) {
    console.error("Category tree unavailable:", error);
    return DEFAULT_TREE;
  }
});

/** A category page: the category, its subcategories (or siblings) and all products in it and below it. */
export async function getCategoryPage(slug: string) {
  const category = await prisma.category.findFirst({
    where: { slug },
    include: { parent: true, children: { where: { slug: { not: null } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
  }).catch(() => null);
  if (!category) {
    // Built-in departments still get a page (empty until products are added)
    const parent = DEFAULT_TREE.find((d) => d.slug === slug);
    const owner = parent ?? DEFAULT_TREE.find((d) => d.children.some((c) => c.slug === slug));
    if (!owner) return null;
    const child = owner.children.find((c) => c.slug === slug);
    return {
      slug, title: child ? `${owner.name}'s ${child.name}` : owner.name, shortTitle: child?.name ?? owner.name, description: "", image: "",
      parent: child ? { slug: owner.slug, name: owner.name } : null,
      links: owner.children.map((c) => ({ slug: c.slug, name: c.name, active: c.slug === slug })),
      products: [] as ProductCardData[],
    };
  }
  const ids = [category.id, ...category.children.map((c) => c.id)];
  const siblings = category.parent
    ? await prisma.category.findMany({ where: { parentId: category.parentId, slug: { not: null } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] })
    : [];
  const products = (await loadPublishedProducts()).filter((p) => ids.includes(p.categoryId)).map(toCard);
  const parentName = category.parent?.name;
  return {
    slug: category.slug!,
    title: parentName ? `${parentName}'s ${shortName(category.name, parentName)}` : category.name,
    shortTitle: shortName(category.name, parentName),
    description: category.description,
    image: category.image ? productImageUrl(category.image) : "",
    parent: category.parent?.slug ? { slug: category.parent.slug, name: category.parent.name } : null,
    // Chips under the title: a parent shows its subcategories, a subcategory shows its siblings
    links: (category.parent ? siblings : category.children).map((c) => ({ slug: c.slug!, name: shortName(c.name, parentName ?? category.name), active: c.id === category.id })),
    products,
  };
}

/** Everything on sale (old price higher than price), biggest discount first. */
export async function saleProducts() {
  const cards = (await hasRealCatalog())
    ? (await loadPublishedProducts()).map(toCard)
    : demoShoes.map(toProductCardData);
  const discount = (c: ProductCardData) => (c.compareAtPrice && c.compareAtPrice > c.price ? (c.compareAtPrice - c.price) / c.compareAtPrice : 0);
  return cards.filter((c) => discount(c) > 0).sort((a, b) => discount(b) - discount(a) || b.compareAtPrice! - b.price - (a.compareAtPrice! - a.price));
}
