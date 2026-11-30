"use client";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api, btnDanger, btnPrimary, btnSecondary } from "./ui";

export default function ReviewActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const setStatus = async (next: string, message: string) => {
    if (await api(`/api/admin/reviews/${id}`, { method: "PUT", body: { status: next } })) { toast.success(message); router.refresh(); }
  };
  return <div className="flex flex-wrap gap-2">
    {status !== "approved" && <button type="button" className={btnPrimary} onClick={() => setStatus("approved", "Review approved — now visible")}>Approve</button>}
    {status !== "hidden" && <button type="button" className={btnSecondary} onClick={() => setStatus("hidden", "Review hidden")}>Hide</button>}
    <button type="button" className={btnDanger} onClick={async () => { if (confirm("Delete this review permanently?") && (await api(`/api/admin/reviews/${id}`, { method: "DELETE" }))) { toast.success("Review deleted"); router.refresh(); } }}>Delete</button>
  </div>;
}
