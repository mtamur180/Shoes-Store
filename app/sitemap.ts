import type { MetadataRoute } from "next";
import { allProductSlugs, listCollections } from "@/lib/catalog";
import { STORE } from "@/lib/store-config";

export const dynamic = "force-dynamic";

const PAGES = ["", "/shop", "/new-arrivals", "/about", "/contact", "/faq", "/shipping-returns", "/size-guide", "/track-order", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = STORE.siteUrl.replace(/\/$/, "");
  const now = new Date();
  const [slugs, collections] = await Promise.all([allProductSlugs(), listCollections("all")]);
  return [
    ...PAGES.map((path) => ({ url: `${base}${path}`, lastModified: now })),
    ...collections.map((c) => ({ url: `${base}/collections/${c.slug}`, lastModified: now })),
    ...slugs.map((slug) => ({ url: `${base}/product/${slug}`, lastModified: now })),
  ];
}
