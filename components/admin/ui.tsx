"use client";
// Small shared pieces for the admin panel (basic, consistent, LUMZAE colours).
import Image from "next/image";
import { useRef, useState } from "react";
import toast from "react-hot-toast";

export const inputClass = "block w-full rounded-md border border-sand bg-white px-3 py-2.5 text-[15px] text-charcoal outline-none focus:border-charcoal focus:ring-1 focus:ring-charcoal";
export const btnPrimary = "inline-flex items-center justify-center gap-2 rounded-md bg-espresso px-5 py-2.5 text-[13px] font-medium text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50";
export const btnSecondary = "inline-flex items-center justify-center gap-2 rounded-md border border-sand bg-white px-4 py-2.5 text-[13px] font-medium text-charcoal hover:border-charcoal disabled:opacity-50";
export const btnDanger = "inline-flex items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-4 py-2.5 text-[13px] font-medium text-red-700 hover:bg-red-50 disabled:opacity-50";
export const cardClass = "rounded-lg border border-sand bg-white p-5 sm:p-6";

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="font-editorial text-[34px] leading-tight text-charcoal">{title}</h1>
      {subtitle && <p className="mt-1 text-[14px] text-warmgrey">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>;
}

export function Field({ label, hint, children, className = "" }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return <label className={`block ${className}`}>
    <span className="mb-1.5 block text-[13px] font-medium text-charcoal">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-[12px] text-warmgrey">{hint}</span>}
  </label>;
}

export function Section({ title, children, description }: { title: string; description?: string; children: React.ReactNode }) {
  return <section className={cardClass}>
    <h2 className="text-[15px] font-medium text-charcoal">{title}</h2>
    {description && <p className="mt-1 text-[13px] text-warmgrey">{description}</p>}
    <div className="mt-4">{children}</div>
  </section>;
}

export function StatusPill({ tone, children }: { tone: "green" | "amber" | "grey" | "red" | "blue"; children: React.ReactNode }) {
  const tones = { green: "bg-green-50 text-green-800", amber: "bg-amber-50 text-amber-800", grey: "bg-ivory text-warmgrey", red: "bg-red-50 text-red-700", blue: "bg-blue-50 text-blue-800" };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${tones[tone]}`}>{children}</span>;
}

/** fetch() for admin APIs: JSON in/out, shows the server's error message as a toast. */
export async function api<T = any>(url: string, options: { method?: string; body?: unknown } = {}): Promise<T | null> {
  try {
    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers: options.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    if (response.status === 204) return {} as T;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      toast.error(data.error || `Request failed (${response.status})`);
      return null;
    }
    return data as T;
  } catch {
    toast.error("Network error — check your connection.");
    return null;
  }
}

/** Uploads images and lets you remove / reorder them. The first image is the main photo. */
export function ImageUploader({ images, onChange, max = 15, label = "Photos" }: { images: string[]; onChange: (images: string[]) => void; max?: number; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const room = max - images.length;
    if (room <= 0) return toast.error(`At most ${max} photos.`);
    const form = new FormData();
    Array.from(files).slice(0, room).forEach((file) => form.append("files", file));
    setUploading(true);
    try {
      const response = await fetch("/api/admin/uploads", { method: "POST", body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) toast.error(data.error || "Upload failed");
      else onChange([...images, ...data.urls]);
    } catch {
      toast.error("Upload failed — check your connection.");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  };
  const move = (index: number, delta: number) => {
    const next = [...images];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return <div>
    <p className="mb-2 text-[13px] font-medium text-charcoal">{label} <span className="font-normal text-warmgrey">({images.length}/{max}) · first photo is the main one</span></p>
    <div className="flex flex-wrap gap-3">
      {images.map((src, index) => <div key={`${src}-${index}`} className="group relative h-28 w-28 overflow-hidden rounded-md border border-sand bg-ivory">
        <Image src={src} alt={`Photo ${index + 1}`} fill sizes="112px" className="object-cover" />
        {index === 0 && <span className="absolute left-1 top-1 rounded bg-espresso px-1.5 py-0.5 text-[10px] text-white">Main</span>}
        <div className="absolute inset-x-0 bottom-0 flex justify-between bg-white/90 px-1 py-0.5 text-[13px]">
          <button type="button" aria-label="Move left" onClick={() => move(index, -1)} disabled={index === 0} className="px-1 disabled:opacity-30">←</button>
          <button type="button" aria-label="Remove photo" onClick={() => onChange(images.filter((_, i) => i !== index))} className="px-1 text-red-700">✕</button>
          <button type="button" aria-label="Move right" onClick={() => move(index, 1)} disabled={index === images.length - 1} className="px-1 disabled:opacity-30">→</button>
        </div>
      </div>)}
      {images.length < max && <button type="button" onClick={() => input.current?.click()} disabled={uploading} className="flex h-28 w-28 flex-col items-center justify-center rounded-md border-2 border-dashed border-sand text-[13px] text-warmgrey hover:border-charcoal hover:text-charcoal disabled:opacity-50">
        <span className="text-2xl leading-none">+</span>{uploading ? "Uploading…" : "Add photos"}
      </button>}
    </div>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
    <p className="mt-2 text-[12px] text-warmgrey">JPG, PNG or WebP, up to 8 MB each. Square photos on a light background look best.</p>
  </div>;
}
