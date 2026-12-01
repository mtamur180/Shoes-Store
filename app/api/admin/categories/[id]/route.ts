import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, requireAdminApi } from "@/lib/admin-api";
import { parseCategory } from "@/lib/admin-categories";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const id = (await params).id;
  const category = await prisma.category.update({ where: { id }, data: await parseCategory(await readJson(request), id) });
  return NextResponse.json(category);
});

/** Only empty categories (no products, no subcategories) can be deleted. */
export const DELETE = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const id = (await params).id;
  const [products, children] = await Promise.all([prisma.product.count({ where: { categoryId: id } }), prisma.category.count({ where: { parentId: id } })]);
  if (children) throw new ApiError(409, `This category has ${children} subcategor${children === 1 ? "y" : "ies"}. Delete or move them first.`);
  if (products) throw new ApiError(409, `This category still has ${products} product${products === 1 ? "" : "s"}. Move or delete them first.`);
  await prisma.category.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
});
