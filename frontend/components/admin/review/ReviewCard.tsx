import StarRating from "@/components/admin/review/StarRating";
import Icon from "@/components/admin/ui/Icon";
import type { Review } from "@/lib/admin/reviews";

type ReviewCardProps = {
  review: Review;
  onToggleArchive: (review: Review) => void;
};

export default function ReviewCard({ review, onToggleArchive }: ReviewCardProps) {
  const author = review.author ?? "Anonim";
  const actionLabel = review.isArchived
    ? "Tampilkan kembali review"
    : "Arsipkan review";

  return (
    <article className="flex min-h-[190px] w-full flex-col justify-between gap-4 rounded-[14px] border border-forest bg-cream p-[18px] shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
      <div className="space-y-3">
        <StarRating rating={review.rating} />

        {/* React escapes this text, so user-written content cannot inject HTML.
            break-words stops long strings from stretching the card. */}
        <p
          title={review.content}
          className="line-clamp-4 break-words text-[16px] leading-[1.25] font-light text-[#222222]"
        >
          {review.content}
        </p>
      </div>

      <div className="flex items-end justify-between gap-3">
        <p className="truncate text-[16px] font-light text-gold-text">{author}</p>

        <button
          type="button"
          onClick={() => onToggleArchive(review)}
          aria-label={`${actionLabel} dari ${author}`}
          title={actionLabel}
          className="flex size-10 shrink-0 items-center justify-center rounded-[8px] border border-forest text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
        >
          <Icon name={review.isArchived ? "unarchive" : "archive"} className="size-7" />
          
        </button>
      </div>
    </article>
  );
}