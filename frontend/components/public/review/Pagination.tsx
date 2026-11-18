type Props = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Label aksesibilitas untuk pembaca layar; berbeda tiap halaman yang memakainya. */
  label?: string;
};

function getPageItems(page: number, total: number): (number | "...")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | "...")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) items.push("...");
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total - 1) items.push("...");
  items.push(total);
  return items;
}

const circle =
  "inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand font-sans text-lg transition-colors";
const pill =
  "inline-flex h-10 items-center justify-center rounded-full border border-brand px-6 font-sans text-lg text-brand transition-colors hover:bg-brand hover:text-white";

export default function Pagination({ page, totalPages, onPageChange, label = "Paginasi ulasan" }: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-3">
      {page > 1 && (
        <button type="button" onClick={() => onPageChange(page - 1)} className={pill}>
          Previous
        </button>
      )}

      {getPageItems(page, totalPages).map((item, i) =>
        item === "..." ? (
          <span key={`dots-${i}`} className="px-1 text-brand">…</span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={`${circle} ${
              item === page
                ? "bg-brand text-white"
                : "bg-transparent text-brand hover:bg-brand/10"
            }`}
          >
            {item}
          </button>
        )
      )}

      {page < totalPages && (
        <button type="button" onClick={() => onPageChange(page + 1)} className={pill}>
          Next
        </button>
      )}
    </nav>
  );
} 