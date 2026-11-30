import Image from "next/image";
import Link from "next/link";
import prisma from "@/utils/db";
import { productImageUrl } from "@/lib/product-card";

export default async function AdminCollectionsPage() {
  const collections = await prisma.collection.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], include: { _count: { select: { products: true } } } });
  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-editorial text-[34px] leading-tight">Collections</h1>
        <p className="mt-1 text-[14px] text-warmgrey">Groups of products with their own page — shown in the menu and in “The World of LUMZAE”.</p>
      </div>
      <Link href="/admin/collections/new" className="rounded-md bg-espresso px-5 py-2.5 text-[13px] font-medium text-white hover:bg-ink">+ New collection</Link>
    </div>
    {collections.length === 0 ? <div className="rounded-lg border border-dashed border-sand bg-white p-10 text-center">
      <p className="font-editorial text-2xl">No collections yet</p>
      <p className="mt-2 text-[14px] text-warmgrey">Until you add one, the shop shows the built-in example collections.</p>
      <Link href="/admin/collections/new" className="mt-5 inline-block rounded-md bg-espresso px-5 py-2.5 text-[13px] font-medium text-white">Create a collection</Link>
    </div> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {collections.map((c) => <Link key={c.id} href={`/admin/collections/${c.id}`} className="group overflow-hidden rounded-lg border border-sand bg-white hover:border-charcoal">
        <div className="relative aspect-[16/9] bg-ivory">{c.image && <Image src={productImageUrl(c.image)} alt="" fill sizes="400px" className="object-cover" />}</div>
        <div className="p-4">
          <p className="font-medium group-hover:underline">{c.title}</p>
          <p className="mt-1 text-[13px] text-warmgrey">{c._count.products} product{c._count.products === 1 ? "" : "s"} · {[c.showInMenu && "menu", c.featured && "World of LUMZAE"].filter(Boolean).join(" · ") || "hidden from menus"}</p>
        </div>
      </Link>)}
    </div>}
  </div>;
}
