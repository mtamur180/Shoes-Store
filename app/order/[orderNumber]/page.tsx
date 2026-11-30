import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/utils/db";
import { ORDER_STATUSES, ORDER_STATUS_LABEL, STORE, money, type OrderStatus } from "@/lib/store-config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order | LUMZAE", robots: { index: false, follow: false } };

type Props = { params: Promise<{ orderNumber: string }>; searchParams: Promise<{ t?: string; new?: string }> };

const STEPS: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];

/** Order page — shown right after checkout ("Thank you") and from the email / order tracking. */
export default async function OrderPage({ params, searchParams }: Props) {
  const { orderNumber } = await params;
  const { t, new: isNew } = await searchParams;
  if (!t) notFound();
  const order = await prisma.customer_order.findFirst({ where: { orderNumber, accessToken: t }, include: { products: true } });
  if (!order) notFound();

  const status = (ORDER_STATUSES as readonly string[]).includes(order.status) ? (order.status as OrderStatus) : "pending";
  const stepIndex = STEPS.indexOf(status);

  return <main className="bg-white px-5 pb-24 pt-12 text-charcoal sm:px-8 lg:pt-16">
    <div className="mx-auto max-w-[1100px]">
      <p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">Order {order.orderNumber}</p>
      <h1 className="font-editorial mt-3 text-[40px] leading-tight sm:text-[48px]">{isNew ? `Thank you, ${order.name}!` : "Your order"}</h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-[1.7] text-warmgrey">
        {isNew
          ? <>We&apos;ve received your order. You&apos;ll pay <strong className="font-medium text-charcoal">{money(order.total)} in cash</strong> when it&apos;s delivered. A confirmation has been sent to {order.email}.</>
          : <>Placed on {order.dateTime?.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}. Payment: Cash on Delivery.</>}
      </p>

      {status === "cancelled"
        ? <p className="mt-8 rounded-md border border-cognac/30 bg-cognac/5 p-4 text-[15px] text-cognac">This order has been cancelled. Questions? Write to {STORE.supportEmail}.</p>
        : <ol className="mt-10 grid grid-cols-4 gap-2" aria-label="Order progress">
          {STEPS.map((step, index) => <li key={step} className="text-center">
            <span className={`block h-1 rounded-full ${index <= stepIndex ? "bg-espresso" : "bg-sand"}`} />
            <span className={`mt-2 block text-[11px] uppercase tracking-[.14em] ${index <= stepIndex ? "text-espresso" : "text-warmgrey/70"}`}>{ORDER_STATUS_LABEL[step]}</span>
          </li>)}
        </ol>}

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="items-heading">
          <h2 id="items-heading" className="text-[11px] font-medium uppercase tracking-[.14em]">Items</h2>
          <ul className="mt-4 divide-y divide-sand border-y border-sand">
            {order.products.map((line) => <li key={line.id} className="flex items-center gap-4 py-5">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-ivory">{line.image && <Image src={line.image} alt={line.title} fill sizes="80px" className="object-cover" />}</div>
              <div className="flex-1">
                <p className="font-editorial text-[20px] leading-tight">{line.title}</p>
                <p className="mt-1 text-[13px] text-warmgrey">{[line.color, line.size && `Size ${line.size}`, `Qty ${line.quantity}`].filter(Boolean).join(" · ")}</p>
              </div>
              <p className="text-[15px]">{money(line.price * line.quantity)}</p>
            </li>)}
          </ul>
        </section>

        <aside className="h-fit space-y-8 bg-ivory p-7">
          <dl className="space-y-3 text-[15px]">
            <div className="flex justify-between"><dt className="text-warmgrey">Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-warmgrey">Shipping</dt><dd>{order.shippingCost ? money(order.shippingCost) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-sand pt-3 text-[17px]"><dt>Total</dt><dd className="font-medium">{money(order.total)}</dd></div>
            <div className="flex justify-between text-[13px] text-warmgrey"><dt>Payment</dt><dd>Cash on Delivery</dd></div>
          </dl>
          <div>
            <h2 className="text-[11px] font-medium uppercase tracking-[.14em]">Delivery address</h2>
            <p className="mt-3 text-[15px] leading-[1.7] text-warmgrey">
              {order.name} {order.lastname}<br />{order.adress}{order.apartment && <>, {order.apartment}</>}<br />{order.postalCode} {order.city}<br />{order.country}<br />{order.phone}
            </p>
          </div>
        </aside>
      </div>

      <div className="mt-12 flex flex-wrap gap-4">
        <Link href="/shop" className="bg-espresso px-8 py-4 text-[12px] font-medium uppercase tracking-[.12em] text-white hover:bg-ink">Continue shopping</Link>
        <Link href="/contact" className="border border-charcoal px-8 py-4 text-[12px] font-medium uppercase tracking-[.12em] hover:bg-ivory">Need help?</Link>
      </div>
    </div>
  </main>;
}
