import type { MaterialStory, PdpProduct, StoryStyle } from "@/components/pdp/types";

export const demoPdpProduct: PdpProduct = {
  id: "stride-sophia", slug: "sophia", title: "Sophia", category: "Women's Boots", eyebrow: "Women's Holiday Favorites", price: 337, compareAtPrice: 449, rating: 5, reviewCount: 12,
  description: "Sophia pairs a sculpted western silhouette with hand-finished leather and a refined, all-day fit. Designed for the moments that become stories.", material: "Full-grain leather", badge: "New arrival",
  variants: [
    { id: "ivory", color: "Ivory", colorHex: "#e9dfcf", images: ["/editorial/holiday-products.png", "/editorial/holiday-lifestyle.png", "/editorial/western-hero.png", "/editorial/ranch-boots.png"], sizes: ["5.5","6","6.5","7","7.5","8","8.5","9","9.5","10","10.5","11"].map((value, index) => ({ value, stock: index === 1 || index === 7 ? 0 : 4 })) },
    { id: "espresso", color: "Espresso", colorHex: "#301711", images: ["/editorial/western-hero.png", "/editorial/ranch-boots.png", "/editorial/holiday-lifestyle.png"], sizes: ["5.5","6","6.5","7","7.5","8","8.5","9","9.5","10","10.5","11"].map((value) => ({ value, stock: 3 })) },
    { id: "oxblood", color: "Oxblood", colorHex: "#8d1213", images: ["/editorial/holiday-products.png", "/editorial/western-hero.png"], sizes: ["5.5","6","6.5","7","7.5","8","8.5","9","9.5","10","10.5","11"].map((value) => ({ value, stock: 2 })) },
  ],
  specifications: [["Toe shape", "Pointed toe"], ["Shaft height", "12 inches"], ["Upper material", "Full-grain leather"], ["Outsole", "Leather"], ["Heel height", "1.75 inches"], ["Construction", "Hand-welted"], ["Origin", "León, Mexico"]],
  reviews: [{ id: "r1", name: "Anonymous", rating: 5, date: "11/12/2026", body: "Beautiful leather, perfect shape, and comfortable straight from the box.", verified: true }, { id: "r2", name: "Taylor M.", rating: 5, date: "10/28/2026", body: "The finish is even better in person. These are already my favorite pair.", verified: true }],
};

export async function getPdpProduct(slug: string): Promise<PdpProduct> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (base) {
    try {
      const response = await fetch(`${base}/api/products/${encodeURIComponent(slug)}`, { cache: "no-store" });
      if (response.ok) return fromApiProduct(await response.json());
    } catch {}
  }
  return { ...demoPdpProduct, slug: slug || demoPdpProduct.slug };
}

const STORY_STYLES = ["gallery", "material"] as const;

function asStoryStyle(value: unknown): StoryStyle {
  return STORY_STYLES.includes(value as StoryStyle) ? (value as StoryStyle) : "gallery";
}

function asMaterialStory(value: unknown): MaterialStory | null {
  let raw = value;
  if (typeof raw === "string") { try { raw = JSON.parse(raw); } catch { return null; } }
  if (!raw || typeof raw !== "object") return null;
  const story = raw as Record<string, unknown>;
  const slides = Array.isArray(story.slides)
    ? story.slides
        .filter((slide): slide is Record<string, unknown> => !!slide && typeof slide === "object")
        .map((slide) => ({ heading: typeof slide.heading === "string" ? slide.heading : "", body: typeof slide.body === "string" ? slide.body : "" }))
        .filter((slide) => slide.body.trim())
    : [];
  const text = (key: string) => (typeof story[key] === "string" ? (story[key] as string).trim() : "");
  return { eyebrow: text("eyebrow"), title: text("title"), image: text("image"), slides };
}

const imagePath = (path: string) => (/^https?:\/\//.test(path) || path.startsWith("/") ? path : `/${path}`);

/** Fills any empty part of a product's material story with sensible defaults. */
export function resolveMaterialStory(product: PdpProduct) {
  const story = product.materialStory;
  return {
    eyebrow: story?.eyebrow || "The Material",
    title: story?.title || product.material,
    image: story?.image ? imagePath(story.image) : product.variants[0]?.images[0] || "/editorial/western-hero.png",
    slides: story?.slides?.length ? story.slides : [
      { body: `${product.material} keeps the hide's natural grain, markings and character intact, so every pair carries a look entirely its own from the very first wear.` },
      { heading: "Selected by hand", body: "Each hide is inspected by hand for strength, consistency and finish before it is cut, so only the best sections make it into your boots." },
      { heading: "Ages with you", body: "With every wear the leather softens, shapes itself to your foot and develops a rich patina that tells the story of everywhere you've been." },
      { heading: "Made to last", body: "Hand-welted construction and careful finishing mean these boots can be cared for, resoled and worn for years to come." },
    ],
  };
}

/** Maps a raw product from the API (Prisma shape) onto the product page shape, reusing demo content for fields the catalog doesn't store yet. */
function fromApiProduct(raw: any): PdpProduct {
  if (Array.isArray(raw?.variants)) return { ...raw, storyStyle: asStoryStyle(raw.storyStyle), materialStory: asMaterialStory(raw.materialStory) } as PdpProduct;
  const mainImage = raw.mainImage ? imagePath(String(raw.mainImage)) : demoPdpProduct.variants[0].images[0];
  const [firstVariant] = demoPdpProduct.variants;
  return {
    ...demoPdpProduct,
    id: String(raw.id),
    slug: String(raw.slug),
    title: String(raw.title),
    price: Number(raw.price) || 0,
    compareAtPrice: undefined,
    rating: Number(raw.rating) || demoPdpProduct.rating,
    description: raw.description || demoPdpProduct.description,
    category: raw.category?.name || demoPdpProduct.category,
    eyebrow: raw.category?.name || demoPdpProduct.eyebrow,
    variants: [{ ...firstVariant, images: [mainImage, ...firstVariant.images.filter((image) => image !== mainImage)] }],
    storyStyle: asStoryStyle(raw.storyStyle),
    materialStory: asMaterialStory(raw.materialStory),
  };
}
