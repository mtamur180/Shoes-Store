import prisma from "@/utils/db";
import { ApiError, bool, int, slugify, text } from "@/lib/admin-api";

export async function parseCollection(body: Record<string, any>, exceptId?: string) {
  const title = text(body.title, 120);
  if (!title) throw new ApiError(400, "Enter a collection name.");
  const slug = slugify(text(body.slug, 120) || title);
  if (!slug) throw new ApiError(400, "Enter a URL name (slug).");
  const clash = await prisma.collection.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
  if (clash) throw new ApiError(409, `The URL name "${slug}" is already used by another collection.`);
  if (await prisma.category.findFirst({ where: { slug }, select: { id: true } })) throw new ApiError(409, `The URL name "${slug}" is already used by a category.`);
  const ids = Array.isArray(body.productIds) ? Array.from(new Set(body.productIds.map((id: unknown) => text(id, 60)).filter(Boolean))) as string[] : [];
  const existing = ids.length ? await prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true } }) : [];
  const valid = new Set(existing.map((p) => p.id));
  return {
    title,
    slug,
    eyebrow: text(body.eyebrow, 60),
    description: text(body.description, 2000),
    image: text(body.image, 500),
    showInMenu: bool(body.showInMenu),
    featured: bool(body.featured),
    sortOrder: int(body.sortOrder, { min: 0, max: 9999 }),
    productIds: ids.filter((id) => valid.has(id)),
  };
}
