import prisma from "@/utils/db";
import { ApiError, int, slugify, text } from "@/lib/admin-api";

/** Validates a category from the admin form. Only two levels: a parent (Men) and its subcategories. */
export async function parseCategory(body: Record<string, any>, exceptId?: string) {
  const name = text(body.name, 80);
  if (!name) throw new ApiError(400, "Enter a category name.");
  const slug = slugify(text(body.slug, 120) || name);
  if (!slug) throw new ApiError(400, "Enter a URL name.");
  const clash = await prisma.category.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
  if (clash) throw new ApiError(409, `The URL name "${slug}" is already used by another category.`);
  const collectionClash = await prisma.collection.findFirst({ where: { slug }, select: { id: true } });
  if (collectionClash) throw new ApiError(409, `The URL name "${slug}" is already used by a collection.`);

  const parentId = text(body.parentId, 60) || null;
  if (parentId) {
    if (parentId === exceptId) throw new ApiError(400, "A category can't be its own parent.");
    const parent = await prisma.category.findUnique({ where: { id: parentId } });
    if (!parent) throw new ApiError(400, "That parent category no longer exists.");
    if (parent.parentId) throw new ApiError(400, "Choose a top-level category (like Men or Women) as the parent.");
    if (exceptId && (await prisma.category.count({ where: { parentId: exceptId } }))) throw new ApiError(400, "This category has subcategories, so it must stay top-level.");
  }
  return { name, slug, parentId, sortOrder: int(body.sortOrder, { min: 0, max: 9999 }), image: text(body.image, 500), description: text(body.description, 2000) };
}
