import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { handle, readJson, requireAdminApi } from "@/lib/admin-api";
import { parseCategory } from "@/lib/admin-categories";

export const GET = handle(async () => {
  await requireAdminApi();
  const rows = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true, children: true } } } });
  return NextResponse.json(rows.map(({ _count, ...c }) => ({ ...c, productCount: _count.products, childCount: _count.children })));
});

export const POST = handle(async (request: Request) => {
  await requireAdminApi();
  const category = await prisma.category.create({ data: await parseCategory(await readJson(request)) });
  return NextResponse.json(category, { status: 201 });
});
