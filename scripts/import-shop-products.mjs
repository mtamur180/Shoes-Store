// Imports the shop's own stock (from "Shoes Photo") as DRAFT products.
//   node --env-file=.env scripts/import-shop-products.mjs
// - Photos are cleaned (brightened, compressed) into public/products/ so they ship with the site.
// - Products are drafts with price 0: set price + stock in Admin → Products, then publish.
// - Safe to re-run: products with the same URL name are skipped.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const SRC = "tmp/hires";
const OUT = "public/products";
const MEN = ["39", "40", "41", "42", "43", "44", "45"];
const WOMEN = ["36", "37", "38", "39", "40", "41"];
const BPAIR = "B pair (first-copy) quality at a discounted price.";

/** [title, slug, category slug, material, sizes, description, specs, variants: [colour, hex, photo numbers]] */
const PRODUCTS = [
  // ---------- Men's sneakers / runners ----------
  ["Cloud Knit Runner", "cloud-knit-runner", "new-sneakers-men", "Engineered knit", MEN,
    `A lightweight everyday runner with a breathable engineered-knit upper and a sculpted, pod-style cushioned sole that softens every step. The padded collar and lace-up fit keep your foot secure on long walks, gym days and travel. ${BPAIR}`,
    [["Upper", "Breathable engineered knit"], ["Sole", "Cushioned EVA with pod-style grip"], ["Closure", "Lace-up"], ["Best for", "Walking, travel, everyday wear"]],
    [["Charcoal", "#3A3D42", [5497, 5500]], ["Navy", "#1F2A44", [5498]], ["Taupe", "#8A7A66", [5499]], ["Olive", "#6B6A4C", [5501]], ["Grey", "#7D8288", [5506]], ["Navy Blue", "#22345C", [5507, 5508]], ["Black", "#1C1C1C", [5509]]]],
  ["Running Knit Trainer", "running-knit-trainer", "new-sneakers-men", "Mesh knit", MEN,
    `A sporty knit trainer with a bold printed side graphic, a cushioned midsole and a flexible grip outsole. Light enough for daily runs, comfortable enough to wear all day. ${BPAIR}`,
    [["Upper", "Mesh knit"], ["Sole", "Cushioned rubber"], ["Closure", "Lace-up"]],
    [["Grey", "#6E7276", [5503]], ["Black", "#151515", [5505]]]],
  ["Striped Knit Runner", "striped-knit-runner", "new-sneakers-men", "Knit", MEN,
    `Clean navy knit with tonal side stripes on a chunky cushioned sole — an easy match for jeans, chinos and joggers. ${BPAIR}`,
    [["Upper", "Knit"], ["Sole", "Cushioned EVA"], ["Closure", "Lace-up"]],
    [["Navy", "#1E2740", [5502]]]],
  ["Lightweight Road Runner", "lightweight-road-runner", "new-sneakers-men", "Knit mesh", MEN,
    `A light, springy road runner with a striped knit upper and a thick rocker-style sole made for mileage and all-day standing. ${BPAIR}`,
    [["Upper", "Knit mesh"], ["Sole", "Thick cushioned rocker sole"], ["Closure", "Lace-up"], ["Best for", "Running, gym, long days on your feet"]],
    [["Black / Grey", "#2A2A2A", [5534]], ["Grey / White", "#B9BCBF", [5535]], ["Black / Yellow", "#232323", [5536]]]],
  ["Knit Lace Sneaker", "knit-lace-sneaker", "new-sneakers-men", "Ribbed knit", MEN,
    `Ribbed navy knit, a contrast white sole and a leather-look pull tab give this lace-up sneaker a sharp, sporty look. ${BPAIR}`,
    [["Upper", "Ribbed knit"], ["Sole", "Lightweight white EVA"], ["Closure", "Lace-up"]],
    [["Navy", "#26365E", [5549]]]],

  // ---------- Men's casual ----------
  ["Knit Slip-On Walker", "knit-slip-on-walker", "casual-men", "Stretch knit", MEN,
    `A true slip-on: stretch-knit upper, a heel pull tab and a deeply cushioned wave sole that makes it perfect for walking, travel and everyday errands. No laces, no fuss. ${BPAIR}`,
    [["Upper", "Stretch knit"], ["Sole", "Cushioned wave sole"], ["Closure", "Slip-on with heel tab"], ["Best for", "Walking, travel, all-day comfort"]],
    [["Navy", "#1F2B4A", [5524, 5531]], ["Charcoal", "#33363B", [5525]], ["Beige", "#CDBB9C", [5526, 5529]], ["Olive", "#4D4A3E", [5527]], ["Brown", "#4A3A2E", [5528]], ["Maroon", "#4A2525", [5530]]]],
  ["Mesh Slip-On Comfort", "mesh-slip-on-comfort", "casual-men", "Mesh with leather-look trim", MEN,
    `Breathable mesh with leather-look side panels and a soft, grippy sole — a smart-casual slip-on that works from the office to the weekend. ${BPAIR}`,
    [["Upper", "Mesh with synthetic trim"], ["Sole", "Rubber grip"], ["Closure", "Slip-on"]],
    [["Black", "#151515", [5522]], ["Charcoal", "#3B3D40", [5523]]]],
  ["Comfort Strap Slip-On", "comfort-strap-slip-on", "casual-men", "Neoprene-feel textile", MEN,
    `A soft textile slip-on with a wide comfort strap across the instep and a sturdy cupsole — relaxed, supportive and easy to wear all day. ${BPAIR}`,
    [["Upper", "Soft textile"], ["Sole", "Rubber cupsole"], ["Closure", "Slip-on with strap"]],
    [["Brown", "#5A3A2C", [5532]], ["Navy", "#1E2A4A", [5533]]]],
  ["Ribbed Sock Slip-On", "ribbed-sock-slip-on", "casual-men", "Ribbed stretch knit", MEN,
    `Sock-like ribbed knit hugs your foot while the lightweight sole keeps every step soft. Pull on and go. ${BPAIR}`,
    [["Upper", "Ribbed stretch knit"], ["Sole", "Lightweight EVA"], ["Closure", "Slip-on"]],
    [["Navy", "#2A3550", [5537, 5542]], ["Beige", "#CBBFA6", [5538, 5541]], ["Blue", "#2E4A7A", [5539]], ["Olive Grey", "#6E7060", [5540, 5544]], ["Black", "#202020", [5543]], ["Grey / Navy", "#5A6070", [5545, 5546]]]],
  ["Suede Mesh Court Sneaker", "suede-mesh-court-sneaker", "casual-men", "Suede & mesh", MEN,
    `Soft suede overlays and breathable mesh on a cushioned white cupsole — a classic court sneaker with a lightweight, everyday feel.`,
    [["Upper", "Suede with mesh panels"], ["Sole", "White rubber cupsole"], ["Closure", "Lace-up"]],
    [["Khaki", "#8C7F64", [5486]], ["Grey", "#9A968E", [5489]], ["Tan", "#9C6B3E", [5488]]]],
  ["Suede Lace-Up Sneaker", "suede-lace-up-sneaker", "casual-men", "Suede & canvas", MEN,
    `Black suede and canvas with contrast white laces and stitching on a chunky white sole.`,
    [["Upper", "Suede with canvas"], ["Sole", "Rubber"], ["Closure", "Lace-up"]],
    [["Black", "#1B1B1B", [5487]]]],
  ["Chevron Suede Trainer", "chevron-suede-trainer", "casual-men", "Suede & mesh", MEN,
    `A retro-inspired suede trainer with chevron side detailing, breathable mesh and a gum-style grip sole.`,
    [["Upper", "Suede with mesh"], ["Sole", "Gum-style rubber"], ["Closure", "Lace-up"]],
    [["Caramel", "#A8783F", [5490]], ["Olive Brown", "#7C6A3E", [5491]], ["Stone", "#A49A8A", [5551, 5553, 5571, 5577]]]],
  ["Retro Stripe Trainer", "retro-stripe-trainer", "casual-men", "Suede & mesh", MEN,
    `Bold side stripes, suede overlays and a gum sole give this trainer an easy vintage feel.`,
    [["Upper", "Suede with mesh"], ["Sole", "Gum rubber"], ["Closure", "Lace-up"]],
    [["Olive", "#7A7550", [5492]], ["Grey / Red", "#C5C6C3", [5495]], ["Sand", "#C3AE8A", [5496]]]],
  ["Classic White Court Sneaker", "classic-white-court-sneaker", "casual-men", "Synthetic leather", MEN,
    `A clean, perforated white court sneaker that goes with everything — the most versatile pair in your rotation.`,
    [["Upper", "Synthetic leather, perforated"], ["Sole", "White rubber"], ["Closure", "Lace-up"]],
    [["White", "#F1F1EE", [5493, 5568]]]],
  ["Panel Leather-Look Sneaker", "panel-leather-look-sneaker", "casual-men", "Synthetic leather & suede", MEN,
    `Layered panels in contrasting textures on a lightweight cupsole — sporty, smart and comfortable.`,
    [["Upper", "Synthetic leather with suede panels"], ["Sole", "Lightweight rubber"], ["Closure", "Lace-up"]],
    [["Black / Grey", "#222", [5494]], ["Blue", "#5B7A9A", [5556, 5561]], ["Grey / Denim", "#6E7E8E", [5558, 5560]], ["Brown", "#5A4638", [5559]], ["Navy / White", "#26324D", [5557]], ["Charcoal", "#3F4144", [5552]]]],
  ["Casual Trainer Collection", "casual-trainer-collection", "casual-men", "Mixed materials", MEN,
    `Everyday casual trainers in mixed suede, mesh and leather-look finishes, built on comfortable cushioned soles.`,
    [["Sole", "Cushioned rubber"], ["Closure", "Lace-up"]],
    [["Grey / White", "#5D5F62", [5550]], ["Black / Red", "#1E1E1E", [5562]], ["White Sport", "#EDEDE8", [5563]], ["Beige", "#BDB49C", [5567]], ["Black Suede", "#1F2226", [5569]], ["Navy", "#2A3448", [5570]], ["Light Grey", "#B9B6AC", [5572]], ["Black / Grey", "#2B2D30", [5573]], ["Tan Sport", "#A98A62", [5575, 5576]]]],

  // ---------- Men's boots ----------
  ["Chelsea Ankle Boot", "chelsea-ankle-boot", "boots-men", "Leather-look upper", MEN,
    `A sleek Chelsea boot with elastic side panels, a smooth leather-look finish and a low stacked heel — dresses up jeans and suits alike.`,
    [["Upper", "Smooth leather-look"], ["Sole", "Rubber with stacked heel"], ["Closure", "Pull-on, elastic gussets"]],
    [["Black", "#151515", [5519]], ["Brown", "#5A2E22", [5520]]]],
  ["Zip Ankle Boot", "zip-ankle-boot", "boots-men", "Leather-look upper", MEN,
    `A clean ankle boot with a side zip for easy on and off and a cushioned, grippy sole.`,
    [["Upper", "Leather-look"], ["Closure", "Side zip"], ["Sole", "Rubber"]],
    [["Dark Brown", "#3C2E26", [5548]]]],
  ["Sport Hi-Top", "sport-hi-top", "boots-men", "Synthetic leather", MEN,
    `A padded hi-top with a supportive collar and rugged sole — street style with extra ankle support.`,
    [["Upper", "Synthetic leather"], ["Closure", "Lace-up"], ["Sole", "Rubber"]],
    [["Black", "#1D1D1D", [5554]], ["Brown", "#4A3426", [5555, 5564]], ["Brown Trail", "#6B5338", [5574]]]],

  // ---------- Men's formal ----------
  ["Horsebit Loafer", "horsebit-loafer", "men-formal-shoes", "Textured leather-look", MEN,
    `A refined slip-on loafer with a polished metal horsebit, textured finish and a slim sole — an easy upgrade for office and occasions.`,
    [["Upper", "Textured leather-look"], ["Detail", "Metal horsebit"], ["Closure", "Slip-on"]],
    [["Brown", "#4B2E22", [5515, 5518]], ["Black", "#1B1B1B", [5516]], ["Tan", "#7A4E2E", [5517]]]],
  ["Penny Loafer", "penny-loafer", "men-formal-shoes", "Pebbled leather-look", MEN,
    `A classic black penny loafer with a pebbled finish and a comfortable sole — timeless with trousers or chinos.`,
    [["Upper", "Pebbled leather-look"], ["Closure", "Slip-on"]],
    [["Black", "#151515", [5514]]]],
  ["Burgundy Buckle Loafer", "burgundy-buckle-loafer", "men-formal-shoes", "Polished leather-look", MEN,
    `A statement loafer in rich burgundy with a gold-tone buckle and contrast welt — made for weddings and evenings out.`,
    [["Upper", "Polished leather-look"], ["Detail", "Gold-tone buckle"], ["Closure", "Slip-on"]],
    [["Burgundy", "#5C1F24", [5521]]]],
  ["Lace-Up Derby", "lace-up-derby", "men-formal-shoes", "Leather-look", MEN,
    `A versatile lace-up derby with a rounded toe and cushioned sole — smart enough for work, comfortable enough for long days.`,
    [["Upper", "Leather-look"], ["Closure", "Lace-up"]],
    [["Brown", "#7A5838", [5566]]]],
  ["Buckle Monk Shoe", "buckle-monk-shoe", "men-formal-shoes", "Leather-look", MEN,
    `A modern monk-style shoe with a side buckle strap and brogue detailing in warm brown.`,
    [["Upper", "Leather-look"], ["Closure", "Buckle strap"]],
    [["Brown", "#7A4A2A", [5547]]]],

  // ---------- Men's moccs ----------
  ["Stitched Boat Moccasin", "stitched-boat-moccasin", "moccs-men", "Nubuck-look", MEN,
    `Hand-stitched moc-toe detailing, a metal accent and a flexible sole make this boat-style moccasin a relaxed weekend favourite.`,
    [["Upper", "Nubuck-look"], ["Closure", "Slip-on"], ["Sole", "Flexible rubber"]],
    [["Brown", "#4A3528", [5511]], ["Black", "#1C1F26", [5512]]]],
  ["Suede-Look Slip-On", "suede-look-slip-on", "moccs-men", "Suede-look", MEN,
    `A soft, sand-coloured slip-on with elastic sides and a cushioned sole — smart-casual comfort for every day.`,
    [["Upper", "Suede-look"], ["Closure", "Slip-on, elastic sides"]],
    [["Sand", "#C9B08E", [5510, 5513]]]],
  ["Leather Moccasin", "leather-moccasin", "moccs-men", "Pebbled leather-look", MEN,
    `A classic tan moccasin with a moc-toe seam and soft, flexible construction.`,
    [["Upper", "Pebbled leather-look"], ["Closure", "Slip-on"]],
    [["Tan", "#A0784C", [5565]]]],

  // ---------- Women's chappal ----------
  ["Embroidered Chappal", "embroidered-chappal", "women-chappal", "Embroidered synthetic", WOMEN,
    `A graceful thong chappal with floral embroidery on a cushioned footbed — perfect with everyday and festive outfits.`,
    [["Upper", "Embroidered synthetic"], ["Footbed", "Cushioned"], ["Style", "Thong"]],
    [["Maroon", "#5A1E24", [5578, 5581]], ["Brown", "#6A2E22", [5579]]]],
  ["Perforated Comfort Chappal", "perforated-comfort-chappal", "women-chappal", "Synthetic with perforated trim", WOMEN,
    `Perforated brogue-style trim and a contoured, cushioned footbed make this thong chappal comfortable from morning to night.`,
    [["Upper", "Synthetic, perforated trim"], ["Footbed", "Contoured & cushioned"], ["Style", "Thong"]],
    [["Beige / Black", "#CDB99A", [5580, 5590]], ["Red", "#B3262E", [5591]]]],
  ["Embellished Chappal", "embellished-chappal", "women-chappal", "Embellished textile", WOMEN,
    `A sparkling thong chappal with beaded and sequinned straps on a soft footbed — made for celebrations.`,
    [["Upper", "Beaded / sequinned textile"], ["Footbed", "Cushioned"], ["Style", "Thong"]],
    [["Black", "#151515", [5585]], ["Red", "#A3242C", [5586]]]],
  ["Printed Chappal", "printed-chappal", "women-chappal", "Printed synthetic", WOMEN,
    `A light, colourful printed chappal with a cushioned footbed for easy everyday wear.`,
    [["Upper", "Printed synthetic"], ["Style", "Thong"]],
    [["Floral Pink", "#B03A55", [5583]], ["Multicolour", "#6A6AB0", [5587]]]],
  ["Metallic Thong Chappal", "metallic-thong-chappal", "women-chappal", "Metallic synthetic", WOMEN,
    `A soft metallic thong with a textured strap and contoured footbed.`,
    [["Upper", "Metallic synthetic"], ["Style", "Thong"]],
    [["Gold", "#B8A27A", [5588]]]],

  // ---------- Women's sandal ----------
  ["Double Strap Slide", "double-strap-slide", "women-sandal", "Synthetic", WOMEN,
    `A sporty two-strap slide with an adjustable fit and a grippy, cushioned sole.`,
    [["Upper", "Synthetic"], ["Style", "Slide"]],
    [["Blue Grey", "#6B7490", [5582]]]],
  ["Studded Slide", "studded-slide", "women-sandal", "Studded textile", WOMEN,
    `A statement slide covered in sparkling studs on a soft, cushioned footbed.`,
    [["Upper", "Studded textile"], ["Style", "Slide"]],
    [["Red", "#A8242C", [5584]]]],
  ["Cross Strap Sandal", "cross-strap-sandal", "women-sandal", "Embossed synthetic", WOMEN,
    `Elegant cross straps with a subtle embossed pattern on a contoured footbed — easy, comfortable and refined.`,
    [["Upper", "Embossed synthetic"], ["Style", "Cross strap"]],
    [["Champagne", "#C8B898", [5589]]]],
];

