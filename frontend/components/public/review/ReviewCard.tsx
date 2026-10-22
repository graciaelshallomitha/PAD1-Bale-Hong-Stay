import StarRating from "./StarRating";
import type { Review } from "@/lib/types/review";

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="flex h-full flex-col items-center gap-5 rounded-3xl bg-white px-5 py-8 text-center shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
      <StarRating value={review.rating} size={20} />

      {/* Hijau #4A6354 */}
      <p className="flex-1 whitespace-pre-line font-heading text-xl italic leading-snug text-[#4A6354]">
        {review.content}
      </p>

      {/* Kuning #E2B35A, format "- by (nama) -", dengan shadow */}
      <p className="font-sans text-base text-[#E2B35A] [text-shadow:0_2px_4px_rgba(0,0,0,0.25)]">
        - by {review.name} -
      </p>
    </article>
  );
} 