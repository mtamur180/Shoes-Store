"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "lumzae-grid-columns";

function LayoutButton({ active, label, onClick, children }: { active: boolean; label: string; onClick: () => void; children: React.ReactNode }) {
  return <button type="button" aria-label={label} aria-pressed={active} onClick={onClick} className={`flex h-10 w-10 items-center justify-center transition ${active ? "text-espresso" : "text-warmgrey/50 hover:text-warmgrey"}`}>{children}</button>;
}

/**
 * Product grid with a toolbar. On phones shoppers can switch between one large card or two
 * cards per row (remembered on this device); tablets show 2 columns and desktop 4.
 */
export default function ShopGrid({ toolbarStart, toolbarEnd, children }: { toolbarStart?: React.ReactNode; toolbarEnd?: React.ReactNode; children: React.ReactNode }) {
  const [columns, setColumns] = useState<1 | 2>(2);
  useEffect(() => { if (window.localStorage.getItem(STORAGE_KEY) === "1") setColumns(1); }, []);
  const choose = (value: 1 | 2) => { setColumns(value); window.localStorage.setItem(STORAGE_KEY, String(value)); };

  return <div>
    <div className="flex items-center justify-between gap-3 border-b border-sand pb-3 sm:pb-5">
      <div className="flex items-center gap-1">
        <div className="-ml-2.5 mr-2 flex items-center sm:hidden">
          <LayoutButton label="Show one product per row" active={columns === 1} onClick={() => choose(1)}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><rect x="2.5" y="2.5" width="13" height="13" /></svg>
          </LayoutButton>
          <LayoutButton label="Show two products per row" active={columns === 2} onClick={() => choose(2)}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><rect x="2" y="2" width="5.5" height="5.5" /><rect x="10.5" y="2" width="5.5" height="5.5" /><rect x="2" y="10.5" width="5.5" height="5.5" /><rect x="10.5" y="10.5" width="5.5" height="5.5" /></svg>
          </LayoutButton>
        </div>
        {toolbarStart}
      </div>
      {toolbarEnd}
    </div>
    <div className={`mt-6 grid gap-x-3 gap-y-8 sm:mt-8 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-4 lg:gap-x-5 ${columns === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
      {children}
    </div>
  </div>;
}
