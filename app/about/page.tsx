import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Our Story | LUMZAE", description: "LUMZAE makes premium boots and leather goods in exceptional quality, at an honest price." };

export default function AboutPage() {
  return <InfoPage title="Our Story" image="/editorial/ranch-boots.png" intro="LUMZAE began with a simple belief: exceptional leather goods shouldn't come with an impossible price tag.">
    <InfoSection title="Quality, honestly priced">
      <p>We work with experienced bootmakers who have spent generations perfecting their craft. Every pair is cut from carefully selected hides, stitched with care and finished by hand — the same standards you&apos;d expect from the most exclusive names in western footwear.</p>
      <p>By selling directly to you, without layers of middlemen, we can offer that craftsmanship at a fair, moderate price.</p>
    </InfoSection>
    <InfoSection title="Made to be worn">
      <p>Our boots are built for real life: long days, open roads and evenings that run late. Full-grain leathers soften and shape themselves to you, developing a patina that tells your story over the years.</p>
    </InfoSection>
    <InfoSection title="Beyond boots">
      <p>Boots are where we started. Over time, LUMZAE will grow into more premium categories — always with the same promise of quality you can feel and a price that makes sense.</p>
    </InfoSection>
    <div className="mt-6 grid gap-3 sm:grid-cols-2">
      <div className="relative aspect-[4/5] overflow-hidden"><Image src="/editorial/holiday-lifestyle.png" alt="LUMZAE boots in everyday life" fill sizes="(min-width:640px) 384px, 100vw" className="object-cover" /></div>
      <div className="relative aspect-[4/5] overflow-hidden"><Image src="/editorial/western-hero.png" alt="Hand-finished LUMZAE leather boot" fill sizes="(min-width:640px) 384px, 100vw" className="object-cover" /></div>
    </div>
    <Link href="/shop" className="mt-10 inline-block bg-espresso px-9 py-4 text-[12px] font-medium uppercase tracking-[.12em] text-white hover:bg-ink">Shop the collection</Link>
  </InfoPage>;
}
