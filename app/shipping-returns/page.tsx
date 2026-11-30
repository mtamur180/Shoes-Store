import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/InfoPage";
import { STORE, money } from "@/lib/store-config";

export const metadata: Metadata = { title: "Shipping & Returns | LUMZAE", description: "Shipping costs, delivery times, Cash on Delivery and our 30-day returns & exchanges." };

export default function ShippingReturnsPage() {
  return <InfoPage title="Shipping & returns" intro={`Free standard shipping on orders over ${money(STORE.freeShippingThreshold)}, Cash on Delivery, and ${STORE.returnDays}-day returns & exchanges.`}>
    <InfoSection title="Shipping">
      <p><strong className="font-medium text-charcoal">Free standard shipping</strong> on orders over {money(STORE.freeShippingThreshold)}. Orders below that ship for a flat {money(STORE.flatShipping)}.</p>
      <p>Orders are usually confirmed within one business day and delivered within 5–12 days. We&apos;ll email you when your order ships. You can follow it anytime on <Link href="/track-order" className="text-charcoal underline">Track your order</Link>.</p>
    </InfoSection>
    <InfoSection title="Cash on Delivery">
      <p>You pay in cash when your order is delivered. The amount due is shown on your order confirmation and in your confirmation email. Please have the exact amount ready.</p>
    </InfoSection>
    <InfoSection title="Returns & exchanges">
      <p>Not quite right? You can return or exchange items within <strong className="font-medium text-charcoal">{STORE.returnDays} days of delivery</strong>, as long as they&apos;re unworn (tried on indoors only), in their original box and condition.</p>
      <ol className="list-decimal space-y-2 pl-5">
        <li><Link href="/contact" className="text-charcoal underline">Contact us</Link> with your order number and the item you&apos;d like to return or exchange.</li>
        <li>We&apos;ll reply with the return address and instructions.</li>
        <li>Once we receive and check the item, we&apos;ll send your exchange or refund your payment.</li>
      </ol>
      <p>Items marked final sale, and boots that show signs of wear, can&apos;t be returned. Return shipping costs are the customer&apos;s responsibility unless the item arrived damaged or incorrect.</p>
    </InfoSection>
    <InfoSection title="Damaged or wrong item?">
      <p>We&apos;re sorry! <Link href="/contact" className="text-charcoal underline">Contact us</Link> within 7 days of delivery with your order number and a photo, and we&apos;ll make it right at no cost to you.</p>
    </InfoSection>
  </InfoPage>;
}
