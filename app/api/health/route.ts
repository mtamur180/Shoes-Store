import { NextResponse } from "next/server";
import prisma from "@/utils/db";

export const dynamic = "force-dynamic";

/** Database connection check. Shows only the error code and database host, never credentials. */
export async function GET() {
  const url = process.env.DATABASE_URL || "";
  let host = "";
  try { host = url ? new URL(url).hostname : ""; } catch { host = "invalid DATABASE_URL"; }
  const env = { databaseUrlSet: !!url, databaseHost: host, nextauthUrl: process.env.NEXTAUTH_URL || null, nextauthSecretSet: !!process.env.NEXTAUTH_SECRET };
  try {
    const products = await prisma.product.count();
    return NextResponse.json({ ok: true, products, ...env });
  } catch (error) {
    const e = error as { code?: string; errorCode?: string; name?: string; message?: string };
    const message = (e.message || "").replace(/mysql:\/\/[^\s"']+/g, "mysql://***").split("\n").filter(Boolean).slice(-2).join(" ");
    return NextResponse.json({ ok: false, code: e.code || e.errorCode || e.name, message, ...env }, { status: 500 });
  }
}
