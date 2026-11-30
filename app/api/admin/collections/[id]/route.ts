import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, requireAdminApi } from "@/lib/admin-api";
import { parseCollection } from "@/lib/admin-collections";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const collection = await prisma.collection.findUnique({ where: { id: (await params).id }, include: { products: { orderBy: { sortOrder: "asc" }, select: { productId: true } } } });
  if (!collection) throw new ApiError(404, "Collection not found.");
  const { products, ...rest } = collection;
  return NextResponse.json({ ...rest, productIds: products.map((p) => p.productId) });
});

export const PUT = handle(async (request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const id = (await params).id;
  const { productIds, ...data } = await parseCollection(await readJson(request), id);
  const collection = await prisma.$transaction(async (tx) => {
    await tx.collectionProduct.deleteMany({ where: { collectionId: id } });
    return tx.collection.update({ where: { id }, data: { ...data, products: { create: productIds.map((productId, sortOrder) => ({ productId, sortOrder })) } } });
  });
  return NextResponse.json(collection);
});

export const DELETE = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  await prisma.collection.delete({ where: { id: (await params).id } });
  return new NextResponse(null, { status: 204 });
});
