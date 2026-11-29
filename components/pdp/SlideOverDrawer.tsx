"use client";
import { useEffect } from "react";
import { FaRegFileLines, FaRegGem, FaRulerCombined, FaTruckFast } from "react-icons/fa6";

const drawerLinks = [{ label: "Product Details", Icon: FaRegFileLines }, { label: "Materials & Care", Icon: FaRegGem }, { label: "Shipping & Returns", Icon: FaTruckFast }, { label: "Fit Guide", Icon: FaRulerCombined }];

export default function SlideOverDrawer({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const slug = title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/(^-|-$)/g, "");
  const switchDrawer = (label: string) => window.dispatchEvent(new CustomEvent("pdp-drawer", { detail: label }));
  return <><button aria-label={`Close ${title}`} onClick={onClose} className={`fixed inset-0 z-[70] bg-black/40 transition-opacity ${open ? "visible opacity-100" : "invisible opacity-0"}`} /><aside aria-hidden={!open} className={`drawer-${slug} fixed inset-y-0 right-0 z-[71] flex w-full max-w-[480px] flex-col bg-white shadow-2xl transition-all duration-300 ${open ? "visible translate-x-0" : "invisible translate-x-full"}`}><header className="flex items-center justify-between border-b border-stone-200 px-8 py-6"><h2 className="font-editorial text-3xl">{title}</h2><button type="button" aria-label="Close drawer" onClick={onClose} className="text-3xl font-light">×</button></header><div className="flex-1 overflow-y-auto overscroll-contain px-8 py-7">{children}<div className="mt-12 border-t border-stone-200">{drawerLinks.filter((item) => item.label !== title).map(({ label, Icon }) => <button key={label} type="button" onClick={() => switchDrawer(label)} className="flex w-full items-center gap-3 border-b border-stone-200 py-5 text-left text-[11px] font-semibold uppercase tracking-[.12em]"><Icon />{label}<span className="ml-auto">→</span></button>)}</div></div></aside></>;
}
