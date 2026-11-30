import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCollection } from "@/lib/catalog";
import { STORE } from "@/lib/store-config";
import ProductCard from "@/components/ProductCard";
import ShopGrid from "@/components/shop/ShopGrid";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ collectionSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const collection = await getCollection((await params).collectionSlug);
  if (!collection) return { title: "Collection not found | LUMZAE" };
  return {
    title: `${collection.title} | LUMZAE`,
    description: collection.description,
    alternates: { canonical: `${STORE.siteUrl}/collections/${collection.slug}` },
    openGraph: { images: [collection.image] },
  };
}

export default async function CollectionPage({ params }: Props) {
  const collection = await getCollection((await params).collectionSlug);
  if (!collection) notFound();
  const { products } = collection;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: collection.title, description: collection.description,
    mainEntity: { "@type": "ItemList", itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${STORE.siteUrl}/product/${p.slug}` })) },
  };

  return <main className="bg-white pb-20 text-charcoal">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <section className="relative flex min-h-[340px] items-end overflow-hidden sm:min-h-[420px]">
      <Image src={collection.image} alt={collection.title} fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/25 to-transparent" />
      <div className="relative px-5 pb-10 text-white sm:px-8 sm:pb-14">
        {collection.eyebrow && <p className="text-[11px] font-medium uppercase tracking-[.14em] text-white/90">{collection.eyebrow}</p>}
        <h1 className="font-editorial mt-3 text-[40px] leading-tight sm:text-[56px]">{collection.title}</h1>
        {collection.description && <p className="mt-3 max-w-xl text-[15px] leading-[1.7] text-white/90">{collection.description}</p>}
      </div>
    </section>
    <div className="px-5 pt-6 sm:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-[11px] uppercase tracking-[.14em] text-warmgrey">
        <Link href="/" className="hover:text-espresso">Home</Link><span className="mx-2">/</span><span className="text-charcoal">{collection.title}</span>
      </nav>
      {products.length ? <ShopGrid toolbarStart={<p className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{products.length} {products.length === 1 ? "style" : "styles"}</p>}>
        {products.map((item) => <ProductCard key={item.id} item={item} />)}
      </ShopGrid> : <div className="py-20 text-center">
        <p className="font-editorial text-3xl">New styles coming soon</p>
        <Link href="/shop" className="mt-8 inline-block bg-espresso px-8 py-3.5 text-[12px] font-medium uppercase tracking-[.12em] text-white hover:bg-ink">Shop all</Link>
      </div>}
    </div>
  </main>;
}
