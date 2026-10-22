"use client";

import { useEffect, useRef, useState } from "react";
import ReviewCard from "./ReviewCard";
import Pagination from "./Pagination";
import { getApprovedReviews } from "@/lib/api/reviews";
import type { PaginatedReviews } from "@/lib/types/review";

const PER_PAGE = 6;

type FetchState = {
  key: string; // permintaan mana yang dijawab oleh state ini
  result?: PaginatedReviews;
  error?: boolean;
};

export default function GuestExperiences() {
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);
  const [state, setState] = useState<FetchState | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  // Identitas permintaan saat ini. Berubah kalau halaman berganti atau user menekan "Coba lagi".
  const requestKey = `${page}-${retryKey}`;

  // Derived state: loading = jawaban yang kita pegang bukan untuk permintaan saat ini.
  const loading = state?.key !== requestKey;
  const result = state?.result;

  useEffect(() => {
    let cancelled = false; // cegah race condition saat klik halaman cepat-cepat

    getApprovedReviews(page, PER_PAGE)
      .then((res) => {
        if (!cancelled) setState({ key: requestKey, result: res });
      })
      .catch(() => {
        if (!cancelled) setState({ key: requestKey, error: true });
      });

    return () => {
      cancelled = true;
    };
  }, [page, requestKey]);

  // Setelah ganti halaman, kembali ke awal section (bukan saat load pertama)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page]);

  return (
    <section ref={sectionRef} className="bg-cream px-6 py-16 sm:px-8 lg:px-[60px] lg:py-24">
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-3xl text-center">
            <h1 className="text-h1 text-gold">Guest Experiences</h1>
            <p className="text-b1 mt-4 text-forest">
                Setiap kunjungan meninggalkan cerita. Berikut pengalaman dan kesan yang dibagikan oleh para
                tamu Bale Hong.
            </p>
        </header> 

        <div className="mt-12 min-h-[320px]" aria-live="polite">
          {loading && <GridSkeleton />}

          {!loading && state?.error && (
            <div className="text-center">
              <p className="text-forest">Ulasan gagal dimuat.</p> 
              <button
                type="button"
                onClick={() => setRetryKey((k) => k + 1)}
                className="mt-3 rounded-lg bg-brand px-5 py-2 text-white"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!loading && result?.data.length === 0 && (
            <p className="text-center text-foreground/70">Belum ada ulasan yang ditampilkan.</p>
          )}

          {!loading && result && result.data.length > 0 && (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {result.data.map((review) => (
                <li key={review.id}>
                  <ReviewCard review={review} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {result && (
          <div className="mt-12">
            <Pagination page={page} totalPages={result.meta.lastPage} onPageChange={setPage} />
          </div>
        )}
      </div>
    </section>
  );
}

function GridSkeleton() {
  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <li key={i} className="h-52 animate-pulse rounded-xl bg-brand/10" />
      ))}
    </ul>
  );
} 