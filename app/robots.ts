import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots { const base = process.env.NEXT_PUBLIC_SITE_URL || "https://yourdomain.com"; return { rules: { userAgent: "*", allow: ["/collections/", "/products/"], disallow: ["/cart", "/checkout", "/account", "/api", "/*?*sort=", "/*?*size=", "/*?*color="] }, sitemap: `${base}/sitemap.xml` }; }
