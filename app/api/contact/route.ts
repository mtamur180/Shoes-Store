import { NextResponse } from "next/server";
import prisma from "@/utils/db";
import { ApiError, handle, readJson, text } from "@/lib/admin-api";
import { rateLimited } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mailer";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const escape = (v: string) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Contact form: stored for the admin "Messages" page and emailed to the store (if mail is set up). */
export const POST = handle(async (request: Request) => {
  if (rateLimited(request, "contact", 5, 60 * 60_000)) throw new ApiError(429, "You've sent several messages — please try again later.");
  const body = await readJson(request);
  if (text(body.website, 100)) return NextResponse.json({ ok: true }, { status: 201 }); // honeypot
  const data = { name: text(body.name, 80), email: text(body.email, 200).toLowerCase(), phone: text(body.phone, 40), subject: text(body.subject, 120), message: text(body.message, 4000) };
  const errors: { field: string; message: string }[] = [];
  if (!data.name) errors.push({ field: "name", message: "Enter your name" });
  if (!EMAIL.test(data.email)) errors.push({ field: "email", message: "Enter a valid email" });
  if (data.message.length < 10) errors.push({ field: "message", message: "Write a message (10+ characters)" });
  if (errors.length) throw Object.assign(new ApiError(400, "Please check the form."), { details: errors });
  await prisma.contactMessage.create({ data });
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (to) {
    sendMail({
      to, replyTo: data.email, subject: `Contact form: ${data.subject || data.name}`,
      text: `${data.name} <${data.email}> ${data.phone}\n\n${data.message}`,
      html: `<p><strong>${escape(data.name)}</strong> &lt;${escape(data.email)}&gt; ${escape(data.phone)}</p><p>${escape(data.message).replace(/\n/g, "<br>")}</p>`,
    }).catch(() => {});
  }
  return NextResponse.json({ ok: true }, { status: 201 });
});
