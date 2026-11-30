import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, int, readJson, text } from "@/lib/admin-api";
import { rateLimited } from "@/lib/rate-limit";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Customers submit a review; it's hidden until an admin approves it. */
export const POST = handle(async (request: Request) => {
  if (rateLimited(request, "review", 5, 60 * 60_000)) throw new ApiError(429, "You've sent several reviews — please try again later.");
  const body = await readJson(request);
  if (text(body.website, 100)) return NextResponse.json({ ok: true }, { status: 201 }); // honeypot: bots fill hidden fields
  const productId = text(body.productId, 60);
  const name = text(body.name, 60);
  const email = text(body.email, 200).toLowerCase();
  const rating = int(body.rating, { min: 0, max: 5 });
  const title = text(body.title, 120);
  const reviewBody = text(body.body, 2000);
  const errors: { field: string; message: string }[] = [];
  if (!name) errors.push({ field: "name", message: "Enter your name" });
  if (!EMAIL.test(email)) errors.push({ field: "email", message: "Enter a valid email" });
  if (rating < 1) errors.push({ field: "rating", message: "Choose a star rating" });
  if (reviewBody.length < 10) errors.push({ field: "body", message: "Write at least a few words (10+ characters)" });
  if (errors.length) throw Object.assign(new ApiError(400, "Please check your review."), { details: errors });
  const product = await prisma.product.findFirst({ where: { id: productId, isPublished: true }, select: { id: true } });
  if (!product) throw new ApiError(404, "Product not found.");
  await prisma.review.create({ data: { productId, name, email, rating, title, body: reviewBody, status: "pending" } });
  return NextResponse.json({ ok: true }, { status: 201 });
});
