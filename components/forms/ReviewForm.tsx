"use client";
import { useState } from "react";
import { PublicField, postForm, publicInput, submitButton } from "./FormBits";

export default function ReviewForm({ productId, productTitle }: { productId: string; productTitle: string }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", rating: 0, title: "", body: "", website: "" });
  const [hover, setHover] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending"); setError("");
    const result = await postForm("/api/reviews", { ...form, productId });
    if (result.ok) { setStatus("sent"); return; }
    setStatus("idle"); setErrors(result.fieldErrors); setError(Object.keys(result.fieldErrors).length ? "" : result.error);
  };

  if (status === "sent") return <p role="status" className="rounded-md bg-ivory p-6 text-[15px] text-charcoal">Thank you for your review! It will appear here once it&apos;s been checked.</p>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="border border-charcoal px-8 py-3.5 text-[12px] font-medium uppercase tracking-[.12em] hover:bg-ivory">Write a review</button>;

  return <form onSubmit={submit} noValidate className="grid max-w-2xl gap-5 rounded-md border border-sand p-5 sm:grid-cols-2 sm:p-7">
    <p className="font-editorial text-[24px] sm:col-span-2">Review {productTitle}</p>
    <fieldset className="sm:col-span-2">
      <legend className="mb-1.5 text-[13px] text-warmgrey">Your rating</legend>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} star${n === 1 ? "" : "s"}`} aria-pressed={form.rating === n} onMouseEnter={() => setHover(n)} onClick={() => setForm({ ...form, rating: n })} className={`text-[30px] leading-none ${(hover || form.rating) >= n ? "text-gold" : "text-sand"}`}>★</button>)}
      </div>
      {errors.rating && <p className="mt-1.5 text-[13px] text-red-700">{errors.rating}</p>}
    </fieldset>
    <PublicField id="review-name" label="Name (shown with your review)" error={errors.name}><input id="review-name" className={publicInput(errors.name)} value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} /></PublicField>
    <PublicField id="review-email" label="Email (never shown)" error={errors.email}><input id="review-email" type="email" className={publicInput(errors.email)} value={form.email} maxLength={200} onChange={(e) => setForm({ ...form, email: e.target.value })} /></PublicField>
    <div className="sm:col-span-2"><PublicField id="review-title" label="Title" optional><input id="review-title" className={publicInput()} value={form.title} maxLength={120} onChange={(e) => setForm({ ...form, title: e.target.value })} /></PublicField></div>
    <div className="sm:col-span-2"><PublicField id="review-body" label="Your review" error={errors.body}><textarea id="review-body" rows={5} className={`${publicInput(errors.body)} h-auto py-3`} value={form.body} maxLength={2000} onChange={(e) => setForm({ ...form, body: e.target.value })} /></PublicField></div>
    <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="hidden" aria-hidden="true" />
    {error && <p role="alert" className="text-[14px] text-red-700 sm:col-span-2">{error}</p>}
    <div className="flex flex-wrap gap-3 sm:col-span-2">
      <button type="submit" className={submitButton} disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Submit review"}</button>
      <button type="button" onClick={() => setOpen(false)} className="px-4 text-[13px] text-warmgrey underline">Cancel</button>
    </div>
  </form>;
}
