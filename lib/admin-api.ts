// Helpers for admin-only API routes.
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth-options";

export class ApiError extends Error {
  details?: unknown;
  constructor(public status: number, message: string) { super(message); }
}

/** Throws a 401/403 ApiError unless the request comes from a signed-in admin. */
export async function requireAdminApi() {
  const session = await getServerSession(authOptions);
  if (!session) throw new ApiError(401, "Please sign in.");
  if (session.user?.role !== "admin") throw new ApiError(403, "Admin access required.");
  return session;
}

/** Wraps a route handler: turns thrown errors into JSON responses. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (error: any) {
      if (error instanceof ApiError) return NextResponse.json({ error: error.message, ...(error.details ? { details: error.details } : {}) }, { status: error.status });
      if (error?.code === "P2002") return NextResponse.json({ error: "That value is already used (it must be unique)." }, { status: 409 });
      if (error?.code === "P2025") return NextResponse.json({ error: "Not found." }, { status: 404 });
      console.error("API error:", error);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

// --- small input helpers ---
export const text = (value: unknown, max = 500) => (typeof value === "string" ? value.trim().slice(0, max) : "");
export const int = (value: unknown, { min = 0, max = 10_000_000 } = {}) => {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
};
export const optionalInt = (value: unknown) => (value === null || value === undefined || value === "" ? null : int(value));
export const bool = (value: unknown) => value === true || value === "true" || value === 1 || value === "1";

export function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);
}

export async function readJson(request: Request): Promise<Record<string, any>> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    throw new ApiError(400, "Invalid request body.");
  }
}
