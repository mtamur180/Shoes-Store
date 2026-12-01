// Creates the Men / Women category tree (safe to re-run: existing ones are updated, nothing deleted).
//   node --env-file=.env scripts/seed-categories.mjs
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const TREE = [
  { name: "Men", slug: "men", children: [
    ["Sneakers", "new-sneakers-men"], ["Formal", "men-formal-shoes"], ["Moccs", "moccs-men"], ["Boots", "boots-men"],
    ["Casual", "casual-men"], ["Chappal", "men-chappal"], ["Sandal", "men-sandal"], ["Peshawari", "peshawari"],
  ] },
  { name: "Women", slug: "women", children: [
    ["Sneakers", "new-sneakers-women"], ["Formal", "women-formal-shoes"], ["Moccs", "moccs-women"], ["Boots", "boots-women"],
    ["Casual", "casual-women"], ["Chappal", "women-chappal"], ["Sandal", "women-sandal"], ["Peshawari", "peshawari-women"],
  ] },
];

async function upsert(name, slug, sortOrder, parentId = null) {
  const existing = await prisma.category.findFirst({ where: { OR: [{ slug }, { name }] } });
  const data = { name, slug, sortOrder, parentId };
  return existing ? prisma.category.update({ where: { id: existing.id }, data }) : prisma.category.create({ data });
}

for (const [pi, parent] of TREE.entries()) {
  const p = await upsert(parent.name, parent.slug, pi);
  for (const [ci, [name, slug]] of parent.children.entries()) {
    // Names must be unique, so store "Men's Sneakers" etc.; the menu shows the short name.
    await upsert(`${parent.name}'s ${name}`, slug, ci, p.id);
  }
}
const all = await prisma.category.findMany({ include: { parent: true }, orderBy: [{ parentId: "asc" }, { sortOrder: "asc" }] });
console.log(all.map((c) => `${c.parent ? "  " + c.parent.name + " > " : ""}${c.name}  /collections/${c.slug}`).join("\n"));
await prisma.$disconnect();
