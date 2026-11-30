export const dynamic = "force-dynamic";
export const revalidate = 0;

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Products } from "@/components";
import { sanitize } from "@/lib/sanitize";

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// "mens-boots" -> "Mens Boots"
const titleFromSlug = (slug: string) => sanitize(slug).split("-").filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params)?.slug?.[0];
  return { title: `${slug ? titleFromSlug(slug) : "Shop All"} | LUMZAE` };
}

const ShopPage = async ({ params, searchParams }: Props) => {
  const awaitedParams = await params;
  const awaitedSearchParams = await searchParams;
  const slug = awaitedParams?.slug?.[0];
  const title = slug ? titleFromSlug(slug) : "Shop All";

  return <main className="bg-white text-charcoal">
    <div className="px-5 pb-6 pt-10 sm:px-8 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-[11px] uppercase tracking-[.14em] text-warmgrey">
        <Link href="/" className="hover:text-espresso">Home</Link>
        <span className="mx-2">/</span>
        {slug ? <><Link href="/shop" className="hover:text-espresso">Shop</Link><span className="mx-2">/</span><span className="text-charcoal">{title}</span></> : <span className="text-charcoal">Shop</span>}
      </nav>
      <h1 className="font-editorial mt-5 text-[40px] font-light leading-tight sm:text-[48px]">{title}</h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-warmgrey">Distinctive leathers and refined silhouettes, made to be worn hard and remembered long after the road ends.</p>
    </div>
    <div className="px-5 sm:px-8">
      <Suspense fallback={<div className="py-24 text-center text-warmgrey">Loading products…</div>}>
        <Products params={awaitedParams} searchParams={awaitedSearchParams} />
      </Suspense>
    </div>
  </main>;
};

export default ShopPage;
