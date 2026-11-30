import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { Accordion } from "@/components/InfoPage";
import { STORE, money } from "@/lib/store-config";

export const metadata: Metadata = { title: "FAQ | LUMZAE", description: "Answers about ordering, Cash on Delivery, shipping, returns, sizing and caring for your LUMZAE boots." };

export default function FaqPage() {
  const groups: { title: string; items: { q: string; a: React.ReactNode }[] }[] = [
    { title: "Orders & payment", items: [
      { q: "How do I pay?", a: <>All orders are <strong>Cash on Delivery</strong>: you pay in cash when your order arrives. Please have the exact amount ready — it&apos;s shown on your order confirmation.</> },
      { q: "Do I need an account to order?", a: "No. Simply add items to your cart and check out with your name, address and phone number." },
      { q: "How do I know my order went through?", a: <>You&apos;ll see a confirmation page with your order number, and we&apos;ll email you a copy. You can check its progress anytime on <Link href="/track-order" className="underline">Track your order</Link>.</> },
      { q: "Can I change or cancel my order?", a: <>Yes, as long as it hasn&apos;t shipped. <Link href="/contact" className="underline">Contact us</Link> with your order number as soon as possible.</> },
    ] },
    { title: "Shipping & returns", items: [
      { q: "How much is shipping?", a: <>Standard shipping is free on orders over {money(STORE.freeShippingThreshold)}. Below that, a flat {money(STORE.flatShipping)} fee applies.</> },
      { q: "How long does delivery take?", a: "Most orders arrive within 5–12 days. We'll email you when your order ships." },
      { q: "What is your return policy?", a: <>You can return or exchange unworn items in their original condition within {STORE.returnDays} days of delivery. See <Link href="/shipping-returns" className="underline">Shipping & returns</Link> for details.</> },
    ] },
    { title: "Sizing & care", items: [
      { q: "How do your boots fit?", a: <>Most customers order their usual shoe size. If you&apos;re between sizes, choose the larger one. Our <Link href="/size-guide" className="underline">size guide</Link> explains how to measure.</> },
      { q: "How should I care for leather boots?", a: "Wipe off dust and dirt after wear, condition the leather every few months with a neutral cream, keep them away from direct heat and let wet boots dry naturally, stuffed with paper." },
      { q: "Will my boots feel stiff at first?", a: "Quality leather boots can feel snug for the first few wears. The leather gradually softens and shapes itself to your foot." },
    ] },
  ];
  return <InfoPage title="Frequently asked questions" intro="Can't find what you're looking for? Our team is happy to help.">
    <div className="space-y-12">
      {groups.map((g) => <section key={g.title}><h2 className="font-editorial mb-4 text-[28px]">{g.title}</h2><Accordion items={g.items} /></section>)}
    </div>
    <p className="mt-12 text-[15px] text-warmgrey">Still have a question? <Link href="/contact" className="text-charcoal underline underline-offset-4">Contact us</Link>.</p>
  </InfoPage>;
}
