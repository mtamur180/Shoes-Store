// Sends email through your mailbox (e.g. a Hostinger mailbox). Configure in .env:
//   SMTP_HOST=smtp.hostinger.com  SMTP_PORT=465  SMTP_USER=orders@lumzae.com  SMTP_PASS=...
//   MAIL_FROM="LUMZAE <orders@lumzae.com>"   ORDER_NOTIFY_EMAIL=you@example.com
// Without these settings emails are skipped (logged), so checkout still works.
import nodemailer from "nodemailer";
import { STORE, money } from "@/lib/store-config";

let transporter: nodemailer.Transporter | null | undefined;

function getTransporter() {
  if (transporter !== undefined) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    transporter = null;
    return transporter;
  }
  const port = Number(SMTP_PORT || 465);
  transporter = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  return transporter;
}

export function mailConfigured() {
  return !!getTransporter();
}

export async function sendMail(options: { to: string; subject: string; html: string; text: string; replyTo?: string }) {
  const transport = getTransporter();
  if (!transport) {
    console.info(`[mail skipped — SMTP not configured] ${options.subject} -> ${options.to}`);
    return false;
  }
  try {
    await transport.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, ...options });
    return true;
  } catch (error) {
    console.error("Email failed:", error);
    return false;
  }
}

const escape = (value: string) => value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type MailOrder = {
  orderNumber: string; accessToken: string; name: string; lastname: string; email: string; phone: string;
  adress: string; apartment: string; city: string; postalCode: string; country: string; orderNotice?: string | null;
  subtotal: number; shippingCost: number; total: number;
  items: { title: string; size?: string | null; color?: string | null; quantity: number; price: number }[];
};

function orderTable(order: MailOrder) {
  const rows = order.items.map((i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #E4DDD0">${escape(i.title)}${i.color || i.size ? `<br><span style="color:#5E574D;font-size:13px">${escape([i.color, i.size && `Size ${i.size}`].filter(Boolean).join(" · "))}</span>` : ""}</td><td style="padding:8px 0;border-bottom:1px solid #E4DDD0;text-align:center">${i.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #E4DDD0;text-align:right">${money(i.price * i.quantity)}</td></tr>`).join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows}
    <tr><td colspan="2" style="padding:6px 0;color:#5E574D">Subtotal</td><td style="text-align:right">${money(order.subtotal)}</td></tr>
    <tr><td colspan="2" style="padding:6px 0;color:#5E574D">Shipping</td><td style="text-align:right">${order.shippingCost ? money(order.shippingCost) : "Free"}</td></tr>
    <tr><td colspan="2" style="padding:8px 0;font-weight:600">Total (Cash on Delivery)</td><td style="text-align:right;font-weight:600">${money(order.total)}</td></tr></table>`;
}

const wrap = (inner: string) => `<div style="background:#F7F5F0;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#222"><div style="max-width:560px;margin:0 auto;background:#fff;padding:32px"><p style="font-family:Georgia,serif;font-size:26px;letter-spacing:4px;color:#2C1A0E;margin:0 0 24px">LUMZAE</p>${inner}</div></div>`;

export async function sendOrderEmails(order: MailOrder) {
  const address = [order.adress, order.apartment, `${order.postalCode} ${order.city}`, order.country].filter(Boolean).map(escape).join("<br>");
  const link = `${STORE.siteUrl}/order/${order.orderNumber}?t=${order.accessToken}`;
  const customerHtml = wrap(`
    <h1 style="font-weight:normal;font-size:24px;margin:0">Thank you, ${escape(order.name)}!</h1>
    <p style="color:#5E574D;line-height:1.7">We've received your order <strong>${order.orderNumber}</strong>. You'll pay in cash when it's delivered. We'll let you know when it ships.</p>
    ${orderTable(order)}
    <p style="margin-top:24px;color:#5E574D;line-height:1.7"><strong style="color:#222">Delivery address</strong><br>${address}</p>
    <p><a href="${link}" style="display:inline-block;background:#2C1A0E;color:#fff;padding:12px 22px;text-decoration:none;font-size:13px;letter-spacing:1px">VIEW YOUR ORDER</a></p>
    <p style="color:#5E574D;font-size:13px">Questions? Reply to this email or write to ${escape(STORE.supportEmail)}.</p>`);
  const customerText = `Thank you, ${order.name}! Order ${order.orderNumber} received. Total ${money(order.total)} (Cash on Delivery). View: ${link}`;

  const results = [sendMail({ to: order.email, subject: `Your LUMZAE order ${order.orderNumber}`, html: customerHtml, text: customerText })];

  const notify = process.env.ORDER_NOTIFY_EMAIL;
  if (notify) {
    const adminHtml = wrap(`<h1 style="font-weight:normal;font-size:22px;margin:0">New order ${order.orderNumber}</h1>
      <p style="color:#5E574D;line-height:1.7">${escape(order.name)} ${escape(order.lastname)} · ${escape(order.email)} · ${escape(order.phone)}</p>
      ${orderTable(order)}<p style="color:#5E574D;line-height:1.7"><strong style="color:#222">Ship to</strong><br>${address}</p>
      ${order.orderNotice ? `<p><strong>Note:</strong> ${escape(order.orderNotice)}</p>` : ""}
      <p><a href="${STORE.siteUrl}/admin/orders">Open orders in admin</a></p>`);
    results.push(sendMail({ to: notify, subject: `New order ${order.orderNumber} — ${money(order.total)}`, html: adminHtml, text: `New order ${order.orderNumber}, ${money(order.total)}`, replyTo: order.email }));
  }
  await Promise.all(results);
}

export async function sendStatusEmail(order: { orderNumber: string; accessToken: string; name: string; email: string }, status: string) {
  const messages: Record<string, string> = {
    confirmed: "Your order is confirmed and being prepared.",
    shipped: "Good news — your order is on its way. Please have the cash amount ready on delivery.",
    delivered: "Your order has been delivered. We hope you love it!",
    cancelled: "Your order has been cancelled. If this is unexpected, please reply to this email.",
  };
  const message = messages[status];
  if (!message) return;
  const link = `${STORE.siteUrl}/order/${order.orderNumber}?t=${order.accessToken}`;
  await sendMail({
    to: order.email,
    subject: `Order ${order.orderNumber}: ${status[0].toUpperCase()}${status.slice(1)}`,
    html: wrap(`<p style="font-size:16px;line-height:1.7">Hi ${escape(order.name)},</p><p style="color:#5E574D;line-height:1.7">${message}</p><p><a href="${link}" style="color:#2C1A0E">View your order</a></p>`),
    text: `Hi ${order.name}, ${message} ${link}`,
  });
}
