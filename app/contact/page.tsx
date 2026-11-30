import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import ContactForm from "@/components/forms/ContactForm";
import { STORE } from "@/lib/store-config";

export const metadata: Metadata = { title: "Contact | LUMZAE", description: "Questions about sizing, an order or a return? Get in touch with LUMZAE." };

export default function ContactPage() {
  return <InfoPage title="Contact us" wide intro="Questions about sizing, your order or a return? Send us a message and we'll get back to you, usually within one business day.">
    <div className="grid gap-12 lg:grid-cols-[1fr_300px]">
      <ContactForm />
      <aside className="space-y-6 text-[15px] leading-[1.7] text-warmgrey">
        <div><h2 className="text-[11px] font-medium uppercase tracking-[.14em] text-charcoal">Email</h2><a href={`mailto:${STORE.supportEmail}`} className="mt-1 block text-charcoal underline underline-offset-4">{STORE.supportEmail}</a></div>
        {STORE.supportPhone && <div><h2 className="text-[11px] font-medium uppercase tracking-[.14em] text-charcoal">Phone / WhatsApp</h2><a href={`tel:${STORE.supportPhone.replace(/\s/g, "")}`} className="mt-1 block text-charcoal underline underline-offset-4">{STORE.supportPhone}</a></div>}
        {STORE.address && <div><h2 className="text-[11px] font-medium uppercase tracking-[.14em] text-charcoal">Address</h2><p className="mt-1 whitespace-pre-line">{STORE.address}</p></div>}
        <div><h2 className="text-[11px] font-medium uppercase tracking-[.14em] text-charcoal">Quick help</h2>
          <ul className="mt-1 space-y-1">
            <li><Link href="/track-order" className="underline underline-offset-4 hover:text-espresso">Track your order</Link></li>
            <li><Link href="/size-guide" className="underline underline-offset-4 hover:text-espresso">Size guide</Link></li>
            <li><Link href="/shipping-returns" className="underline underline-offset-4 hover:text-espresso">Shipping & returns</Link></li>
            <li><Link href="/faq" className="underline underline-offset-4 hover:text-espresso">FAQ</Link></li>
          </ul>
        </div>
      </aside>
    </div>
  </InfoPage>;
}
