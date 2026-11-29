import type { MetadataRoute } from "next";
import { demoCollections } from "@/lib/demo-collections";
import { demoShoes } from "@/lib/demo-shoes";
export default function sitemap(): MetadataRoute.Sitemap { const base = process.env.NEXT_PUBLIC_SITE_URL || "https://yourdomain.com"; const now = new Date(); return [{ url: base, lastModified: now }, ...demoCollections.map((collection) => ({ url: `${base}/collections/${collection.slug}`, lastModified: now })), ...demoShoes.map((product) => ({ url: `${base}/products/${product.slug}`, lastModified: now }))]; }
