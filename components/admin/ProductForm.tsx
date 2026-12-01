"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import StoryStyleFields, { type MaterialStoryInput, type StoryStyle } from "./StoryStyleFields";
import { Field, ImageUploader, PageHeader, Section, api, btnDanger, btnPrimary, btnSecondary, inputClass } from "./ui";

type SizeRow = { id?: string; size: string; stock: number };
type VariantRow = { id?: string; color: string; colorHex: string; images: string[]; sizes: SizeRow[] };
type Category = { id: string; name: string; parentId: string | null };

export type ProductFormValue = {
  id?: string;
  title: string; slug: string; description: string; material: string; badge: string;
  price: string; compareAtPrice: string; categoryId: string; isPublished: boolean; stock: string;
  specs: [string, string][]; variants: VariantRow[];
  storyStyle: StoryStyle; materialStory: MaterialStoryInput | null;
};

export const emptyProduct = (): ProductFormValue => ({
  title: "", slug: "", description: "", material: "", badge: "", price: "", compareAtPrice: "", categoryId: "", isPublished: true, stock: "0",
  specs: [["Toe shape", ""], ["Shaft height", ""], ["Heel height", ""], ["Outsole", ""], ["Origin", ""]],
  variants: [{ color: "", colorHex: "#2C1A0E", images: [], sizes: [] }],
  storyStyle: "gallery", materialStory: null,
});

