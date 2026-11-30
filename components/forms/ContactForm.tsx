"use client";
import { useState } from "react";
import { PublicField, postForm, publicInput, submitButton } from "./FormBits";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending"); setError("");
    const result = await postForm("/api/contact", form);
    if (result.ok) { setStatus("sent"); return; }
    setStatus("idle"); setErrors(result.fieldErrors); setError(Object.keys(result.fieldErrors).length ? "" : result.error);
  };

  if (status === "sent") return <div role="status" className="rounded-md bg-ivory p-8 text-center">
    <p className="font-editorial text-[28px]">Thank you, {form.name.split(" ")[0]}.</p>
    <p className="mt-2 text-[15px] text-warmgrey">We&apos;ve received your message and will reply to {form.email} as soon as we can — usually within one business day.</p>
  </div>;

  return <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
    <PublicField id="name" label="Name" error={errors.name}><input id="name" autoComplete="name" className={publicInput(errors.name)} value={form.name} onChange={set("name")} maxLength={80} /></PublicField>
    <PublicField id="email" label="Email" error={errors.email}><input id="email" type="email" autoComplete="email" className={publicInput(errors.email)} value={form.email} onChange={set("email")} maxLength={200} /></PublicField>
    <PublicField id="phone" label="Phone" optional><input id="phone" type="tel" autoComplete="tel" className={publicInput()} value={form.phone} onChange={set("phone")} maxLength={40} /></PublicField>
    <PublicField id="subject" label="Subject" optional><input id="subject" className={publicInput()} value={form.subject} onChange={set("subject")} maxLength={120} placeholder="e.g. Sizing, an order, a return" /></PublicField>
    <div className="sm:col-span-2">
      <PublicField id="message" label="Message" error={errors.message}><textarea id="message" rows={6} className={`${publicInput(errors.message)} h-auto py-3`} value={form.message} onChange={set("message")} maxLength={4000} /></PublicField>
    </div>
    {/* Hidden from people; bots fill it in */}
    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} className="hidden" aria-hidden="true" />
    {error && <p role="alert" className="text-[14px] text-red-700 sm:col-span-2">{error}</p>}
    <div className="sm:col-span-2"><button type="submit" className={submitButton} disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button></div>
  </form>;
}
