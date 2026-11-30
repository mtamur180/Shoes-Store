import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, requireAdminApi, text } from "@/lib/admin-api";
import { ORDER_STATUSES } from "@/lib/store-config";
import { restockOrder, unRestockOrder } from "@/lib/orders";
import { sendStatusEmail } from "@/lib/mailer";

type Ctx = { params: Promise<{ id: string }> };

/** Change an order's status. Cancelling puts the items back in stock; re-opening takes them out again. */
export const PUT = handle(async (request: Request, { params }: Ctx) => {
  await requireAdminApi();
  const id = (await params).id;
  const body = await readJson(request);
  const status = text(body.status, 20);
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) throw new ApiError(400, "Unknown status.");
  const order = await prisma.customer_order.findUnique({ where: { id } });
  if (!order) throw new ApiError(404, "Order not found.");
  if (order.status === status) return NextResponse.json(order);

  if (status === "cancelled") await restockOrder(id);
  if (order.status === "cancelled") await unRestockOrder(id);
  const updated = await prisma.customer_order.update({ where: { id }, data: { status } });
  if (body.notifyCustomer !== false) sendStatusEmail(updated, status).catch((e) => console.error("Status email failed:", e));
  return NextResponse.json(updated);
});
