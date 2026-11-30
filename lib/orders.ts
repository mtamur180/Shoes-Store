// Order creation: the server decides prices, checks stock and lowers it in one transaction.
import crypto from "node:crypto";
import prisma from "@/utils/db";
import { ApiError, int, text } from "@/lib/admin-api";
import { shippingFor } from "@/lib/store-config";
import { productImageUrl } from "@/lib/product-card";
import { sendOrderEmails } from "@/lib/mailer";

export type OrderInputItem = { productId: string; sizeId?: string | null; quantity: number };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Validates the checkout form. Returns field errors (same keys as the form). */
export function validateCustomer(input: Record<string, unknown>) {
  const c = {
    email: text(input.email, 200).toLowerCase(),
    phone: text(input.phone, 40),
    name: text(input.name, 80),
    lastname: text(input.lastname, 80),
    company: text(input.company, 120),
    adress: text(input.adress, 200),
    apartment: text(input.apartment, 120),
    city: text(input.city, 100),
    country: text(input.country, 100),
    postalCode: text(input.postalCode, 20),
    orderNotice: text(input.orderNotice, 500),
  };
  const errors: { field: string; message: string }[] = [];
  if (!EMAIL.test(c.email)) errors.push({ field: "email", message: "Enter a valid email" });
  if (c.phone.replace(/\D/g, "").length < 10) errors.push({ field: "phone", message: "Enter a valid phone number (at least 10 digits)" });
  if (c.name.length < 2) errors.push({ field: "name", message: "Enter a first name" });
  if (c.lastname.length < 2) errors.push({ field: "lastname", message: "Enter a last name" });
  if (c.adress.length < 5) errors.push({ field: "adress", message: "Enter your full street address" });
  if (c.city.length < 2) errors.push({ field: "city", message: "Enter a city" });
  if (c.country.length < 2) errors.push({ field: "country", message: "Enter a country / region" });
  if (c.postalCode.length < 3) errors.push({ field: "postalCode", message: "Enter a valid ZIP / postal code" });
  return { customer: c, errors };
}

async function newOrderNumber() {
  for (let attempt = 0; attempt < 8; attempt++) {
    const number = `LZ${crypto.randomInt(100000, 999999)}`;
    if (!(await prisma.customer_order.findFirst({ where: { orderNumber: number }, select: { id: true } }))) return number;
  }
  return `LZ${Date.now().toString().slice(-8)}`;
}

