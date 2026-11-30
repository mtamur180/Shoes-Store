"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const SEARCH_SORTS = [
  { value: "relevance", label: "Relevance" },
  { value: "lowPrice", label: "Price, low to high" },
  { value: "highPrice", label: "Price, high to low" },
  { value: "titleAsc", label: "Alphabetically, A–Z" },
];

export default function SearchSortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const value = searchParams.get("sort") || "relevance";

  return <label className="flex items-center gap-3 text-[11px] uppercase tracking-[.14em] text-warmgrey">
    Sort
    <select
      value={value}
      onChange={(event) => {
        const params = new URLSearchParams(searchParams.toString());
        if (event.target.value === "relevance") params.delete("sort"); else params.set("sort", event.target.value);
        router.push(`${pathname}?${params}`, { scroll: false });
      }}
      className="h-10 rounded-md border border-sand bg-white px-3 pr-8 text-[14px] normal-case tracking-normal text-charcoal outline-none focus:border-charcoal"
    >
      {SEARCH_SORTS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>;
}
