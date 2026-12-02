// Publishes the imported shop products with list prices by category and a 25% discount.
// "Was" price = typical local market price for that category; sale price = 75% of it.
// Gives each size 5 pairs so items can be ordered — correct real stock in Admin → Products.
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const LIST = {
  "Men's Sneakers": 6000, "Men's Casual": 5000, "Men's Formal": 6500, "Men's Moccs": 5500,
  "Men's Boots": 7500, "Women's Chappal": 2800, "Women's Sandal": 3200,
};
const STOCK_PER_SIZE = 5;
const products = await prisma.product.findMany({ where: { price: 0 }, select: { id: true, slug: true, category: { select: { name: true } } } });
for (const p of products) {
  const list = LIST[p.category?.name] ?? 5000;
  const price = Math.round((list * 0.75) / 10) * 10;
  await prisma.productSize.updateMany({ where: { variant: { productId: p.id } }, data: { stock: STOCK_PER_SIZE } });
  const total = await prisma.productSize.count({ where: { variant: { productId: p.id } } });
  await prisma.product.update({ where: { id: p.id }, data: { price, compareAtPrice: list, inStock: total * STOCK_PER_SIZE, isPublished: true, badge: "25% off" } });
  console.log(`${p.slug}: Rs ${list} -> Rs ${price}`);
}
console.log(`Published ${products.length} products.`);
await prisma.$disconnect();
