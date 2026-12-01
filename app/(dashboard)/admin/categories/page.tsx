"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Field, ImageUploader, PageHeader, api, btnDanger, btnPrimary, btnSecondary, cardClass, inputClass } from "@/components/admin/ui";

type Category = { id: string; name: string; slug: string | null; parentId: string | null; sortOrder: number; image: string; description: string; productCount: number; childCount: number };
type Draft = { id?: string; name: string; slug: string; parentId: string; sortOrder: number; image: string; description: string };
const empty = (parentId = ""): Draft => ({ name: "", slug: "", parentId, sortOrder: 0, image: "", description: "" });

export default function AdminCategoriesPage() {
  const [rows, setRows] = useState<Category[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const load = () => api<Category[]>("/api/admin/categories").then((r) => setRows(r ?? []));
  useEffect(() => { load(); }, []);

  const parents = (rows ?? []).filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder);
  const childrenOf = (id: string) => (rows ?? []).filter((c) => c.parentId === id).sort((a, b) => a.sortOrder - b.sortOrder);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    const ok = await api(draft.id ? `/api/admin/categories/${draft.id}` : "/api/admin/categories", { method: draft.id ? "PUT" : "POST", body: draft });
    setSaving(false);
    if (ok) { toast.success("Category saved"); setDraft(null); load(); }
  };
  const remove = async (c: Category) => {
    if (!confirm(`Delete "${c.name}"?`)) return;
    if (await api(`/api/admin/categories/${c.id}`, { method: "DELETE" })) { toast.success("Category deleted"); load(); }
  };
  const edit = (c: Category) => setDraft({ id: c.id, name: c.name, slug: c.slug ?? "", parentId: c.parentId ?? "", sortOrder: c.sortOrder, image: c.image, description: c.description });

  const row = (c: Category, child = false) => <div key={c.id} className={`flex flex-wrap items-center gap-3 py-3 ${child ? "pl-6" : ""}`}>
    <div className="min-w-[200px] flex-1">
      <p className={child ? "text-[14px]" : "text-[16px] font-medium"}>{child ? "↳ " : ""}{c.name}</p>
      <p className="text-[12px] text-warmgrey">/collections/{c.slug ?? "—"} · {c.productCount} product{c.productCount === 1 ? "" : "s"}{!child && c.childCount ? ` · ${c.childCount} subcategories` : ""}</p>
    </div>
    {!child && <button type="button" className={btnSecondary} onClick={() => setDraft(empty(c.id))}>+ Subcategory</button>}
    <button type="button" className={btnSecondary} onClick={() => edit(c)}>Edit</button>
    <button type="button" className={btnDanger} onClick={() => remove(c)} disabled={c.productCount > 0 || c.childCount > 0} title={c.productCount || c.childCount ? "Empty it first" : undefined}>Delete</button>
  </div>;

  return <div className="max-w-4xl">
    <PageHeader title="Categories" subtitle="Top-level departments (Men, Women) and their subcategories. They power the header, the menu and the /collections pages." actions={<button type="button" className={btnPrimary} onClick={() => setDraft(empty())}>+ Top-level category</button>} />

    {draft && <form onSubmit={save} className={`${cardClass} mb-5 grid gap-4 sm:grid-cols-2`}>
      <p className="text-[15px] font-medium sm:col-span-2">{draft.id ? "Edit category" : "New category"}</p>
      <Field label="Name" hint="Subcategories: e.g. “Men's Boots” (the menu shows just “Boots”)"><input className={inputClass} required maxLength={80} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
      <Field label="URL name" hint={`/collections/${draft.slug || "…"} — leave empty to create from the name`}><input className={inputClass} maxLength={120} value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} /></Field>
      <Field label="Parent">
        <select className={inputClass} value={draft.parentId} onChange={(e) => setDraft({ ...draft, parentId: e.target.value })}>
          <option value="">None (top-level, shown in the header)</option>
          {parents.filter((p) => p.id !== draft.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      <Field label="Position" hint="Lower numbers show first"><input type="number" min={0} className={inputClass} value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: Math.max(0, Number(e.target.value) || 0) })} /></Field>
      <Field label="Description (optional)" className="sm:col-span-2"><textarea className={`${inputClass} min-h-20`} maxLength={2000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
      <div className="sm:col-span-2"><ImageUploader images={draft.image ? [draft.image] : []} max={1} label="Cover photo (optional)" onChange={(imgs) => setDraft({ ...draft, image: imgs[0] ?? "" })} /></div>
      <div className="flex gap-2 sm:col-span-2"><button type="submit" className={btnPrimary} disabled={saving}>{saving ? "Saving…" : "Save"}</button><button type="button" className={btnSecondary} onClick={() => setDraft(null)}>Cancel</button></div>
    </form>}

    <div className="rounded-lg border border-sand bg-white px-5">
      {rows === null && <p className="py-5 text-warmgrey">Loading…</p>}
      {rows?.length === 0 && <p className="py-5 text-warmgrey">No categories yet.</p>}
      {parents.map((p) => <div key={p.id} className="divide-y divide-sand border-b border-sand last:border-b-0">
        {row(p)}
        {childrenOf(p.id).map((c) => row(c, true))}
      </div>)}
    </div>
  </div>;
}
