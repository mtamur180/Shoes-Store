import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/InfoPage";
import { STORE } from "@/lib/store-config";

export const metadata: Metadata = { title: "Terms of Service | LUMZAE" };

// DRAFT — please have this reviewed for your country's consumer laws before launch.
export default function TermsPage() {
  return <InfoPage title="Terms of service" intro="These terms apply to your use of this website and to orders placed with LUMZAE. Last updated: December 2026.">
    <InfoSection title="Orders">
      <p>Placing an order is an offer to buy. We confirm orders by email or phone; we may decline or cancel an order (for example if an item is unavailable or a price was shown in error), in which case you won&apos;t be charged.</p>
    </InfoSection>
    <InfoSection title="Prices & payment">
      <p>Prices are shown in {STORE.currency} and include the product price; shipping is shown at checkout. Payment is made in cash on delivery (Cash on Delivery). Please have the amount due ready when your order arrives.</p>
    </InfoSection>
    <InfoSection title="Delivery">
      <p>Delivery times are estimates. Risk in the goods passes to you on delivery. If you refuse a Cash on Delivery order without a valid reason, we may decline future Cash on Delivery orders.</p>
    </InfoSection>
    <InfoSection title="Returns">
      <p>Returns and exchanges are handled as described in our <Link href="/shipping-returns" className="text-charcoal underline">Shipping & returns</Link> policy. This doesn&apos;t affect your statutory rights.</p>
    </InfoSection>
    <InfoSection title="Products">
      <p>Natural leathers vary in grain and colour, so your item may differ slightly from the photos. These natural characteristics aren&apos;t defects.</p>
    </InfoSection>
    <InfoSection title="Reviews">
      <p>By submitting a review you confirm it reflects your genuine experience. We may decline or remove reviews that are offensive, misleading or unrelated to the product.</p>
    </InfoSection>
    <InfoSection title="Contact">
      <p>Questions about these terms? Write to <a href={`mailto:${STORE.supportEmail}`} className="text-charcoal underline">{STORE.supportEmail}</a>.</p>
    </InfoSection>
  </InfoPage>;
}
