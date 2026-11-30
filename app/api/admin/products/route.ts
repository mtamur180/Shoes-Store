import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { handle, readJson, requireAdminApi } from "@/lib/admin-api";
import { createProduct, parseProduct } from "@/lib/admin-products";

export const GET = handle(async () => {
  await requireAdminApi();
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, slug: true, price: true, inStock: true, isPublished: true, mainImage: true, category: { select: { name: true } } },
  });
  return NextResponse.json(products);
});

export const POST = handle(async (request: Request) => {
  await requireAdminApi();
  const product = await createProduct(parseProduct(await readJson(request)));
  return NextResponse.json(product, { status: 201 });
});
