import type { PdpProduct } from "@/components/pdp/types";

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
      if (response.ok) return await response.json() as PdpProduct;
    } catch {}
  }
  return { ...demoPdpProduct, slug: slug || demoPdpProduct.slug };
}
