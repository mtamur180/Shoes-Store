import Link from "next/link";
import prisma from "@/utils/db";
import ReviewActions from "@/components/admin/ReviewActions";

type Props = { searchParams: Promise<{ status?: string }> };
const TABS = [{ value: "pending", label: "To approve" }, { value: "approved", label: "Approved" }, { value: "hidden", label: "Hidden" }];

export default async function AdminReviewsPage({ searchParams }: Props) {
  const requested = (await searchParams).status ?? "";
  const status = TABS.some((t) => t.value === requested) ? requested : "pending";
  const [reviews, counts] = await Promise.all([
    prisma.review.findMany({ where: { status }, orderBy: { createdAt: "desc" }, take: 200, include: { product: { select: { id: true, title: true, slug: true } } } }),
    prisma.review.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;

  return <div className="max-w-4xl">
    <h1 className="font-editorial text-[34px] leading-tight">Reviews</h1>
    <p className="mt-1 text-[14px] text-warmgrey">New reviews stay hidden until you approve them. Approved reviews show on the product page and count toward its rating.</p>
    <div className="mt-5 flex flex-wrap gap-2">
      {TABS.map((t) => <Link key={t.value} href={`/admin/reviews?status=${t.value}`} className={`rounded-full border border-sand px-3.5 py-1.5 text-[13px] ${status === t.value ? "bg-espresso text-white" : "bg-white hover:bg-ivory"}`}>{t.label} <span className="opacity-70">{countOf(t.value)}</span></Link>)}
    </div>
    {reviews.length === 0 ? <div className="mt-5 rounded-lg border border-dashed border-sand bg-white p-10 text-center text-warmgrey">Nothing here.</div> : <ul className="mt-5 space-y-3">
      {reviews.map((r) => <li key={r.id} className="rounded-lg border border-sand bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p><span className="text-gold">{"★".repeat(r.rating)}</span><span className="text-sand">{"★".repeat(5 - r.rating)}</span> <span className="ml-2 font-medium">{r.title || "(no title)"}</span></p>
            <p className="mt-1 text-[13px] text-warmgrey">{r.name} · {r.email} · {r.createdAt.toLocaleDateString("en-US", { dateStyle: "medium" })} · <Link href={`/admin/products/${r.product.id}`} className="text-cognac underline">{r.product.title}</Link></p>
          </div>
          <ReviewActions id={r.id} status={r.status} />
        </div>
        <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed">{r.body}</p>
      </li>)}
    </ul>}
  </div>;
}
