import { NextResponse } from "next/server";

// Public registration is turned off: customers check out as guests, and admin accounts
// are created with `npm run admin:login`. Kept as an explicit 403 so old clients get a clear answer.
export const POST = async () =>
  NextResponse.json({ error: "Registration is closed." }, { status: 403 });
