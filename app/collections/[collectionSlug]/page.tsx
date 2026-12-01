import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryPage, getCollection } from "@/lib/catalog";
import { STORE } from "@/lib/store-config";
import CategoryListing from "@/components/CategoryListing";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ collectionSlug: string }> };

// /collections/<slug> shows a category (Men, Women, Men's Boots…) or, if none matches, a hand-made collection.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).collectionSlug;
  const category = await getCategoryPage(slug);
  const collection = category ? null : await getCollection(slug);
  const title = category?.title ?? collection?.title;
  if (!title) return { title: "Collection not found | LUMZAE" };
  return { title: `${title} | LUMZAE`, description: category?.description || collection?.description || `Shop ${title} at LUMZAE.`, alternates: { canonical: `${STORE.siteUrl}/collections/${slug}` } };
}

export default async function CollectionPage({ params }: Props) {
  const slug = (await params).collectionSlug;
  const category = await getCategoryPage(slug);
  if (category) {
    return <CategoryListing
      title={category.title}
      description={category.description}
      image={category.image || undefined}
      eyebrow={category.parent?.name}
      crumbs={[{ href: "/", label: "Home" }, ...(category.parent ? [{ href: `/collections/${category.parent.slug}`, label: category.parent.name }] : []), { href: `/collections/${category.slug}`, label: category.shortTitle }]}
      links={[
        ...(category.parent ? [{ href: `/collections/${category.parent.slug}`, label: `All ${category.parent.name}` }] : [{ href: `/collections/${category.slug}`, label: `All ${category.title}`, active: true }]),
        ...category.links.map((l) => ({ href: `/collections/${l.slug}`, label: l.name, active: l.active })),
      ]}
      products={category.products}
    />;
  }
  const collection = await getCollection(slug);
  if (!collection) notFound();
  return <CategoryListing title={collection.title} eyebrow={collection.eyebrow} description={collection.description} image={collection.image}
    crumbs={[{ href: "/", label: "Home" }, { href: `/collections/${collection.slug}`, label: collection.title }]} products={collection.products} />;
}
