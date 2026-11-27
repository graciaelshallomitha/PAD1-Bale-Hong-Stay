import Link from "next/link";

type FloatingAddButtonProps = {
  label: string; // accessible name, e.g. "Tambah FAQ"
  href?: string; // navigates to another page (a real link)
  onClick?: () => void; // or does something on THIS page (a real button)
};

// Satu ukuran untuk semua halaman admin (Gallery, FAQ, Informasi: Fasilitas Umum, Peraturan Umum, Lokasi).
const className =
  "flex size-16 items-center justify-center rounded-full bg-[#4F7060] text-white shadow-[0_4px_8px_rgba(0,0,0,0.25)] transition hover:bg-[#405C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2";

// The round "+" button from the design: floats at the right edge, at 2/3 of the
// screen height (the circle's CENTER sits there), whatever the length of the page.
// Filled green circle, thin white plus, soft shadow, no border.
export default function FloatingAddButton({ label, href, onClick }: FloatingAddButtonProps) {
  const plus = (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-8">
      <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );

  return (
    <div className="fixed top-2/3 right-3 z-20 -translate-y-1/2 sm:right-4 lg:right-[calc(var(--sidebar-width)+1rem)] xl:right-[calc(var(--sidebar-width)+1.5rem)]">
      {href ? (
        <Link href={href} aria-label={label} title={label} className={className}>
          {plus}
        </Link>
      ) : (
        <button type="button" onClick={onClick} aria-label={label} title={label} className={className}>
          {plus}
        </button>
      )}
    </div>
  );
}