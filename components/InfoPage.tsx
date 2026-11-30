import Image from "next/image";
import Link from "next/link";

/** Shared layout for content pages (About, FAQ, policies…): breadcrumb, serif title, intro, readable column. */
export default function InfoPage({ title, intro, image, children, wide = false }: { title: string; intro?: string; image?: string; children: React.ReactNode; wide?: boolean }) {
  return <main className="bg-white text-charcoal">
    {image && <div className="relative h-[260px] sm:h-[380px]"><Image src={image} alt="" fill priority sizes="100vw" className="object-cover" /></div>}
    <div className={`mx-auto px-5 pb-24 pt-10 sm:px-8 ${wide ? "max-w-5xl" : "max-w-3xl"}`}>
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[.14em] text-warmgrey">
        <Link href="/" className="hover:text-espresso">Home</Link><span className="mx-2">/</span><span className="text-charcoal">{title}</span>
      </nav>
      <h1 className="font-editorial mt-5 text-[40px] leading-tight sm:text-[52px]">{title}</h1>
      {intro && <p className="mt-4 text-[17px] leading-[1.7] text-warmgrey">{intro}</p>}
      <div className="info-content mt-10">{children}</div>
    </div>
  </main>;
}

export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="border-t border-sand py-8 first:border-t-0 first:pt-0">
    <h2 className="font-editorial text-[28px] leading-tight">{title}</h2>
    <div className="mt-4 space-y-4 text-[15px] leading-[1.7] text-warmgrey">{children}</div>
  </section>;
}

/** Collapsible question/answer list (native <details>, works without JavaScript). */
export function Accordion({ items }: { items: { q: string; a: React.ReactNode }[] }) {
  return <div className="divide-y divide-sand border-y border-sand">
    {items.map((item) => <details key={item.q} className="group py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] text-charcoal [&::-webkit-details-marker]:hidden">
        {item.q}<span aria-hidden="true" className="text-xl leading-none text-warmgrey transition group-open:rotate-45">+</span>
      </summary>
      <div className="mt-3 text-[15px] leading-[1.7] text-warmgrey">{item.a}</div>
    </details>)}
  </div>;
}
