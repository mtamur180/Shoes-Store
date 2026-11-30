import { notFound } from "next/navigation";
import prisma from "@/utils/db";
import CollectionForm from "@/components/admin/CollectionForm";

export default async function EditCollectionPage({ params }: { params: Promise<{ id: string }> }) {
  const c = await prisma.collection.findUnique({ where: { id: (await params).id }, include: { products: { orderBy: { sortOrder: "asc" }, select: { productId: true } } } });
  if (!c) notFound();
  return <CollectionForm initial={{ id: c.id, title: c.title, slug: c.slug, eyebrow: c.eyebrow, description: c.description, image: c.image, showInMenu: c.showInMenu, featured: c.featured, sortOrder: c.sortOrder, productIds: c.products.map((p) => p.productId) }} />;
}
