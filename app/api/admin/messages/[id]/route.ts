import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { bool, handle, readJson, requireAdminApi } from "@/lib/admin-api";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handle(async (request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const handled = bool((await readJson(request)).handled);
  return NextResponse.json(await prisma.contactMessage.update({ where: { id: (await params).id }, data: { handled } }));
});

export const DELETE = handle(async (_request: Request, { params }: Ctx) => {
  await requireAdminApi();
  await prisma.contactMessage.delete({ where: { id: (await params).id } });
  return new NextResponse(null, { status: 204 });
});
