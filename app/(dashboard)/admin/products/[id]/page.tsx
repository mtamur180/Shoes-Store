import { notFound } from "next/navigation";
import prisma from "@/utils/db";
import ProductForm, { type ProductFormValue } from "@/components/admin/ProductForm";
import type { MaterialStoryInput } from "@/components/admin/StoryStyleFields";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const product = await prisma.product.findUnique({
    where: { id: (await params).id },
    include: { variants: { orderBy: { sortOrder: "asc" }, include: { sizes: { orderBy: { sortOrder: "asc" } } } } },
  });
  if (!product) notFound();

  const initial: ProductFormValue = {
    id: product.id,
    title: product.title,
    slug: product.slug,
    description: product.description,
    material: product.material ?? "",
    badge: product.badge ?? "",
    price: String(product.price),
    compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : "",
    categoryId: product.categoryId,
    isPublished: product.isPublished,
    stock: String(product.inStock),
    specs: Array.isArray(product.specs) ? (product.specs as [string, string][]) : [],
    variants: product.variants.length
      ? product.variants.map((v) => ({ id: v.id, color: v.color, colorHex: v.colorHex, images: Array.isArray(v.images) ? (v.images as string[]) : [], sizes: v.sizes.map((s) => ({ id: s.id, size: s.size, stock: s.stock })) }))
      : [{ color: "Default", colorHex: "#2C1A0E", images: product.mainImage ? [product.mainImage.startsWith("/") ? product.mainImage : `/${product.mainImage}`] : [], sizes: [] }],
    storyStyle: product.storyStyle === "material" ? "material" : "gallery",
    materialStory: (product.materialStory as MaterialStoryInput | null) ?? null,
  };
  return <ProductForm initial={initial} />;
}
