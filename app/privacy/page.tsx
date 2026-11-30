import type { Metadata } from "next";
import InfoPage, { InfoSection } from "@/components/InfoPage";
import { STORE } from "@/lib/store-config";

export const metadata: Metadata = { title: "Privacy Policy | LUMZAE" };

// DRAFT — please have this reviewed for your country's privacy laws before launch.
export default function PrivacyPage() {
  return <InfoPage title="Privacy policy" intro="This policy explains what personal information LUMZAE collects, how we use it and the choices you have. Last updated: December 2026.">
    <InfoSection title="What we collect">
      <p><strong className="font-medium text-charcoal">When you order:</strong> your name, email, phone number, delivery address and any note you add, plus the items you bought.</p>
      <p><strong className="font-medium text-charcoal">When you contact us or write a review:</strong> your name, email, (optional) phone number and your message or review.</p>
      <p><strong className="font-medium text-charcoal">Technical data:</strong> basic information your browser sends (such as IP address) to keep the site secure and prevent abuse. Your cart is stored in your own browser.</p>
    </InfoSection>
    <InfoSection title="How we use it">
      <ul className="list-disc space-y-2 pl-5">
        <li>To process, deliver and support your order, and to email you about it.</li>
        <li>To answer your questions and handle returns.</li>
        <li>To publish reviews you submit (with your first name only) once approved.</li>
        <li>To protect the site against fraud and abuse.</li>
      </ul>
      <p>We don&apos;t sell your personal information.</p>
    </InfoSection>
    <InfoSection title="Who we share it with">
      <p>Only with the services needed to run the shop — for example our hosting provider, email provider and delivery partners — and only what they need to do their job.</p>
    </InfoSection>
    <InfoSection title="How long we keep it">
      <p>Order records are kept as long as required for accounting and legal purposes. Messages are kept as long as needed to help you.</p>
    </InfoSection>
    <InfoSection title="Your choices">
      <p>You can ask to see, correct or delete your personal information at any time by writing to <a href={`mailto:${STORE.supportEmail}`} className="text-charcoal underline">{STORE.supportEmail}</a>.</p>
    </InfoSection>
  </InfoPage>;
}
