import Image from "next/image";
import Link from "next/link";
import ProductCard, { type ProductCardData } from "@/components/ProductCard";
import ShopGrid from "@/components/shop/ShopGrid";

type Props = {
  title: string;
  eyebrow?: string;
  description?: string;
  image?: string;
  crumbs: { href: string; label: string }[];
  links?: { href: string; label: string; active?: boolean }[];
  products: ProductCardData[];
  emptyText?: string;
};

/** Listing page used by categories, collections and Sale: breadcrumb, title, sub-links, product grid. */
export default function CategoryListing({ title, eyebrow, description, image, crumbs, links = [], products, emptyText = "New styles coming soon" }: Props) {
  return <main className="bg-white pb-20 text-charcoal">
    {image && <section className="relative flex min-h-[300px] items-end overflow-hidden sm:min-h-[400px]">
      <Image src={image} alt={title} fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/25 to-transparent" />
      <div className="relative px-5 pb-10 text-white sm:px-8 sm:pb-14">
        {eyebrow && <p className="text-[11px] font-medium uppercase tracking-[.14em] text-white/90">{eyebrow}</p>}
        <h1 className="font-editorial mt-3 text-[40px] leading-tight sm:text-[56px]">{title}</h1>
        {description && <p className="mt-3 max-w-xl text-[15px] leading-[1.7] text-white/90">{description}</p>}
      </div>
    </section>}
    <div className="px-5 pt-8 sm:px-8">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[.14em] text-warmgrey">
        {crumbs.map((c, i) => <span key={c.href}>{i > 0 && <span className="mx-2">/</span>}{i < crumbs.length - 1 ? <Link href={c.href} className="hover:text-espresso">{c.label}</Link> : <span className="text-charcoal">{c.label}</span>}</span>)}
      </nav>
      {!image && <>
        <h1 className="font-editorial mt-5 text-[40px] leading-tight sm:text-[48px]">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-warmgrey">{description}</p>}
      </>}
      {links.length > 0 && <div className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
        {links.map((l) => <Link key={l.href} href={l.href} aria-current={l.active ? "page" : undefined} className={`shrink-0 rounded-full border px-4 py-2 text-[13px] transition ${l.active ? "border-espresso bg-espresso text-white" : "border-sand text-charcoal hover:border-charcoal"}`}>{l.label}</Link>)}
      </div>}
      <div className="mt-6">
        {products.length ? <ShopGrid toolbarStart={<p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{products.length} {products.length === 1 ? "style" : "styles"}</p>}>
          {products.map((item) => <ProductCard key={item.id} item={item} />)}
        </ShopGrid> : <div className="py-20 text-center">
          <p className="font-editorial text-3xl">{emptyText}</p>
          <Link href="/shop" className="mt-8 inline-block bg-espresso px-8 py-3.5 text-[12px] font-medium uppercase tracking-[.12em] text-white hover:bg-ink">Shop all</Link>
        </div>}
      </div>
    </div>
  </main>;
}
