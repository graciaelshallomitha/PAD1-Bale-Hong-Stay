type Props = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

const ovalBase =
  "h-[38px] rounded-[35px] border-2 border-brand px-6 text-[18px] font-light text-brand transition-shadow hover:shadow-md";

export default function GalleryPagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination galeri" className="mt-16 flex items-center justify-center gap-3 md:mt-20">
      {/* Previous: hanya muncul jika bukan halaman 1 */}
      {page > 1 && (
        <button type="button" className={ovalBase} onClick={() => onChange(page - 1)}>
          Previous
        </button>
      )}

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => {
        const active = n === page;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-current={active ? "page" : undefined}
            className={`h-[38px] w-[38px] rounded-full border-2 border-brand text-[18px] font-light transition-shadow hover:shadow-md ${
              active ? "bg-brand text-white" : "text-brand"
            }`}
          >
            {n}
          </button>
        );
      })}

      {/* Next: disembunyikan di halaman terakhir */}
      {page < totalPages && (
        <button type="button" className={ovalBase} onClick={() => onChange(page + 1)}>
          Next
        </button>
      )}
    </nav>
  );
} 