import { demoShoes } from "./demo-shoes";

export const demoCollections = [
  { slug: "womens-cowboy-boots", title: "Women's Cowboy Boots", description: "Western boots designed for every road ahead.", image: "/editorial/holiday-lifestyle.png", productSlugs: ["sophia", "juniper-olive", "scarlet", "luna-bone", "desert-star", "everyday-boot"] },
  { slug: "mens-leather-boots", title: "Men's Leather Boots", description: "Hand-finished leather boots built for the long way home.", image: "/editorial/ranch-boots.png", productSlugs: ["rio-oxblood", "marlow", "sage", "frontier", "high-plains", "midnight"] },
  { slug: "alligator-boots", title: "Alligator Boots", description: "Distinctive texture, confident lines, and exceptional craftsmanship.", image: "/editorial/western-hero.png", productSlugs: ["sophia", "juniper-olive", "rio-oxblood", "marlow", "midnight"] },
] as const;

export function getDemoCollection(slug: string) { return demoCollections.find((collection) => collection.slug === slug); }
export function getCollectionProducts(slug: string) { const collection = getDemoCollection(slug); return collection ? demoShoes.filter((product) => collection.productSlugs.includes(product.slug as never)) : []; }