async function processPhoto(num, slug, index) {
  const src = path.join(SRC, `IMG_${num}.jpg`);
  if (!fs.existsSync(src)) throw new Error(`Missing photo IMG_${num}`);
  const name = `${slug}-${index + 1}.webp`;
  await sharp(src).rotate().modulate({ brightness: 1.06, saturation: 1.04 }).sharpen({ sigma: 0.6 })
    .resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT, name));
  return `/products/${name}`;
}

fs.mkdirSync(OUT, { recursive: true });
const categories = await prisma.category.findMany();
let created = 0, skipped = 0, photos = 0;
for (const [title, slug, catSlug, material, sizes, description, specs, variants] of PRODUCTS) {
  if (await prisma.product.findFirst({ where: { slug } })) { skipped++; continue; }
  const category = categories.find((c) => c.slug === catSlug);
  if (!category) throw new Error(`Category ${catSlug} not found — run scripts/seed-categories.mjs first`);
  const builtVariants = [];
  for (const [vi, [color, hex, nums]] of variants.entries()) {
    const images = [];
    for (const [i, n] of nums.entries()) { images.push(await processPhoto(n, `${slug}-${vi + 1}`, i)); photos++; }
    builtVariants.push({ color, colorHex: hex, images, sortOrder: vi, sizes: { create: sizes.map((size, si) => ({ size, stock: 0, sortOrder: si })) } });
  }
  await prisma.product.create({
    data: {
      title, slug, description, price: 0, material, categoryId: category.id, isPublished: false, inStock: 0,
      badge: description.includes("B pair") ? "B Pair" : null, manufacturer: "LUMZAE",
      mainImage: builtVariants[0].images[0], specs,
      variants: { create: builtVariants },
    },
  });
  created++;
  console.log(`+ ${title} (${variants.length} colour${variants.length === 1 ? "" : "s"}) → ${catSlug}`);
}
console.log(`\nDone: ${created} created, ${skipped} already existed, ${photos} photos processed.`);
await prisma.$disconnect();
