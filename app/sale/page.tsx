import type { Metadata } from "next";
import { saleProducts } from "@/lib/catalog";
import CategoryListing from "@/components/CategoryListing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sale | LUMZAE", description: "Men's and women's styles on sale — biggest discounts first." };

export default async function SalePage() {
  const products = await saleProducts();
  return <CategoryListing title="Sale" description="Men's and women's styles at reduced prices — biggest discounts first."
    crumbs={[{ href: "/", label: "Home" }, { href: "/sale", label: "Sale" }]} products={products} emptyText="No sale items right now" />;
}
