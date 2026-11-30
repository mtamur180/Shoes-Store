import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, requireAdminApi, text } from "@/lib/admin-api";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const status = text((await readJson(request)).status, 20);
  if (!["pending", "approved", "hidden"].includes(status)) throw new ApiError(400, "Unknown status.");
  return NextResponse.json(await prisma.review.update({ where: { id: (await params).id }, data: { status } }));
});

export const DELETE = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  await prisma.review.delete({ where: { id: (await params).id } });
  return new NextResponse(null, { status: 204 });
});