export async function createOrder(body: Record<string, any>) {
  const { customer, errors } = validateCustomer(body.customer ?? {});
  if (errors.length) throw Object.assign(new ApiError(400, "Please check your details."), { details: errors });

  const rawItems: OrderInputItem[] = Array.isArray(body.items) ? body.items : [];
  if (!rawItems.length) throw new ApiError(400, "Your cart is empty.");
  if (rawItems.length > 50) throw new ApiError(400, "Too many items in one order.");

  // Merge duplicate lines
  const lines = new Map<string, OrderInputItem>();
  for (const item of rawItems) {
    const productId = text(item?.productId, 60);
    const sizeId = item?.sizeId ? text(item.sizeId, 60) : null;
    const quantity = int(item?.quantity, { min: 1, max: 20 });
    if (!productId) throw new ApiError(400, "An item in your cart is invalid.");
    const key = `${productId}:${sizeId ?? ""}`;
    const existing = lines.get(key);
    lines.set(key, { productId, sizeId, quantity: Math.min(20, (existing?.quantity ?? 0) + quantity) });
  }

  const productIds = Array.from(new Set(Array.from(lines.values()).map((l) => l.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isPublished: true },
    include: { variants: { include: { sizes: true } } },
  });
  if (products.length !== productIds.length) {
    throw new ApiError(409, "Some items in your cart are no longer available. Please remove them and try again.");
  }

  const items = Array.from(lines.values()).map((line) => {
    const product = products.find((p) => p.id === line.productId)!;
    const hasSizes = product.variants.some((v) => v.sizes.length);
    let size: { id: string; size: string; stock: number } | undefined;
    let variant: (typeof product.variants)[number] | undefined;
    if (hasSizes) {
      for (const v of product.variants) {
        const found = v.sizes.find((s) => s.id === line.sizeId);
        if (found) { size = found; variant = v; }
      }
      if (!size) throw new ApiError(400, `Please choose a size for ${product.title}.`);
      if (size.stock < line.quantity) throw new ApiError(409, `${product.title} (size ${size.size}) has only ${size.stock} left.`);
    } else if (product.inStock < line.quantity) {
      throw new ApiError(409, `${product.title} has only ${product.inStock} left.`);
    }
    const images = Array.isArray(variant?.images) ? (variant!.images as string[]) : [];
    return {
      productId: product.id, sizeId: size?.id ?? null, quantity: line.quantity, price: product.price, title: product.title,
      size: size?.size ?? null, color: variant?.color ?? null, image: productImageUrl(images[0] || product.mainImage),
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingCost = shippingFor(subtotal);
  const total = subtotal + shippingCost;
  const orderNumber = await newOrderNumber();
  const accessToken = crypto.randomBytes(16).toString("hex");

  const order = await prisma.$transaction(async (tx) => {
    for (const item of items) {
      if (item.sizeId) {
        const updated = await tx.productSize.updateMany({ where: { id: item.sizeId, stock: { gte: item.quantity } }, data: { stock: { decrement: item.quantity } } });
        if (!updated.count) throw new ApiError(409, `${item.title} (size ${item.size}) just sold out.`);
      } else {
        const updated = await tx.product.updateMany({ where: { id: item.productId, inStock: { gte: item.quantity } }, data: { inStock: { decrement: item.quantity } } });
        if (!updated.count) throw new ApiError(409, `${item.title} just sold out.`);
      }
    }
    await syncProductStock(tx, Array.from(new Set(items.filter((i) => i.sizeId).map((i) => i.productId))));
    return tx.customer_order.create({
      data: {
        ...customer, orderNumber, accessToken, paymentMethod: "cod", status: "pending", subtotal, shippingCost, total,
        products: { create: items.map((i) => ({ productId: i.productId, sizeId: i.sizeId, quantity: i.quantity, price: i.price, title: i.title, size: i.size, color: i.color, image: i.image })) },
      },
    });
  });

  // Emails must never block or fail the order
  sendOrderEmails({ ...order, items }).catch((error) => console.error("Order email failed:", error));
  return { orderNumber: order.orderNumber, accessToken: order.accessToken };
}

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/** Keeps Product.inStock equal to the sum of its size stock. */
export async function syncProductStock(tx: Tx | typeof prisma, productIds: string[]) {
  for (const productId of productIds) {
    const sizes = await tx.productSize.findMany({ where: { variant: { productId } }, select: { stock: true } });
    if (sizes.length) await tx.product.update({ where: { id: productId }, data: { inStock: sizes.reduce((s, x) => s + x.stock, 0) } });
  }
}

/** Puts stock back (used when an order is cancelled). */
export async function restockOrder(orderId: string) {
  const lines = await prisma.customer_order_product.findMany({ where: { customerOrderId: orderId } });
  await prisma.$transaction(async (tx) => {
    for (const line of lines) {
      if (line.sizeId) await tx.productSize.updateMany({ where: { id: line.sizeId }, data: { stock: { increment: line.quantity } } });
      else await tx.product.updateMany({ where: { id: line.productId }, data: { inStock: { increment: line.quantity } } });
    }
    await syncProductStock(tx, Array.from(new Set(lines.filter((l) => l.sizeId).map((l) => l.productId))));
  });
}

/** Takes stock out again (when a cancelled order is re-opened). Fails if stock ran out meanwhile. */
export async function unRestockOrder(orderId: string) {
  const lines = await prisma.customer_order_product.findMany({ where: { customerOrderId: orderId } });
  await prisma.$transaction(async (tx) => {
    for (const line of lines) {
      const updated = line.sizeId
        ? await tx.productSize.updateMany({ where: { id: line.sizeId, stock: { gte: line.quantity } }, data: { stock: { decrement: line.quantity } } })
        : await tx.product.updateMany({ where: { id: line.productId, inStock: { gte: line.quantity } }, data: { inStock: { decrement: line.quantity } } });
      if (!updated.count) throw new ApiError(409, `Not enough stock left to re-open this order (${line.title}).`);
    }
    await syncProductStock(tx, Array.from(new Set(lines.filter((l) => l.sizeId).map((l) => l.productId))));
  });
}
