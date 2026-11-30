import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, requireAdminApi, text } from "@/lib/admin-api";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const name = text((await readJson(request)).name, 80);
  if (!name) throw new ApiError(400, "Enter a category name.");
  const category = await prisma.category.update({ where: { id: (await params).id }, data: { name } });
  return NextResponse.json(category);
});

/** Only empty categories can be deleted (deleting one would otherwise delete its products). */
export const DELETE = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const id = (await params).id;
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count) throw new ApiError(409, `This category still has ${count} product${count === 1 ? "" : "s"}. Move or delete them first.`);
  await prisma.category.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
});
