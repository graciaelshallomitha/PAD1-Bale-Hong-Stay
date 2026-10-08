import Link from "next/link";

// Round "+" button from the design: filled green circle, thin white plus,
// soft shadow, no border. It is a link because it navigates to another page.
export default function AddImageButton() {
  return (
    <Link
      href="/admin/gallery/tambah"
      aria-label="Tambah gambar"
      title="Tambah gambar"
      className="flex size-16 items-center justify-center rounded-full bg-[#4F7060] text-white shadow-[0_4px_8px_rgba(0,0,0,0.25)] transition hover:bg-[#405C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 sm:size-20"
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-8 sm:size-9">
        <path d="M12 2v20M2 12h20" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    </Link>
  );
}