import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan | Bale Hong Stay",
};

// Dipakai untuk alamat yang tidak ada di seluruh aplikasi.
export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center bg-cream px-6 py-24 text-center">
      <p className="font-body text-sm tracking-widest text-forest/70">404</p>
      <h1 className="mt-2 font-heading text-4xl italic text-gold-text">Halaman Tidak Ditemukan</h1>
      <p className="mt-3 max-w-md text-forest/80">
        Alamat yang Anda buka tidak tersedia atau sudah dipindahkan.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-[46px] items-center justify-center rounded-full bg-brand px-8 font-body text-[15px] font-medium text-white transition-colors hover:bg-brand/90"
      >
        Ke Beranda
      </Link>
    </main>
  );
}