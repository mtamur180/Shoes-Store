import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/InfoPage";

export const metadata: Metadata = { title: "Size Guide | LUMZAE", description: "How to find your boot size: measuring your foot and US / EU / UK size conversion charts." };

const WOMEN: [string, string, string, string][] = [["5", "35–36", "3", "22"], ["5.5", "36", "3.5", "22.5"], ["6", "36–37", "4", "23"], ["6.5", "37", "4.5", "23.5"], ["7", "37–38", "5", "24"], ["7.5", "38", "5.5", "24.5"], ["8", "38–39", "6", "25"], ["8.5", "39", "6.5", "25.5"], ["9", "39–40", "7", "26"], ["9.5", "40", "7.5", "26.5"], ["10", "40–41", "8", "27"], ["10.5", "41", "8.5", "27.5"], ["11", "41–42", "9", "28"]];
const MEN: [string, string, string, string][] = [["7", "40", "6", "25"], ["7.5", "40–41", "6.5", "25.5"], ["8", "41", "7", "26"], ["8.5", "41–42", "7.5", "26.5"], ["9", "42", "8", "27"], ["9.5", "42–43", "8.5", "27.5"], ["10", "43", "9", "28"], ["10.5", "43–44", "9.5", "28.5"], ["11", "44", "10", "29"], ["11.5", "44–45", "10.5", "29.5"], ["12", "45", "11", "30"], ["13", "46", "12", "31"]];

function SizeTable({ caption, rows }: { caption: string; rows: [string, string, string, string][] }) {
  return <div className="overflow-x-auto">
    <table className="w-full min-w-[420px] text-left text-[14px]">
      <caption className="mb-3 text-left text-[11px] font-medium uppercase tracking-[.14em] text-charcoal">{caption}</caption>
      <thead><tr className="border-b border-sand text-warmgrey"><th className="py-2 pr-4 font-normal">US</th><th className="py-2 pr-4 font-normal">EU</th><th className="py-2 pr-4 font-normal">UK</th><th className="py-2 font-normal">Foot length (cm)</th></tr></thead>
      <tbody className="divide-y divide-sand text-charcoal">{rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className="py-2 pr-4">{c}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export default function SizeGuidePage() {
  return <InfoPage title="Size guide" intro="Most customers order their usual shoe size. If you're between sizes, choose the larger one — leather boots shape themselves to your foot over the first few wears.">
    <InfoSection title="How to measure your foot">
      <ol className="list-decimal space-y-2 pl-5">
        <li>Stand on a sheet of paper in the evening (feet are slightly larger later in the day), wearing the socks you&apos;ll wear with your boots.</li>
        <li>Mark the tip of your longest toe and the back of your heel.</li>
        <li>Measure the distance in centimetres and find it in the chart below. Measure both feet and use the larger one.</li>
      </ol>
    </InfoSection>
    <InfoSection title="Size charts">
      <div className="space-y-10"><SizeTable caption="Women" rows={WOMEN} /><SizeTable caption="Men" rows={MEN} /></div>
      <p className="text-[13px]">Conversions are approximate. A product&apos;s page may include its own fit note.</p>
    </InfoSection>
    <InfoSection title="How should boots fit?">
      <p>Expect a snug fit across the instep and a little heel slip (about 1 cm) when new — this settles as the sole flexes. Your toes should have room to wiggle and shouldn&apos;t touch the end.</p>
      <p>Unsure? <Link href="/contact" className="text-charcoal underline">Ask us</Link> — and remember you can exchange unworn boots within 30 days.</p>
    </InfoSection>
  </InfoPage>;
}
