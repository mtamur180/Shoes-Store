import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ProductHero from "@/components/pdp/ProductHero";
import LookbookStrip from "@/components/pdp/LookbookStrip";
import RelatedProducts from "@/components/pdp/RelatedProducts";
import CraftsmanshipSection from "@/components/pdp/CraftsmanshipSection";
import ReviewsSection from "@/components/pdp/ReviewsSection";
import StickyBottomBar from "@/components/pdp/StickyBottomBar";
import { getPdpProduct } from "@/lib/pdp";

type Props = { params: Promise<{ productSlug: string }> };
const domain = process.env.NEXT_PUBLIC_SITE_URL || "https://yourdomain.com";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getPdpProduct((await params).productSlug);
  return { title: `${product.title} - ${product.material} | STRIDE`, description: product.description, alternates: { canonical: `${domain}/products/${product.slug}` }, openGraph: { images: [product.variants[0].images[0]] }, twitter: { card: "summary_large_image" } };
}

export default async function ProductPage({ params }: Props) {
  const product = await getPdpProduct((await params).productSlug);
  const jsonLd = { "@context": "https://schema.org", "@type": "Product", name: product.title, description: product.description, image: product.variants.flatMap((variant) => variant.images), brand: { "@type": "Brand", name: "STRIDE" }, offers: { "@type": "Offer", priceCurrency: "USD", price: product.price, availability: "https://schema.org/InStock" }, aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount }, review: product.reviews.map((review) => ({ "@type": "Review", author: { "@type": "Person", name: review.name }, reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5 }, reviewBody: review.body, datePublished: review.date })) };
  const lookbookSlides = product.variants[0].images.map((image, index) => ({ id: image, imageUrl: image, alt: `${product.title} lookbook ${index + 1}`, ...(index === 0 ? { title: product.title, subtitle: "Premium leather, classic western silhouette" } : {}) }));
  return <main className="bg-white text-[#1a1a1a]"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><ProductHero product={product} /><LookbookStrip slides={lookbookSlides} /><RelatedProducts product={product} /><CraftsmanshipSection /><ReviewsSection product={product} /><section className="bg-[#f4f2ee] px-5 py-24 text-center sm:px-8"><p className="text-xs font-semibold uppercase tracking-[.18em]">Made in León</p><h2 className="font-editorial mt-5 text-5xl">The Core Collection</h2><p className="mx-auto mt-6 max-w-2xl leading-7 text-stone-700">Footwear built on generations of craft, made to be worn hard and remembered long after the road ends.</p><Link href="/shop" className="mt-8 inline-block border-b border-black pb-2 text-xs font-semibold uppercase tracking-[.14em]">Learn more</Link></section><section className="grid gap-3 bg-white p-3 md:grid-cols-3">{[["The Everyday", "/editorial/holiday-lifestyle.png"], ["Men's Boots", "/editorial/ranch-boots.png"], ["Women's Boots", "/editorial/western-hero.png"]].map(([title, image]) => <article key={title} className="relative min-h-[520px] overflow-hidden"><Image src={image} alt={title} fill className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" /><div className="relative flex min-h-[520px] flex-col justify-end p-8 text-white"><h3 className="font-editorial text-4xl">{title}</h3><Link href="/shop" className="mt-5 w-fit border-b border-white pb-2 text-xs font-semibold uppercase tracking-[.14em]">Shop now</Link></div></article>)}</section><section className="grid bg-[#1a1a1a] px-5 py-12 text-white sm:px-8 md:grid-cols-3">{[["Fast & Free Shipping", "Free standard shipping over $150."], ["Extended Holiday Returns", "Thirty days to find your perfect fit."], ["Family Owned", "Craft-led footwear with a point of view."]].map(([title, copy]) => <div key={title} className="border-b border-white/20 py-6 md:border-b-0 md:border-r md:px-8"><h3 className="text-xs font-semibold uppercase tracking-[.14em]">{title}</h3><p className="mt-3 text-sm text-stone-300">{copy}</p></div>)}</section><StickyBottomBar product={product} /></main>;
}
