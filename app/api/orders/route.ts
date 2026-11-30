import { NextResponse } from "next/server";
import { ApiError, readJson } from "@/lib/admin-api";
import { createOrder } from "@/lib/orders";

// Simple per-IP rate limit for order placement (protects stock from bots)
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many orders from this connection. Please wait a few minutes." }, { status: 429 });
  try {
    const result = await createOrder(await readJson(request));
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    if (error instanceof ApiError) return NextResponse.json({ error: error.message, details: error.details }, { status: error.status });
    console.error("Order failed:", error);
    return NextResponse.json({ error: "We couldn't place your order. Please try again." }, { status: 500 });
  }
}
