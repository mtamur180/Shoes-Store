import Image from "next/image";
import Link from "next/link";
import prisma from "@/utils/db";
import { productImageUrl } from "@/lib/product-card";
import { money } from "@/lib/store-config";

type Props = { searchParams: Promise<{ q?: string }> };

export default async function AdminProductsPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim();
  const products = await prisma.product.findMany({
    where: q ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }] } : undefined,
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } }, variants: { select: { color: true, sizes: { select: { stock: true } } } } },
  });

  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-editorial text-[34px] leading-tight">Products</h1>
        <p className="mt-1 text-[14px] text-warmgrey">{products.length} {products.length === 1 ? "product" : "products"}</p>
      </div>
      <Link href="/admin/products/new" className="rounded-md bg-espresso px-5 py-2.5 text-[13px] font-medium text-white hover:bg-ink">+ New product</Link>
    </div>
    <form className="mb-4"><input name="q" defaultValue={q} placeholder="Search products…" className="w-full max-w-sm rounded-md border border-sand bg-white px-3 py-2.5 text-[15px] outline-none focus:border-charcoal" /></form>

    {products.length === 0 ? <div className="rounded-lg border border-dashed border-sand bg-white p-10 text-center">
      <p className="font-editorial text-2xl">{q ? "No products match your search" : "No products yet"}</p>
      <p className="mt-2 text-[14px] text-warmgrey">The shop shows demo products until you publish your first one.</p>
      <Link href="/admin/products/new" className="mt-5 inline-block rounded-md bg-espresso px-5 py-2.5 text-[13px] font-medium text-white">Create your first product</Link>
    </div> : <div className="overflow-x-auto rounded-lg border border-sand bg-white">
      <table className="w-full min-w-[640px] text-left text-[14px]">
        <thead className="border-b border-sand bg-ivory/60 text-[12px] uppercase tracking-[.08em] text-warmgrey">
          <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Status</th></tr>
        </thead>
        <tbody className="divide-y divide-sand">
          {products.map((p) => {
            const sizes = p.variants.flatMap((v) => v.sizes);
            const stock = sizes.length ? sizes.reduce((s, x) => s + x.stock, 0) : p.inStock;
            const soldOutSizes = sizes.filter((s) => s.stock === 0).length;
            return <tr key={p.id} className="hover:bg-ivory/40">
              <td className="px-4 py-3">
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-ivory">{p.mainImage && <Image src={productImageUrl(p.mainImage)} alt="" fill sizes="48px" className="object-cover" />}</span>
                  <span><span className="font-medium hover:underline">{p.title}</span><span className="block text-[12px] text-warmgrey">{p.variants.map((v) => v.color).join(", ")}</span></span>
                </Link>
              </td>
              <td className="px-4 py-3 text-warmgrey">{p.category?.name}</td>
              <td className="px-4 py-3">{money(p.price)}{p.compareAtPrice && p.compareAtPrice > p.price && <s className="ml-2 text-warmgrey">{money(p.compareAtPrice)}</s>}</td>
              <td className={`px-4 py-3 ${stock === 0 ? "text-red-700" : stock <= 5 ? "text-amber-700" : ""}`}>{stock}{soldOutSizes > 0 && stock > 0 && <span className="block text-[12px] text-warmgrey">{soldOutSizes} size{soldOutSizes === 1 ? "" : "s"} sold out</span>}</td>
              <td className="px-4 py-3">{p.isPublished ? <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[12px] font-medium text-green-800">Published</span> : <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[12px] font-medium text-warmgrey">Draft</span>}</td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>}
  </div>;
}
