"use client";

import { useEffect } from "react";

// Batas error untuk seluruh aplikasi (publik dan admin): menggantikan halaman error bawaan Next.js.
export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center bg-cream px-6 py-24 text-center">
      <h1 className="font-heading text-4xl italic text-gold-text">Terjadi Kendala</h1>
      <p className="mt-3 max-w-md text-forest/80">
        Halaman ini belum dapat dimuat. Silakan coba lagi beberapa saat lagi.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-[46px] items-center justify-center rounded-full bg-brand px-8 font-body text-[15px] font-medium text-white transition-colors hover:bg-brand/90"
        >
          Coba Lagi
        </button>
        {/* <a> biasa (bukan next/link) disengaja: bila error terjadi di "/" sendiri, navigasi klien ke "/"
            tidak mengubah path sehingga error boundary tidak ter-reset; muat ulang penuh memastikan pulih. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="inline-flex h-[46px] items-center justify-center rounded-full border border-brand/60 px-8 font-body text-[15px] font-medium text-brand transition-colors hover:bg-brand/5"
        >
          Ke Beranda
        </a>
      </div>
    </main>
  );
}