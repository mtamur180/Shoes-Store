// Store-wide settings. Change values here (or via env vars) — everything else reads from this file.
export const STORE = {
  name: "LUMZAE",
  currency: "PKR",
  freeShippingThreshold: Number(process.env.FREE_SHIPPING_THRESHOLD ?? 5000),
  /** Flat shipping fee for orders under the free-shipping threshold */
  flatShipping: Number(process.env.FLAT_SHIPPING_FEE ?? 250),
  returnDays: 30,
  /** Shown on the Contact page and in emails — fill these in via env vars */
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@lumzae.com",
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE || "",
  address: process.env.NEXT_PUBLIC_STORE_ADDRESS || "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://lumzae.com",
};

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "New",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function shippingFor(subtotal: number) {
  return subtotal >= STORE.freeShippingThreshold || subtotal === 0 ? 0 : STORE.flatShipping;
}

/** Prices are whole Pakistani rupees, shown as "Rs 4,999". */
export const money = (value: number) => `Rs ${Math.round(value).toLocaleString("en-PK")}`;

/** Badge colours for order statuses (admin) */
export const STATUS_TONE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800", confirmed: "bg-blue-50 text-blue-800", shipped: "bg-indigo-50 text-indigo-800",
  delivered: "bg-green-50 text-green-800", cancelled: "bg-ivory text-warmgrey",
};
