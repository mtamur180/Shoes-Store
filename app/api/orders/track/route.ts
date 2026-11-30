import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, text } from "@/lib/admin-api";
import { rateLimited } from "@/lib/rate-limit";

/** Order tracking: email + order number → link to the order page. */
export const POST = handle(async (request: Request) => {
  if (rateLimited(request, "track", 20, 15 * 60_000)) throw new ApiError(429, "Too many attempts — please wait a few minutes.");
  const body = await readJson(request);
  const email = text(body.email, 200).toLowerCase();
  const orderNumber = text(body.orderNumber, 20).toUpperCase().replace(/\s/g, "");
  if (!email || !orderNumber) throw new ApiError(400, "Enter your email and order number.");
  const order = await prisma.customer_order.findFirst({ where: { orderNumber, email }, select: { orderNumber: true, accessToken: true } });
  // Same message whether the number or the email is wrong (doesn't reveal which orders exist)
  if (!order) throw new ApiError(404, "We couldn't find an order with that email and order number.");
  return NextResponse.json({ url: `/order/${order.orderNumber}?t=${order.accessToken}` });
});
