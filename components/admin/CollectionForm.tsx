"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Field, ImageUploader, PageHeader, Section, api, btnDanger, btnPrimary, btnSecondary, inputClass } from "./ui";

export type CollectionFormValue = {
  id?: string; title: string; slug: string; eyebrow: string; description: string; image: string;
  showInMenu: boolean; featured: boolean; sortOrder: number; productIds: string[];
};
type ProductRow = { id: string; title: string; mainImage: string; isPublished: boolean; category?: { name: string } };

export const emptyCollection = (): CollectionFormValue => ({ title: "", slug: "", eyebrow: "", description: "", image: "", showInMenu: true, featured: true, sortOrder: 0, productIds: [] });
const slugify = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const img = (p: string) => (!p ? "" : p.startsWith("/") || p.startsWith("http") ? p : `/${p}`);

export default function CollectionForm({ initial }: { initial: CollectionFormValue }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const editing = !!initial.id;
  useEffect(() => { api<ProductRow[]>("/api/admin/products").then((rows) => rows && setProducts(rows)); }, []);

  const set = <K extends keyof CollectionFormValue>(key: K, next: CollectionFormValue[K]) => setValue((v) => ({ ...v, [key]: next }));
  const selected = value.productIds.map((id) => products.find((p) => p.id === id)).filter((p): p is ProductRow => !!p);
  const available = useMemo(() => products.filter((p) => !value.productIds.includes(p.id) && p.title.toLowerCase().includes(search.toLowerCase())), [products, value.productIds, search]);
  const move = (index: number, delta: number) => {
    const ids = [...value.productIds]; const t = index + delta;
    if (t < 0 || t >= ids.length) return;
    [ids[index], ids[t]] = [ids[t], ids[index]]; set("productIds", ids);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.title.trim()) return toast.error("Enter a collection name.");
    setSaving(true);
    const result = await api(editing ? `/api/admin/collections/${initial.id}` : "/api/admin/collections", { method: editing ? "PUT" : "POST", body: value });
    setSaving(false);
    if (result) { toast.success(editing ? "Collection saved" : "Collection created"); router.push("/admin/collections"); router.refresh(); }
  };
  const remove = async () => {
    if (!initial.id || !confirm(`Delete the collection "${initial.title}"? Its products are not deleted.`)) return;
    if (await api(`/api/admin/collections/${initial.id}`, { method: "DELETE" })) { toast.success("Collection deleted"); router.push("/admin/collections"); router.refresh(); }
  };

  return <form onSubmit={save} className="pb-24">
    <PageHeader title={editing ? `Edit ${initial.title}` : "New collection"} subtitle={`Shop address: /collections/${value.slug || "…"}`}
      actions={<>{editing && <Link href={`/collections/${value.slug}`} target="_blank" className={btnSecondary}>View in shop ↗</Link>}<Link href="/admin/collections" className={btnSecondary}>Cancel</Link></>} />
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Section title="Details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Collection name" className="sm:col-span-2"><input className={inputClass} required maxLength={120} value={value.title} onChange={(e) => setValue((v) => ({ ...v, title: e.target.value, slug: slugTouched ? v.slug : slugify(e.target.value) }))} /></Field>
            <Field label="URL name"><input className={inputClass} maxLength={120} value={value.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} /></Field>
            <Field label="Small label" hint="e.g. Men's Core, Exotic Collection"><input className={inputClass} maxLength={60} value={value.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} /></Field>
            <Field label="Description" className="sm:col-span-2"><textarea className={`${inputClass} min-h-24`} maxLength={2000} value={value.description} onChange={(e) => set("description", e.target.value)} /></Field>
          </div>
        </Section>
        <Section title="Cover photo" description="Used at the top of the collection page, in the menu and in “The World of LUMZAE”. Tall (4:5) lifestyle photos work best.">
          <ImageUploader images={value.image ? [value.image] : []} max={1} label="Cover" onChange={(imgs) => set("image", imgs[0] ?? "")} />
        </Section>
        <Section title={`Products in this collection (${selected.length})`} description="Drag order: use the arrows. Products show in this order.">
          {selected.length > 0 && <ul className="mb-4 divide-y divide-sand rounded-md border border-sand">
            {selected.map((p, i) => <li key={p.id} className="flex items-center gap-3 p-2">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-ivory">{p.mainImage && <Image src={img(p.mainImage)} alt="" fill sizes="40px" className="object-cover" />}</span>
              <span className="flex-1 text-[14px]">{p.title}{!p.isPublished && <span className="ml-2 text-[12px] text-warmgrey">(draft)</span>}</span>
              <button type="button" className={btnSecondary} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" className={btnSecondary} onClick={() => move(i, 1)} disabled={i === selected.length - 1} aria-label="Move down">↓</button>
              <button type="button" className={btnDanger} onClick={() => set("productIds", value.productIds.filter((id) => id !== p.id))}>Remove</button>
            </li>)}
          </ul>}
          <input className={inputClass} placeholder="Search products to add…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <ul className="mt-2 max-h-72 divide-y divide-sand overflow-y-auto rounded-md border border-sand">
            {available.length === 0 && <li className="p-3 text-[14px] text-warmgrey">{products.length ? "No more products to add." : "No products yet — create products first."}</li>}
            {available.map((p) => <li key={p.id} className="flex items-center gap-3 p-2">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded bg-ivory">{p.mainImage && <Image src={img(p.mainImage)} alt="" fill sizes="40px" className="object-cover" />}</span>
              <span className="flex-1 text-[14px]">{p.title} <span className="text-[12px] text-warmgrey">{p.category?.name}</span></span>
              <button type="button" className={btnSecondary} onClick={() => set("productIds", [...value.productIds, p.id])}>+ Add</button>
            </li>)}
          </ul>
        </Section>
      </div>
      <div className="space-y-5">
        <Section title="Where it appears">
          <label className="flex cursor-pointer items-center gap-3 text-[14px]"><input type="checkbox" className="h-5 w-5 accent-espresso" checked={value.showInMenu} onChange={(e) => set("showInMenu", e.target.checked)} />Show in the menu</label>
          <label className="mt-3 flex cursor-pointer items-center gap-3 text-[14px]"><input type="checkbox" className="h-5 w-5 accent-espresso" checked={value.featured} onChange={(e) => set("featured", e.target.checked)} />Show in “The World of LUMZAE”</label>
          <Field label="Position" hint="Lower numbers show first" className="mt-4"><input type="number" min={0} className={inputClass} value={value.sortOrder} onChange={(e) => set("sortOrder", Math.max(0, Number(e.target.value) || 0))} /></Field>
        </Section>
      </div>
    </div>
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand bg-white/95 px-4 py-3 backdrop-blur lg:left-60">
      <div className="flex items-center justify-end gap-2">
        {editing && <button type="button" className={`${btnDanger} mr-auto`} onClick={remove}>Delete collection</button>}
        <Link href="/admin/collections" className={btnSecondary}>Cancel</Link>
        <button type="submit" className={btnPrimary} disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Create collection"}</button>
      </div>
    </div>
  </form>;
}
