import ReviewForm from "@/components/forms/ReviewForm";
import type { PdpProduct } from "./types";

const Stars = ({ value, size = "text-[15px]" }: { value: number; size?: string }) => <span className={`${size} tracking-[2px]`} aria-label={`${value.toFixed(1)} out of 5 stars`}>
  {[1, 2, 3, 4, 5].map((n) => <span key={n} className={value >= n - 0.25 ? "text-gold" : "text-sand"}>★</span>)}
</span>;

/** Real, admin-approved reviews + a form to write one. */
export default function ReviewsSection({ product, canReview }: { product: PdpProduct; canReview: boolean }) {
  const { reviews, reviewCount, rating } = product;
  return <section id="reviews-section" className="bg-white px-5 py-16 sm:px-8 sm:py-20">
    <div className="flex flex-wrap items-end justify-between gap-6">
      <h2 className="font-editorial text-[34px] sm:text-[40px]">Reviews</h2>
      {canReview && <ReviewForm productId={product.id} productTitle={product.title} />}
    </div>
    {reviewCount > 0 ? <>
      <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-sand py-5">
        <span className="font-editorial text-[44px] leading-none">{rating.toFixed(1)}</span>
        <Stars value={rating} size="text-[18px]" />
        <span className="text-[11px] uppercase tracking-[.14em] text-warmgrey">{reviewCount} review{reviewCount === 1 ? "" : "s"}</span>
      </div>
      <div>{reviews.map((review) => <article key={review.id} className="grid gap-3 border-b border-sand py-7 md:grid-cols-[220px_1fr] md:gap-6">
        <div>
          <Stars value={review.rating} />
          <p className="mt-2 text-[11px] font-medium uppercase tracking-[.14em] text-charcoal">{review.name}</p>
          <p className="mt-1 text-[12px] text-warmgrey">{review.date}</p>
        </div>
        <p className="text-[15px] leading-[1.7] text-warmgrey">{review.body}</p>
      </article>)}</div>
    </> : <p className="mt-6 border-y border-sand py-8 text-[15px] text-warmgrey">No reviews yet{canReview ? " — be the first to share what you think." : "."}</p>}
  </section>;
}
