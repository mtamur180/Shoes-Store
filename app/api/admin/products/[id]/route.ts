import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, requireAdminApi } from "@/lib/admin-api";
import { parseProduct, updateProduct } from "@/lib/admin-products";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const product = await prisma.product.findUnique({
    where: { id: (await params).id },
    include: { variants: { orderBy: { sortOrder: "asc" }, include: { sizes: { orderBy: { sortOrder: "asc" } } } } },
  });
  if (!product) throw new ApiError(404, "Product not found.");
  return NextResponse.json(product);
});

export const PUT = handle(async (request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const product = await updateProduct((await params).id, parseProduct(await readJson(request)));
  return NextResponse.json(product);
});

/** Deletes a product. Products that appear in orders can't be deleted — unpublish them instead. */
export const DELETE = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const id = (await params).id;
  const ordered = await prisma.customer_order_product.count({ where: { productId: id } });
  if (ordered) throw new ApiError(409, "This product is part of existing orders, so it can't be deleted. Unpublish it instead to hide it from the shop.");
  await prisma.$transaction([
    prisma.wishlist.deleteMany({ where: { productId: id } }),
    prisma.product.delete({ where: { id } }),
  ]);
  return new NextResponse(null, { status: 204 });
});
