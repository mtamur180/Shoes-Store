"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { api, btnDanger, btnPrimary, btnSecondary } from "./ui";

const NEXT_STEP: Record<string, { status: string; label: string } | undefined> = {
  pending: { status: "confirmed", label: "Confirm order" },
  confirmed: { status: "shipped", label: "Mark as shipped" },
  shipped: { status: "delivered", label: "Mark as delivered (cash received)" },
};

/** Moves an order through New → Confirmed → Shipped → Delivered, or cancels / re-opens it. */
export default function OrderStatusControl({ orderId, status, mailConfigured }: { orderId: string; status: string; mailConfigured: boolean }) {
  const router = useRouter();
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);

  const change = async (next: string, confirmText?: string) => {
    if (confirmText && !confirm(confirmText)) return;
    setBusy(true);
    const result = await api(`/api/admin/orders/${orderId}`, { method: "PUT", body: { status: next, notifyCustomer: notify } });
    setBusy(false);
    if (result) { toast.success("Order updated"); router.refresh(); }
  };
  const step = NEXT_STEP[status];

  return <div className="space-y-3">
    {step && <button type="button" className={`${btnPrimary} w-full`} disabled={busy} onClick={() => change(step.status)}>{step.label}</button>}
    {status === "cancelled"
      ? <button type="button" className={`${btnSecondary} w-full`} disabled={busy} onClick={() => change("pending", "Re-open this order? Its items will be taken out of stock again.")}>Re-open order</button>
      : status !== "delivered" && <button type="button" className={`${btnDanger} w-full`} disabled={busy} onClick={() => change("cancelled", "Cancel this order? Its items go back into stock.")}>Cancel order</button>}
    {status !== "pending" && status !== "cancelled" && <button type="button" className="w-full text-[13px] text-warmgrey underline" disabled={busy} onClick={() => change("pending", "Move this order back to New?")}>Move back to New</button>}
    <label className="flex items-center gap-2 text-[13px] text-warmgrey">
      <input type="checkbox" className="accent-espresso" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
      Email the customer about the change{!mailConfigured && " (email isn't set up yet)"}
    </label>
  </div>;
}
