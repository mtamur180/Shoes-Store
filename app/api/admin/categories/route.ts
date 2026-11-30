import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, requireAdminApi, text } from "@/lib/admin-api";

export const GET = handle(async () => {
  await requireAdminApi();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { products: true } } } });
  return NextResponse.json(categories.map((c) => ({ id: c.id, name: c.name, productCount: c._count.products })));
});

export const POST = handle(async (request: Request) => {
  await requireAdminApi();
  const name = text((await readJson(request)).name, 80);
  if (!name) throw new ApiError(400, "Enter a category name.");
  const category = await prisma.category.create({ data: { name } });
  return NextResponse.json(category, { status: 201 });
});
