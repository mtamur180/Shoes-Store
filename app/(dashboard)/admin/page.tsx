import Link from "next/link";
import prisma from "@/utils/db";
import { ORDER_STATUS_LABEL, STATUS_TONE, money, type OrderStatus } from "@/lib/store-config";
import { mailConfigured } from "@/lib/mailer";

export default async function AdminDashboardPage() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [newOrders, recent, revenue, productCount, draftCount, lowStock, pendingReviews, newMessages, totalOrders] = await Promise.all([
    prisma.customer_order.count({ where: { status: "pending" } }),
    prisma.customer_order.findMany({ orderBy: { dateTime: "desc" }, take: 8 }),
    prisma.customer_order.aggregate({ where: { dateTime: { gte: since }, status: { not: "cancelled" } }, _sum: { total: true }, _count: true }),
    prisma.product.count({ where: { isPublished: true } }),
    prisma.product.count({ where: { isPublished: false } }),
    prisma.productSize.findMany({ where: { stock: { lte: 2 }, variant: { product: { isPublished: true } } }, take: 12, orderBy: { stock: "asc" }, include: { variant: { select: { color: true, product: { select: { id: true, title: true } } } } } }),
    prisma.review.count({ where: { status: "pending" } }),
    prisma.contactMessage.count({ where: { handled: false } }),
    prisma.customer_order.count(),
  ]);
  const deliveredCash = await prisma.customer_order.aggregate({ where: { status: "delivered", dateTime: { gte: since } }, _sum: { total: true } });

  const stat = (label: string, value: string | number, href?: string, hint?: string) => {
    const body = <><p className="text-[12px] uppercase tracking-[.1em] text-warmgrey">{label}</p><p className="font-editorial mt-2 text-[34px] leading-none">{value}</p>{hint && <p className="mt-2 text-[12px] text-warmgrey">{hint}</p>}</>;
    return href ? <Link href={href} className="rounded-lg border border-sand bg-white p-5 hover:border-charcoal">{body}</Link> : <div className="rounded-lg border border-sand bg-white p-5">{body}</div>;
  };

  return <div>
    <h1 className="font-editorial text-[34px] leading-tight">Dashboard</h1>
    <p className="mt-1 text-[14px] text-warmgrey">Last 30 days unless noted.</p>

    {!mailConfigured() && <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-[14px] text-amber-900">
      Order emails are off. Add your mailbox settings (SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_FROM, ORDER_NOTIFY_EMAIL) to the server&apos;s environment to email customers and get new-order alerts.
    </div>}

    <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stat("New orders", newOrders, "/admin/orders?status=pending", "Waiting for confirmation")}
      {stat("Orders (30 days)", revenue._count, "/admin/orders", `${totalOrders} all time`)}
      {stat("Order value (30 days)", money(revenue._sum.total ?? 0), undefined, "Excluding cancelled")}
      {stat("Cash collected (30 days)", money(deliveredCash._sum.total ?? 0), undefined, "Delivered orders")}
      {stat("Products live", productCount, "/admin/products", draftCount ? `${draftCount} draft${draftCount === 1 ? "" : "s"}` : undefined)}
      {stat("Reviews to approve", pendingReviews, "/admin/reviews?status=pending")}
      {stat("Unread messages", newMessages, "/admin/messages")}
      {stat("Low-stock sizes", lowStock.length, undefined, "2 or fewer left")}
    </div>

    <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <section className="rounded-lg border border-sand bg-white p-5">
        <div className="flex items-center justify-between"><h2 className="text-[15px] font-medium">Latest orders</h2><Link href="/admin/orders" className="text-[13px] text-cognac underline">All orders</Link></div>
        {recent.length === 0 ? <p className="mt-3 text-[14px] text-warmgrey">No orders yet.</p> : <ul className="mt-3 divide-y divide-sand">
          {recent.map((o) => <li key={o.id}><Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 py-2.5 text-[14px] hover:bg-ivory/40">
            <span className="w-20 font-medium">{o.orderNumber}</span>
            <span className="flex-1 truncate text-warmgrey">{o.name} {o.lastname}</span>
            <span>{money(o.total)}</span>
            <span className={`w-24 rounded-full px-2 py-0.5 text-center text-[12px] ${STATUS_TONE[o.status] ?? STATUS_TONE.pending}`}>{ORDER_STATUS_LABEL[o.status as OrderStatus] ?? o.status}</span>
          </Link></li>)}
        </ul>}
      </section>
      <section className="rounded-lg border border-sand bg-white p-5">
        <h2 className="text-[15px] font-medium">Low stock</h2>
        {lowStock.length === 0 ? <p className="mt-3 text-[14px] text-warmgrey">All sizes have more than 2 in stock.</p> : <ul className="mt-3 divide-y divide-sand">
          {lowStock.map((s) => <li key={s.id}><Link href={`/admin/products/${s.variant.product.id}`} className="flex justify-between gap-3 py-2 text-[14px] hover:bg-ivory/40">
            <span className="truncate">{s.variant.product.title} <span className="text-warmgrey">· {s.variant.color} · {s.size}</span></span>
            <span className={s.stock === 0 ? "font-medium text-red-700" : "text-amber-700"}>{s.stock === 0 ? "Sold out" : `${s.stock} left`}</span>
          </Link></li>)}
        </ul>}
      </section>
    </div>
  </div>;
}
