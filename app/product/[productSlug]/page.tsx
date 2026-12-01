export const dynamic = "force-dynamic";
import type { Metadata } from "next";
import Link from "next/link";
import ProductHero from "@/components/pdp/ProductHero";
import LookbookStrip from "@/components/pdp/LookbookStrip";
import RelatedProducts from "@/components/pdp/RelatedProducts";
import CraftsmanshipSection from "@/components/pdp/CraftsmanshipSection";
import MaterialStorySection from "@/components/pdp/MaterialStorySection";
import ReviewsSection from "@/components/pdp/ReviewsSection";
import StickyBottomBar from "@/components/pdp/StickyBottomBar";
import CollectionsCarousel, { type CollectionCard } from "@/components/pdp/CollectionsCarousel";
import { notFound } from "next/navigation";
import { resolveMaterialStory } from "@/lib/pdp";
import { STORE, money } from "@/lib/store-config";
import { getProductPage, hasRealCatalog, listCollections } from "@/lib/catalog";

type Props = { params: Promise<{ productSlug: string }> };
const domain = process.env.NEXT_PUBLIC_SITE_URL || "https://lumzae.com";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductPage((await params).productSlug);
  if (!product) return { title: "Product not found | LUMZAE" };
  return { title: `${product.title}${product.material ? ` - ${product.material}` : ""} | LUMZAE`, description: product.description, alternates: { canonical: `${domain}/product/${product.slug}` }, openGraph: { images: [product.variants[0].images[0]] }, twitter: { card: "summary_large_image" } };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductPage((await params).productSlug);
  if (!product) notFound();
  const collectionCards: CollectionCard[] = (await listCollections("featured")).map((c) => ({ id: c.slug, eyebrow: c.eyebrow || "Collection", title: c.title, href: `/collections/${c.slug}`, image: c.image }));
  const jsonLd = { "@context": "https://schema.org", "@type": "Product", name: product.title, description: product.description, image: product.variants.flatMap((variant) => variant.images), brand: { "@type": "Brand", name: "LUMZAE" }, offers: { "@type": "Offer", priceCurrency: "PKR", price: product.price, availability: product.variants.some((v) => v.sizes.length === 0 || v.sizes.some((s) => s.stock > 0)) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }, ...(product.reviewCount ? { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } } : {}), review: product.reviews.map((review) => ({ "@type": "Review", author: { "@type": "Person", name: review.name }, reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 }, reviewBody: review.body, datePublished: review.date })) };
  const lookbookSlides = product.variants[0].images.map((image, index) => ({ id: image, imageUrl: image, alt: `${product.title} lookbook ${index + 1}`, ...(index === 0 ? { title: product.title, subtitle: "Premium leather, classic western silhouette" } : {}) }));
  return <main className="bg-white text-charcoal"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><ProductHero product={product} /><LookbookStrip slides={lookbookSlides} /><RelatedProducts product={product} />{product.storyStyle === "material" ? <MaterialStorySection story={resolveMaterialStory(product)} /> : <CraftsmanshipSection />}<ReviewsSection product={product} canReview={await hasRealCatalog()} /><section className="bg-ivory px-5 py-24 text-center sm:px-8"><p className="text-xs font-medium uppercase tracking-[.18em]">Made in León</p><h2 className="font-editorial mt-5 text-5xl">The Core Collection</h2><p className="mx-auto mt-6 max-w-2xl leading-7 text-warmgrey">Footwear built on generations of craft, made to be worn hard and remembered long after the road ends.</p><Link href="/shop" className="mt-8 inline-block border-b border-black pb-2 text-xs font-medium uppercase tracking-[.14em]">Learn more</Link></section><CollectionsCarousel title="The World of LUMZAE" subtitle="Explore featured collections of hand-finished leathers, distinctive exotics, modern western styles, and more" cards={collectionCards} /><section className="grid bg-espresso px-5 py-12 text-white sm:px-8 md:grid-cols-3">{[["Fast & Free Shipping", `Free delivery on orders over ${money(STORE.freeShippingThreshold)}.`], ["Extended Holiday Returns", "Thirty days to find your perfect fit."], ["Family Owned", "Craft-led footwear with a point of view."]].map(([title, copy]) => <div key={title} className="border-b border-white/20 py-6 md:border-b-0 md:border-r md:px-8"><h3 className="text-xs font-medium uppercase tracking-[.14em]">{title}</h3><p className="mt-3 text-sm text-warmgrey/40">{copy}</p></div>)}</section><StickyBottomBar product={product} /></main>;
}
