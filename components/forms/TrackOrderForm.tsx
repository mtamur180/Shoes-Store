"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicField, postForm, publicInput, submitButton } from "./FormBits";

export default function TrackOrderForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    const result = await postForm("/api/orders/track", { email, orderNumber });
    setBusy(false);
    if (result.ok && result.data.url) router.push(result.data.url);
    else setError(result.error);
  };

  return <form onSubmit={submit} noValidate className="space-y-5">
    <PublicField id="orderNumber" label="Order number"><input id="orderNumber" className={publicInput()} placeholder="e.g. LZ123456" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} maxLength={20} autoCapitalize="characters" /></PublicField>
    <PublicField id="email" label="Email used for the order"><input id="email" type="email" autoComplete="email" className={publicInput()} value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} /></PublicField>
    {error && <p role="alert" className="text-[14px] text-red-700">{error}</p>}
    <button type="submit" className={submitButton} disabled={busy || !email || !orderNumber}>{busy ? "Looking up…" : "Track order"}</button>
  </form>;
}