const SIZE_PRESETS: { label: string; sizes: string[] }[] = [
  { label: "US women 5–11", sizes: ["5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11"] },
  { label: "US men 7–13", sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "11.5", "12", "13"] },
  { label: "XS–XXL", sizes: ["XS", "S", "M", "L", "XL", "XXL"] },
];
const BADGES = ["", "New arrival", "Best seller", "Limited edition", "Pre-order", "Sale"];
const slugify = (v: string) => v.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export default function ProductForm({ initial }: { initial: ProductFormValue }) {
  const router = useRouter();
  const [value, setValue] = useState<ProductFormValue>(initial);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const editing = !!initial.id;

  useEffect(() => {
    api<Category[]>("/api/admin/categories").then((rows) => {
      if (!rows) return;
      setCategories(rows);
      const firstSub = rows.find((r) => r.parentId) ?? rows[0];
      setValue((v) => (v.categoryId || !firstSub ? v : { ...v, categoryId: firstSub.id }));
    });
  }, []);

  const set = <K extends keyof ProductFormValue>(key: K, next: ProductFormValue[K]) => setValue((v) => ({ ...v, [key]: next }));
  const setVariant = (index: number, next: Partial<VariantRow>) => set("variants", value.variants.map((v, i) => (i === index ? { ...v, ...next } : v)));
  const hasSizes = value.variants.some((v) => v.sizes.length);
  const totalStock = hasSizes ? value.variants.reduce((sum, v) => sum + v.sizes.reduce((s, x) => s + (Number(x.stock) || 0), 0), 0) : Number(value.stock) || 0;

  const addSizes = (index: number, sizes: string[]) => {
    const variant = value.variants[index];
    const existing = new Set(variant.sizes.map((s) => s.size.toLowerCase()));
    setVariant(index, { sizes: [...variant.sizes, ...sizes.filter((s) => !existing.has(s.toLowerCase())).map((size) => ({ size, stock: 0 }))] });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!value.title.trim()) return toast.error("Enter a product name.");
    if (!Number(value.price)) return toast.error("Enter a price.");
    if (!value.categoryId) return toast.error("Choose a category (create one under Categories first).");
    if (value.variants.some((v) => !v.color.trim())) return toast.error("Every colour needs a name.");
    if (!value.variants.some((v) => v.images.length)) return toast.error("Add at least one photo.");
    setSaving(true);
    const body = { ...value, price: Number(value.price), compareAtPrice: value.compareAtPrice ? Number(value.compareAtPrice) : null, stock: Number(value.stock) || 0 };
    const result = await api(editing ? `/api/admin/products/${initial.id}` : "/api/admin/products", { method: editing ? "PUT" : "POST", body });
    setSaving(false);
    if (result) {
      toast.success(editing ? "Product saved" : "Product created");
      router.push("/admin/products");
      router.refresh();
    }
  };

  const remove = async () => {
    if (!initial.id || !confirm(`Delete "${initial.title}"? This can't be undone.`)) return;
    if (await api(`/api/admin/products/${initial.id}`, { method: "DELETE" })) {
      toast.success("Product deleted");
      router.push("/admin/products");
      router.refresh();
    }
  };

  return <form onSubmit={save} className="pb-24">
    <PageHeader
      title={editing ? `Edit ${initial.title}` : "New product"}
      subtitle={editing ? `/product/${value.slug}` : "Fill in the details, add colours with photos and sizes, then save."}
      actions={<>
        {editing && value.isPublished && <Link href={`/product/${value.slug}`} target="_blank" className={btnSecondary}>View in shop ↗</Link>}
        <Link href="/admin/products" className={btnSecondary}>Cancel</Link>
      </>}
    />

    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <Section title="Basic details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Product name" className="sm:col-span-2">
              <input className={inputClass} value={value.title} maxLength={150} required onChange={(e) => setValue((v) => ({ ...v, title: e.target.value, slug: slugTouched ? v.slug : slugify(e.target.value) }))} />
            </Field>
            <Field label="URL name" hint={`Shop address: /product/${value.slug || "…"}`} className="sm:col-span-2">
              <input className={inputClass} value={value.slug} maxLength={150} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <textarea className={`${inputClass} min-h-32`} value={value.description} maxLength={10000} onChange={(e) => set("description", e.target.value)} />
            </Field>
            <Field label="Material" hint="Shown under the name on product cards, e.g. Full-grain leather">
              <input className={inputClass} value={value.material} maxLength={120} onChange={(e) => set("material", e.target.value)} />
            </Field>
            <Field label="Badge" hint="Small label on the product photo">
              <select className={inputClass} value={BADGES.includes(value.badge) ? value.badge : "__custom"} onChange={(e) => set("badge", e.target.value === "__custom" ? value.badge || "Custom" : e.target.value)}>
                {BADGES.map((b) => <option key={b} value={b}>{b || "None (automatic)"}</option>)}
                <option value="__custom">Custom…</option>
              </select>
              {!BADGES.includes(value.badge) && <input className={`${inputClass} mt-2`} value={value.badge} maxLength={40} onChange={(e) => set("badge", e.target.value)} />}
            </Field>
          </div>
        </Section>

        <Section title="Colours, photos & sizes" description="Each colour has its own photos and sizes. Stock is counted per size.">
          <div className="space-y-6">
            {value.variants.map((variant, index) => <div key={variant.id ?? index} className="rounded-md border border-sand p-4">
              <div className="flex flex-wrap items-end gap-3">
                <Field label={`Colour ${index + 1} name`} className="min-w-[180px] flex-1">
                  <input className={inputClass} value={variant.color} maxLength={60} placeholder="e.g. Espresso" onChange={(e) => setVariant(index, { color: e.target.value })} />
                </Field>
                <Field label="Swatch">
                  <input type="color" value={variant.colorHex} onChange={(e) => setVariant(index, { colorHex: e.target.value })} className="h-[46px] w-16 cursor-pointer rounded-md border border-sand bg-white p-1" />
                </Field>
                <div className="flex gap-1">
                  <button type="button" className={btnSecondary} disabled={index === 0} onClick={() => { const v = [...value.variants]; [v[index - 1], v[index]] = [v[index], v[index - 1]]; set("variants", v); }} aria-label="Move colour up">↑</button>
                  <button type="button" className={btnDanger} disabled={value.variants.length === 1} onClick={() => set("variants", value.variants.filter((_, i) => i !== index))}>Remove colour</button>
                </div>
              </div>

              <div className="mt-4"><ImageUploader images={variant.images} onChange={(images) => setVariant(index, { images })} /></div>

              <div className="mt-5">
                <p className="text-[13px] font-medium text-charcoal">Sizes & stock</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SIZE_PRESETS.map((preset) => <button key={preset.label} type="button" className={btnSecondary} onClick={() => addSizes(index, preset.sizes)}>+ {preset.label}</button>)}
                  <button type="button" className={btnSecondary} onClick={() => { const s = prompt("Size (e.g. 12.5 or One size)"); if (s?.trim()) addSizes(index, [s.trim()]); }}>+ Custom size</button>
                  {variant.sizes.length > 0 && <button type="button" className={btnSecondary} onClick={() => { const n = prompt("Set the same stock for every size:", "5"); if (n !== null && !isNaN(Number(n))) setVariant(index, { sizes: variant.sizes.map((s) => ({ ...s, stock: Math.max(0, Math.round(Number(n))) })) }); }}>Set all stock…</button>}
                </div>
                {variant.sizes.length > 0 && <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {variant.sizes.map((size, si) => <div key={size.id ?? `${size.size}-${si}`} className="rounded-md border border-sand p-2">
                    <div className="flex items-center justify-between text-[13px] font-medium">{size.size}
                      <button type="button" aria-label={`Remove size ${size.size}`} onClick={() => setVariant(index, { sizes: variant.sizes.filter((_, i) => i !== si) })} className="px-1 text-red-700">✕</button>
                    </div>
                    <input type="number" min={0} aria-label={`Stock for size ${size.size}`} className={`${inputClass} mt-1 py-1.5`} value={size.stock} onChange={(e) => setVariant(index, { sizes: variant.sizes.map((s, i) => (i === si ? { ...s, stock: Math.max(0, Math.round(Number(e.target.value) || 0)) } : s)) })} />
                  </div>)}
                </div>}
                {!variant.sizes.length && <p className="mt-2 text-[12px] text-warmgrey">No sizes — use this for one-size items (stock is set on the right).</p>}
              </div>
            </div>)}
            <button type="button" className={btnSecondary} onClick={() => set("variants", [...value.variants, { color: "", colorHex: "#2C1A0E", images: [], sizes: value.variants[0]?.sizes.map((s) => ({ size: s.size, stock: 0 })) ?? [] }])}>+ Add another colour</button>
          </div>
        </Section>

        <Section title="Specifications" description="Shown in the product details drawer. Empty rows are ignored.">
          <div className="space-y-2">
            {value.specs.map(([key, val], index) => <div key={index} className="flex gap-2">
              <input aria-label="Specification name" className={inputClass} placeholder="e.g. Toe shape" value={key} maxLength={60} onChange={(e) => set("specs", value.specs.map((row, i) => (i === index ? [e.target.value, row[1]] : row)))} />
              <input aria-label="Specification value" className={inputClass} placeholder="e.g. Pointed toe" value={val} maxLength={200} onChange={(e) => set("specs", value.specs.map((row, i) => (i === index ? [row[0], e.target.value] : row)))} />
              <button type="button" aria-label="Remove row" className={btnSecondary} onClick={() => set("specs", value.specs.filter((_, i) => i !== index))}>✕</button>
            </div>)}
            <button type="button" className={btnSecondary} onClick={() => set("specs", [...value.specs, ["", ""]])}>+ Add row</button>
          </div>
        </Section>

        <StoryStyleFields storyStyle={value.storyStyle} materialStory={value.materialStory} onChange={(next) => setValue((v) => ({ ...v, ...next }))} />
      </div>

      <div className="space-y-5">
        <Section title="Status">
          <label className="flex cursor-pointer items-center gap-3 text-[14px]">
            <input type="checkbox" className="h-5 w-5 accent-espresso" checked={value.isPublished} onChange={(e) => set("isPublished", e.target.checked)} />
            Published (visible in the shop)
          </label>
        </Section>
        <Section title="Price">
          <div className="grid gap-3">
            <Field label="Price (USD)"><input type="number" min={1} step={1} className={inputClass} value={value.price} onChange={(e) => set("price", e.target.value)} required /></Field>
            <Field label="Old price (optional)" hint="Shown crossed out when higher than the price — puts the product on sale."><input type="number" min={0} step={1} className={inputClass} value={value.compareAtPrice} onChange={(e) => set("compareAtPrice", e.target.value)} /></Field>
          </div>
        </Section>
        <Section title="Category">
          <select className={inputClass} value={value.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
            {!categories.length && <option value="">No categories yet</option>}
            {categories.filter((c) => !c.parentId).map((parent) => {
              const subs = categories.filter((c) => c.parentId === parent.id);
              return subs.length
                ? <optgroup key={parent.id} label={parent.name}>{subs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup>
                : <option key={parent.id} value={parent.id}>{parent.name}</option>;
            })}
          </select>
          <Link href="/admin/categories" className="mt-2 inline-block text-[13px] text-cognac underline">Manage categories</Link>
        </Section>
        <Section title="Stock">
          {hasSizes
            ? <p className="text-[14px] text-warmgrey">Total across all sizes: <strong className="text-charcoal">{totalStock}</strong></p>
            : <Field label="Stock" hint="For products without sizes"><input type="number" min={0} className={inputClass} value={value.stock} onChange={(e) => set("stock", e.target.value)} /></Field>}
        </Section>
      </div>
    </div>

    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-sand bg-white/95 px-4 py-3 backdrop-blur lg:left-60">
      <div className="flex items-center justify-end gap-2">
        {editing && <button type="button" className={`${btnDanger} mr-auto`} onClick={remove}>Delete product</button>}
        <Link href="/admin/products" className={btnSecondary}>Cancel</Link>
        <button type="submit" className={btnPrimary} disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Create product"}</button>
      </div>
    </div>
  </form>;
}
