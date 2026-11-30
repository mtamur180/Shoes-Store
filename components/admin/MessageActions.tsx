"use client";
import { useRouter } from "next/navigation";
import { api, btnDanger, btnSecondary } from "./ui";

export default function MessageActions({ id, handled }: { id: string; handled: boolean }) {
  const router = useRouter();
  return <div className="flex gap-2">
    <button type="button" className={btnSecondary} onClick={async () => { if (await api(`/api/admin/messages/${id}`, { method: "PUT", body: { handled: !handled } })) router.refresh(); }}>{handled ? "Mark as new" : "Mark handled"}</button>
    <button type="button" className={btnDanger} onClick={async () => { if (confirm("Delete this message?") && (await api(`/api/admin/messages/${id}`, { method: "DELETE" }))) router.refresh(); }}>Delete</button>
  </div>;
}
