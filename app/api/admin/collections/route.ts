import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { handle, readJson, requireAdminApi } from "@/lib/admin-api";
import { parseCollection } from "@/lib/admin-collections";

export const GET = handle(async () => {
  await requireAdminApi();
  const rows = await prisma.collection.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { _count: { select: { products: true } } } });
  return NextResponse.json(rows.map(({ _count, ...c }) => ({ ...c, productCount: _count.products })));
});

export const POST = handle(async (request: Request) => {
  await requireAdminApi();
  const { productIds, ...data } = await parseCollection(await readJson(request));
  const collection = await prisma.collection.create({
    data: { ...data, products: { create: productIds.map((productId, sortOrder) => ({ productId, sortOrder })) } },
  });
  return NextResponse.json(collection, { status: 201 });
});
