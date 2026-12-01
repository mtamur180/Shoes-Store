"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SHOP_MAX_PRICE } from "@/lib/shop-filters";

const SORT_OPTIONS = [
  { value: "defaultSort", label: "Featured" },
  { value: "titleAsc", label: "Alphabetically, A–Z" },
  { value: "titleDesc", label: "Alphabetically, Z–A" },
  { value: "lowPrice", label: "Price, low to high" },
  { value: "highPrice", label: "Price, high to low" },
];
const RATING_OPTIONS = [
  { value: 0, label: "Any" },
  { value: 3, label: "3★ & up" },
  { value: 4, label: "4★ & up" },
  { value: 5, label: "5★" },
];

type Draft = { sort: string; inStock: boolean; outOfStock: boolean; price: number; rating: number };

function readDraft(params: URLSearchParams): Draft {
  return {
    sort: params.get("sort") || "defaultSort",
    inStock: params.get("inStock") !== "false",
    outOfStock: params.get("outOfStock") !== "false",
    price: Math.min(SHOP_MAX_PRICE, Number(params.get("price")) || SHOP_MAX_PRICE),
    rating: Number(params.get("rating")) || 0,
  };
}

const DEFAULTS: Draft = { sort: "defaultSort", inStock: true, outOfStock: true, price: SHOP_MAX_PRICE, rating: 0 };

/** Number of filters that differ from the defaults (shown next to the button). */
function activeCount(draft: Draft) {
  return Number(draft.sort !== DEFAULTS.sort) + Number(!draft.inStock || !draft.outOfStock) + Number(draft.price < SHOP_MAX_PRICE) + Number(draft.rating > 0);
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return <div className="border-b border-sand px-6 py-5">
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between text-[11px] font-medium uppercase tracking-[.14em]">
      {title}
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`}><path d="M2 4l4 4 4-4" /></svg>
    </button>
    {open && <div className="mt-4">{children}</div>}
  </div>;
}

const pill = (active: boolean) => `rounded-md border px-4 py-2.5 text-[13px] transition ${active ? "border-charcoal bg-espresso text-white" : "border-sand text-charcoal hover:border-charcoal"}`;

export default function FilterSortDrawer() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => readDraft(new URLSearchParams(searchParams.toString())));
  const applied = readDraft(new URLSearchParams(searchParams.toString()));

  useEffect(() => { if (open) setDraft(readDraft(new URLSearchParams(searchParams.toString()))); }, [open, searchParams]);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  const apply = (next: Draft) => {
    const params = new URLSearchParams();
    if (next.sort !== DEFAULTS.sort) params.set("sort", next.sort);
    if (!next.inStock) params.set("inStock", "false");
    if (!next.outOfStock) params.set("outOfStock", "false");
    if (next.price < SHOP_MAX_PRICE) params.set("price", String(next.price));
    if (next.rating > 0) params.set("rating", String(next.rating));
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    setOpen(false);
  };

  const count = activeCount(applied);

  return <>
    <button type="button" onClick={() => setOpen(true)} className="-my-2 inline-flex items-center gap-2.5 py-3 text-[11px] uppercase tracking-[.14em] text-charcoal hover:opacity-70">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M1 4h9M13 4h2M1 12h3M7 12h8" /><circle cx="11.5" cy="4" r="1.5" /><circle cx="5.5" cy="12" r="1.5" /></svg>
      Filter &amp; Sort{count > 0 && <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-espresso px-1.5 text-[11px] text-white">{count}</span>}
    </button>

    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside role="dialog" aria-modal="true" aria-label="Filter and sort" className={`absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-sand px-6 py-5">
          <h2 className="text-[12px] font-medium uppercase tracking-[.12em]">Filter &amp; Sort</h2>
          <button type="button" aria-label="Close filters" onClick={() => setOpen(false)} className="p-1 hover:opacity-60">
            <svg width="16" height="16" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Section title="Sort by">
            <div className="flex flex-col gap-3">
              {SORT_OPTIONS.map((option) => <label key={option.value} className="flex cursor-pointer items-center gap-3 text-[15px]">
                <input type="radio" name="sort" className="h-4 w-4 accent-espresso" checked={draft.sort === option.value} onChange={() => setDraft({ ...draft, sort: option.value })} />
                {option.label}
              </label>)}
            </div>
          </Section>
          <Section title="Availability">
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={draft.inStock} className={pill(draft.inStock)} onClick={() => setDraft({ ...draft, inStock: !draft.inStock })}>In stock</button>
              <button type="button" aria-pressed={draft.outOfStock} className={pill(draft.outOfStock)} onClick={() => setDraft({ ...draft, outOfStock: !draft.outOfStock })}>Sold out</button>
            </div>
          </Section>
          <Section title="Price">
            <div className="flex items-center justify-between text-[14px] text-warmgrey"><span>Rs 0</span><span>Up to <strong className="font-medium text-charcoal">Rs {draft.price.toLocaleString("en-PK")}</strong></span></div>
            <input type="range" min={0} max={SHOP_MAX_PRICE} step={500} value={draft.price} aria-label="Maximum price" onChange={(event) => setDraft({ ...draft, price: Number(event.target.value) })} className="mt-3 w-full accent-espresso" />
          </Section>
          <Section title="Rating">
            <div className="flex flex-wrap gap-2">
              {RATING_OPTIONS.map((option) => <button key={option.value} type="button" aria-pressed={draft.rating === option.value} className={pill(draft.rating === option.value)} onClick={() => setDraft({ ...draft, rating: option.value })}>{option.label}</button>)}
            </div>
          </Section>
        </div>

        <div className="grid grid-cols-2 gap-3 border-t border-sand px-6 py-5">
          <button type="button" onClick={() => apply(DEFAULTS)} className="rounded-full border border-charcoal py-3.5 text-[11px] font-medium uppercase tracking-[.14em] hover:bg-ivory">Clear all</button>
          <button type="button" onClick={() => apply(draft)} className="rounded-full bg-espresso py-3.5 text-[11px] font-medium uppercase tracking-[.14em] text-white hover:bg-ink">View results</button>
        </div>
      </aside>
    </div>
  </>;
}
