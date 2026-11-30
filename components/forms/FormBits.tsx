"use client";
// Shared field + submit helpers for the public forms (contact, tracking, reviews).

export const publicInput = (error?: string) =>
  `block h-12 w-full rounded-md border bg-white px-3.5 text-[15px] text-charcoal outline-none transition placeholder:text-warmgrey/70 ${error ? "border-red-600 ring-1 ring-red-600/30" : "border-sand focus:border-charcoal focus:ring-1 focus:ring-charcoal"}`;

export function PublicField({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return <div>
    <label htmlFor={id} className="mb-1.5 block text-[13px] text-warmgrey">{label}{optional && <span> (optional)</span>}</label>
    {children}
    {error && <p id={`${id}-error`} className="mt-1.5 text-[13px] text-red-700">{error}</p>}
  </div>;
}

export const submitButton = "w-full rounded-md bg-espresso py-4 text-[12px] font-medium uppercase tracking-[.12em] text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-warmgrey/40 sm:w-auto sm:px-10";

/** POSTs JSON; returns { ok, data } and maps field errors. */
export async function postForm(url: string, body: unknown) {
  try {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data.details)) for (const d of data.details) if (d?.field) fieldErrors[d.field] = d.message;
    return { ok: response.ok, data, fieldErrors, error: response.ok ? "" : data.error || "Something went wrong. Please try again." };
  } catch {
    return { ok: false, data: {}, fieldErrors: {}, error: "Network error — please check your connection and try again." };
  }
}
