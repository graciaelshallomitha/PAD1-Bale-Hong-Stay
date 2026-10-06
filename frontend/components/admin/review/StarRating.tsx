type StarRatingProps = {
  rating: number; // 1-5
  max?: number;
};

// Drawn with inline SVG (no asset needed) so it can show partial ratings
// (filled vs. empty stars) and take its colour from Tailwind classes.
export default function StarRating({ rating, max = 5 }: StarRatingProps) {
  return (
    <div
      role="img"
      aria-label={`Rating ${rating} dari ${max}`}
      className="flex gap-[3px]"
    >
      {Array.from({ length: max }, (_, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={`size-4 ${index < rating ? "text-[#FFC800]" : "text-[#D9D4C3]"}`}
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
} 