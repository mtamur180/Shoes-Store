import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/utils/db";
import { ORDER_STATUS_LABEL, STATUS_TONE, money, type OrderStatus } from "@/lib/store-config";
import { mailConfigured } from "@/lib/mailer";
import OrderStatusControl from "@/components/admin/OrderStatusControl";

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const order = await prisma.customer_order.findUnique({ where: { id: (await params).id }, include: { products: true } });
  if (!order) notFound();

  return <div className="max-w-5xl">
    <Link href="/admin/orders" className="text-[13px] text-warmgrey hover:text-charcoal">← All orders</Link>
    <div className="mt-2 flex flex-wrap items-center gap-3">
      <h1 className="font-editorial text-[34px] leading-tight">Order {order.orderNumber}</h1>
      <span className={`rounded-full px-3 py-1 text-[13px] font-medium ${STATUS_TONE[order.status] ?? STATUS_TONE.pending}`}>{ORDER_STATUS_LABEL[order.status as OrderStatus] ?? order.status}</span>
    </div>
    <p className="mt-1 text-[14px] text-warmgrey">Placed {order.dateTime?.toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })} · Cash on Delivery</p>

    <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <section className="rounded-lg border border-sand bg-white p-5">
          <h2 className="text-[15px] font-medium">Items</h2>
          <ul className="mt-3 divide-y divide-sand">
            {order.products.map((line) => <li key={line.id} className="flex items-center gap-4 py-3">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded bg-ivory">{line.image && <Image src={line.image} alt="" fill sizes="64px" className="object-cover" />}</span>
              <div className="flex-1">
                <Link href={`/admin/products/${line.productId}`} className="font-medium hover:underline">{line.title || "Product"}</Link>
                <p className="text-[13px] text-warmgrey">{[line.color, line.size && `Size ${line.size}`].filter(Boolean).join(" · ") || "—"}</p>
              </div>
              <p className="text-[14px] text-warmgrey">{line.quantity} × {money(line.price)}</p>
              <p className="w-20 text-right font-medium">{money(line.price * line.quantity)}</p>
            </li>)}
          </ul>
          <dl className="mt-3 space-y-1.5 border-t border-sand pt-3 text-[14px]">
            <div className="flex justify-between"><dt className="text-warmgrey">Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-warmgrey">Shipping</dt><dd>{order.shippingCost ? money(order.shippingCost) : "Free"}</dd></div>
            <div className="flex justify-between text-[16px] font-medium"><dt>Total to collect (cash)</dt><dd>{money(order.total)}</dd></div>
          </dl>
        </section>
        {order.orderNotice && <section className="rounded-lg border border-sand bg-white p-5"><h2 className="text-[15px] font-medium">Customer note</h2><p className="mt-2 whitespace-pre-line text-[14px] text-warmgrey">{order.orderNotice}</p></section>}
      </div>

      <div className="space-y-5">
        <section className="rounded-lg border border-sand bg-white p-5">
          <h2 className="mb-3 text-[15px] font-medium">Status</h2>
          <OrderStatusControl orderId={order.id} status={order.status} mailConfigured={mailConfigured()} />
        </section>
        <section className="rounded-lg border border-sand bg-white p-5 text-[14px] leading-relaxed">
          <h2 className="text-[15px] font-medium">Customer</h2>
          <p className="mt-2">{order.name} {order.lastname}</p>
          <p><a className="text-cognac underline" href={`mailto:${order.email}`}>{order.email}</a></p>
          <p><a className="text-cognac underline" href={`tel:${order.phone}`}>{order.phone}</a></p>
          <h2 className="mt-4 text-[15px] font-medium">Delivery address</h2>
          <p className="mt-2 text-warmgrey">{order.company && <>{order.company}<br /></>}{order.adress}{order.apartment && <>, {order.apartment}</>}<br />{order.postalCode} {order.city}<br />{order.country}</p>
        </section>
      </div>
    </div>
  </div>;
}
