// Create / update products from the admin product editor.
import { Prisma } from "@prisma/client";
import prisma from "@/utils/db";
import { ApiError, bool, int, optionalInt, slugify, text } from "@/lib/admin-api";

export type ProductPayload = ReturnType<typeof parseProduct>;

const HEX = /^#[0-9a-f]{6}$/i;
const IMAGE = /^(\/[A-Za-z0-9._\/-]+|https:\/\/[^\s"'<>]+)$/;

function parseMaterialStory(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const story = value as Record<string, unknown>;
  const slides = (Array.isArray(story.slides) ? story.slides : []).slice(0, 8)
    .map((s: any) => ({ heading: text(s?.heading, 120), body: text(s?.body, 1200) }))
    .filter((s) => s.body);
  return { eyebrow: text(story.eyebrow, 80), title: text(story.title, 120), image: text(story.image, 500), slides };
}

export function parseProduct(body: Record<string, any>) {
  const title = text(body.title, 150);
  if (!title) throw new ApiError(400, "Enter a product name.");
  const price = int(body.price, { min: 0, max: 1_000_000 });
  if (!price) throw new ApiError(400, "Enter a price.");
  const categoryId = text(body.categoryId, 60);
  if (!categoryId) throw new ApiError(400, "Choose a category.");
  const compareAtPrice = optionalInt(body.compareAtPrice);

  const variants = (Array.isArray(body.variants) ? body.variants : []).slice(0, 20).map((v: any, vi: number) => {
    const color = text(v?.color, 60);
    if (!color) throw new ApiError(400, `Colour ${vi + 1}: enter a colour name.`);
    const images = (Array.isArray(v?.images) ? v.images : []).map((i: unknown) => text(i, 500)).filter((i: string) => IMAGE.test(i)).slice(0, 15);
    const seen = new Set<string>();
    const sizes: { id?: string; size: string; stock: number }[] = (Array.isArray(v?.sizes) ? v.sizes : []).slice(0, 40).map((s: any) => ({
      id: text(s?.id, 60) || undefined,
      size: text(s?.size, 20),
      stock: int(s?.stock, { min: 0, max: 100000 }),
    })).filter((s: { id?: string; size: string; stock: number }) => {
      if (!s.size || seen.has(s.size.toLowerCase())) return false;
      seen.add(s.size.toLowerCase());
      return true;
    });
    return { id: text(v?.id, 60) || undefined, color, colorHex: HEX.test(v?.colorHex) ? v.colorHex : "#2C1A0E", images, sizes };
  });

  const specs = (Array.isArray(body.specs) ? body.specs : [])
    .map((row: any) => [text(row?.[0], 60), text(row?.[1], 200)])
    .filter(([k, v]: string[]) => k && v)
    .slice(0, 20);

  return {
    title,
    slug: slugify(text(body.slug, 150) || title),
    description: text(body.description, 10000),
    price,
    compareAtPrice: compareAtPrice && compareAtPrice > price ? compareAtPrice : null,
    material: text(body.material, 120) || null,
    badge: text(body.badge, 40) || null,
    categoryId,
    isPublished: bool(body.isPublished),
    stock: int(body.stock, { min: 0, max: 100000 }),
    specs,
    storyStyle: body.storyStyle === "material" ? "material" : "gallery",
    materialStory: parseMaterialStory(body.materialStory),
    variants,
  };
}

function totals(p: ProductPayload) {
  const sizes = p.variants.flatMap((v) => v.sizes);
  const mainImage = p.variants.flatMap((v) => v.images)[0] ?? "";
  return { inStock: sizes.length ? sizes.reduce((sum, s) => sum + s.stock, 0) : p.stock, mainImage };
}

async function ensureUniqueSlug(slug: string, exceptId?: string) {
  if (!slug) throw new ApiError(400, "Enter a URL name (slug).");
  const clash = await prisma.product.findFirst({ where: { slug, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
  if (clash) throw new ApiError(409, `The URL name "${slug}" is already used by another product.`);
}

export async function createProduct(p: ProductPayload) {
  await ensureUniqueSlug(p.slug);
  if (!(await prisma.category.findUnique({ where: { id: p.categoryId } }))) throw new ApiError(400, "That category no longer exists.");
  const { inStock, mainImage } = totals(p);
  return prisma.product.create({
    data: {
      title: p.title, slug: p.slug, description: p.description, price: p.price, compareAtPrice: p.compareAtPrice,
      material: p.material, badge: p.badge, categoryId: p.categoryId, isPublished: p.isPublished, specs: p.specs,
      storyStyle: p.storyStyle, materialStory: p.materialStory ?? Prisma.DbNull, inStock, mainImage, manufacturer: "LUMZAE",
      variants: {
        create: p.variants.map((v, vi) => ({
          color: v.color, colorHex: v.colorHex, images: v.images, sortOrder: vi,
          sizes: { create: v.sizes.map((s, si) => ({ size: s.size, stock: s.stock, sortOrder: si })) },
        })),
      },
    },
  });
}

/** Updates a product, keeping existing colour/size ids so carts and orders stay valid. */
export async function updateProduct(id: string, p: ProductPayload) {
  const existing = await prisma.product.findUnique({ where: { id }, include: { variants: { include: { sizes: true } } } });
  if (!existing) throw new ApiError(404, "Product not found.");
  await ensureUniqueSlug(p.slug, id);
  const { inStock, mainImage } = totals(p);

  await prisma.$transaction(async (tx) => {
    const keepVariantIds = p.variants.map((v) => v.id).filter((vid): vid is string => !!vid && existing.variants.some((ev) => ev.id === vid));
    await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: keepVariantIds } } });

    for (const [vi, v] of p.variants.entries()) {
      const current = existing.variants.find((ev) => ev.id === v.id);
      if (!current) {
        await tx.productVariant.create({
          data: { productId: id, color: v.color, colorHex: v.colorHex, images: v.images, sortOrder: vi, sizes: { create: v.sizes.map((s, si) => ({ size: s.size, stock: s.stock, sortOrder: si })) } },
        });
        continue;
      }
      await tx.productVariant.update({ where: { id: current.id }, data: { color: v.color, colorHex: v.colorHex, images: v.images, sortOrder: vi } });
      const keepSizeIds = v.sizes.map((s) => s.id).filter((sid): sid is string => !!sid && current.sizes.some((cs) => cs.id === sid));
      await tx.productSize.deleteMany({ where: { variantId: current.id, id: { notIn: keepSizeIds } } });
      for (const [si, s] of v.sizes.entries()) {
        if (s.id && keepSizeIds.includes(s.id)) await tx.productSize.update({ where: { id: s.id }, data: { size: s.size, stock: s.stock, sortOrder: si } });
        else await tx.productSize.create({ data: { variantId: current.id, size: s.size, stock: s.stock, sortOrder: si } });
      }
    }

    await tx.product.update({
      where: { id },
      data: {
        title: p.title, slug: p.slug, description: p.description, price: p.price, compareAtPrice: p.compareAtPrice,
        material: p.material, badge: p.badge, categoryId: p.categoryId, isPublished: p.isPublished, specs: p.specs,
        storyStyle: p.storyStyle, materialStory: p.materialStory ?? Prisma.DbNull, inStock, mainImage,
      },
    });
  });
  return prisma.product.findUnique({ where: { id } });
}
