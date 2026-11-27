import Link from "next/link";

// Tampil di dalam layout publik (dengan Navbar dan Footer), mis. untuk /rooms/slug-yang-tidak-ada.
export default function PublicNotFound() {
  return (
    <section className="flex min-h-[50vh] flex-col items-center justify-center bg-cream px-6 py-24 text-center">
      <p className="font-body text-sm tracking-widest text-forest/70">404</p>
      <h1 className="mt-2 font-heading text-4xl italic text-gold-text">Halaman Tidak Ditemukan</h1>
      <p className="mt-3 max-w-md text-forest/80">
        Halaman atau kamar yang Anda cari tidak tersedia.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/rooms"
          className="inline-flex h-[46px] items-center justify-center rounded-full bg-brand px-8 font-body text-[15px] font-medium text-white transition-colors hover:bg-brand/90"
        >
          Lihat Semua Kamar
        </Link>
        <Link
          href="/"
          className="inline-flex h-[46px] items-center justify-center rounded-full border border-brand/60 px-8 font-body text-[15px] font-medium text-brand transition-colors hover:bg-brand/5"
        >
          Ke Beranda
        </Link>
      </div>
    </section>
  );
} 