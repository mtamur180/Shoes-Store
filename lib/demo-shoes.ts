const catalog = [
  ["sophia", "Sophia", 337, "holiday-products.png", 8, "Women's Boots", "Hand-finished ivory western boot with a sculpted, easy-wearing fit."],
  ["juniper-olive", "Juniper", 260, "holiday-products.png", 6, "Women's Boots", "Embossed olive leather with a confident low heel."],
  ["scarlet", "Scarlet", 199, "holiday-products.png", 5, "Women's Boots", "Polished red leather in a classic tall western shape."],
  ["luna-bone", "Luna", 220, "holiday-products.png", 9, "Women's Boots", "Soft bone leather, clean lines, and everyday comfort."],
  ["rio-oxblood", "Rio", 275, "western-hero.png", 4, "Men's Boots", "Oxblood leather boot made for long evenings and longer roads."],
  ["marlow", "Marlow", 235, "western-hero.png", 7, "Men's Boots", "An understated dark leather western boot with rich texture."],
  ["sage", "Sage", 240, "ranch-boots.png", 12, "Men's Boots", "Saddle-brown leather designed to get better with wear."],
  ["frontier", "The Frontier", 248, "western-hero.png", 10, "Men's Boots", "Espresso leather and durable hand-finished construction."],
  ["high-plains", "The High Plains", 228, "ranch-boots.png", 3, "Men's Boots", "Sun-worn tan leather with a ranch-ready stance."],
  ["midnight", "The Midnight", 258, "western-hero.png", 0, "Men's Boots", "Black cherry leather with a refined pointed toe."],
  ["desert-star", "The Desert Star", 238, "holiday-lifestyle.png", 14, "Women's Boots", "Saddle brown leather for everyday western styling."],
  ["everyday-boot", "Everyday Boot", 210, "holiday-lifestyle.png", 11, "Women's Boots", "A flexible leather boot that moves effortlessly from day to night."],
] as const;

export const demoShoes = catalog.map(([slug, title, price, image, inStock, category, description], index) => ({
  id: `demo-${index + 1}`,
  slug,
  title,
  price,
  mainImage: `editorial/${image}`,
  manufacturer: "LUMZAE",
  description,
  inStock,
  rating: 5,
  category: { name: category },
  collectionSlug: category === "Women's Boots" ? "womens-cowboy-boots" : "mens-leather-boots",
}));
