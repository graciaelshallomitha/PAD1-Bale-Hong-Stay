"use client";

import { useEffect, useRef, useState } from "react";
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
  const textRef = useRef<HTMLParagraphElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);

  // Detects whether the text is really cut off (short reviews need no button).
  // ResizeObserver also re-checks when the card width changes (screen resize).
  useEffect(() => {
    const element = textRef.current;
    if (!element || isExpanded) return;

    const observer = new ResizeObserver(() => {
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || 20;
      const hiddenHeight = element.scrollHeight - element.clientHeight;

      // Truncated only if at least half a line is really hidden.
      setIsTruncated(hiddenHeight > lineHeight / 2);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [review.content, isExpanded]);

  return (
    <article className="flex min-h-[190px] w-full flex-col justify-between gap-4 rounded-[14px] border border-forest bg-cream p-[18px] shadow-[0_2px_6px_rgba(0,0,0,0.25)]">
      <div className="space-y-3">
        <StarRating rating={review.rating} />

        {/* React escapes this text, so user-written content cannot inject HTML.
            break-words stops long strings from stretching the card. */}
        <div>
          <p
            ref={textRef}
            className={`break-words text-[16px] leading-[1.25] font-light text-[#222222] ${
              isExpanded ? "" : "line-clamp-4"
            }`}
          >
            {review.content}
          </p>

          {isTruncated && (
            <button
              type="button"
              onClick={() => setIsExpanded((value) => !value)}
              aria-expanded={isExpanded}
              className="mt-1 text-[14px] font-medium text-[#4F7060] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40"
            >
              {isExpanded ? "Tampilkan lebih sedikit" : "Lihat selengkapnya"}
            </button>
          )}
        </div>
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