import Link from "next/link";
import prisma from "@/utils/db";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, STATUS_TONE, money, type OrderStatus } from "@/lib/store-config";

type Props = { searchParams: Promise<{ status?: string; q?: string }> };

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { status = "", q = "" } = await searchParams;
  const query = q.trim();
  const where = {
    ...(status && (ORDER_STATUSES as readonly string[]).includes(status) ? { status } : {}),
    ...(query ? { OR: [{ orderNumber: { contains: query.toUpperCase() } }, { email: { contains: query.toLowerCase() } }, { name: { contains: query } }, { lastname: { contains: query } }, { phone: { contains: query } }] } : {}),
  };
  const [orders, counts] = await Promise.all([
    prisma.customer_order.findMany({ where, orderBy: { dateTime: "desc" }, take: 200, include: { _count: { select: { products: true } } } }),
    prisma.customer_order.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const total = counts.reduce((sum, c) => sum + c._count, 0);
  const tab = (value: string, label: string, count: number) => <Link key={value} href={`/admin/orders${value ? `?status=${value}` : ""}`} className={`rounded-full px-3.5 py-1.5 text-[13px] ${status === value ? "bg-espresso text-white" : "bg-white text-charcoal hover:bg-ivory"} border border-sand`}>{label} <span className="opacity-70">{count}</span></Link>;

  return <div>
    <h1 className="font-editorial text-[34px] leading-tight">Orders</h1>
    <p className="mt-1 text-[14px] text-warmgrey">All orders are Cash on Delivery. New orders need confirming.</p>
    <div className="mt-5 flex flex-wrap gap-2">
      {tab("", "All", total)}
      {ORDER_STATUSES.map((s) => tab(s, ORDER_STATUS_LABEL[s], countOf(s)))}
    </div>
    <form className="mt-4">{status && <input type="hidden" name="status" value={status} />}<input name="q" defaultValue={query} placeholder="Search order number, name, email or phone…" className="w-full max-w-md rounded-md border border-sand bg-white px-3 py-2.5 text-[15px] outline-none focus:border-charcoal" /></form>

    {orders.length === 0 ? <div className="mt-5 rounded-lg border border-dashed border-sand bg-white p-10 text-center">
      <p className="font-editorial text-2xl">No orders {status || query ? "match" : "yet"}</p>
      <p className="mt-2 text-[14px] text-warmgrey">Orders placed at checkout appear here instantly.</p>
    </div> : <div className="mt-5 overflow-x-auto rounded-lg border border-sand bg-white">
      <table className="w-full min-w-[720px] text-left text-[14px]">
        <thead className="border-b border-sand bg-ivory/60 text-[12px] uppercase tracking-[.08em] text-warmgrey">
          <tr><th className="px-4 py-3">Order</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-sand">
          {orders.map((o) => <tr key={o.id} className="hover:bg-ivory/40">
            <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">{o.orderNumber}</Link></td>
            <td className="px-4 py-3 text-warmgrey">{o.dateTime?.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
            <td className="px-4 py-3">{o.name} {o.lastname}<span className="block text-[12px] text-warmgrey">{o.city}, {o.country}</span></td>
            <td className="px-4 py-3 text-warmgrey">{o._count.products}</td>
            <td className="px-4 py-3 font-medium">{money(o.total)}</td>
            <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[12px] font-medium ${STATUS_TONE[o.status] ?? STATUS_TONE.pending}`}>{ORDER_STATUS_LABEL[o.status as OrderStatus] ?? o.status}</span></td>
          </tr>)}
        </tbody>
      </table>
    </div>}
  </div>;
}
