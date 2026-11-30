"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PageHeader, api, btnDanger, btnPrimary, btnSecondary, cardClass, inputClass } from "@/components/admin/ui";

type Category = { id: string; name: string; productCount: number };

export default function AdminCategoriesPage() {
  const [rows, setRows] = useState<Category[] | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const load = () => api<Category[]>("/api/admin/categories").then((r) => setRows(r ?? []));
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (await api("/api/admin/categories", { method: "POST", body: { name } })) { toast.success("Category added"); setName(""); load(); }
  };
  const rename = async () => {
    if (!editing?.name.trim()) return;
    if (await api(`/api/admin/categories/${editing.id}`, { method: "PUT", body: { name: editing.name } })) { toast.success("Category renamed"); setEditing(null); load(); }
  };
  const remove = async (c: Category) => {
    if (!confirm(`Delete the category "${c.name}"?`)) return;
    if (await api(`/api/admin/categories/${c.id}`, { method: "DELETE" })) { toast.success("Category deleted"); load(); }
  };

  return <div className="max-w-3xl">
    <PageHeader title="Categories" subtitle="Every product belongs to one category (e.g. Women's Boots, Men's Boots, Belts). Categories also power the shop filters." />
    <form onSubmit={add} className={`${cardClass} flex flex-wrap gap-3`}>
      <input className={`${inputClass} min-w-[220px] flex-1`} placeholder="New category name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
      <button className={btnPrimary} type="submit">Add category</button>
    </form>
    <div className="mt-5 divide-y divide-sand rounded-lg border border-sand bg-white">
      {rows === null && <p className="p-5 text-warmgrey">Loading…</p>}
      {rows?.length === 0 && <p className="p-5 text-warmgrey">No categories yet. Add your first one above.</p>}
      {rows?.map((c) => <div key={c.id} className="flex flex-wrap items-center gap-3 p-4">
        {editing?.id === c.id
          ? <input autoFocus className={`${inputClass} min-w-[200px] flex-1`} value={editing.name} maxLength={80} onChange={(e) => setEditing({ ...editing, name: e.target.value })} onKeyDown={(e) => e.key === "Enter" && rename()} />
          : <p className="flex-1 text-[15px]">{c.name} <span className="ml-2 text-[13px] text-warmgrey">{c.productCount} product{c.productCount === 1 ? "" : "s"}</span></p>}
        {editing?.id === c.id
          ? <><button type="button" className={btnPrimary} onClick={rename}>Save</button><button type="button" className={btnSecondary} onClick={() => setEditing(null)}>Cancel</button></>
          : <><button type="button" className={btnSecondary} onClick={() => setEditing({ id: c.id, name: c.name })}>Rename</button><button type="button" className={btnDanger} onClick={() => remove(c)} disabled={c.productCount > 0} title={c.productCount ? "Move or delete its products first" : undefined}>Delete</button></>}
      </div>)}
    </div>
  </div>;
}
