"use client";

import { useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import FaqAccordion from "@/components/public/faq/FaqAccordion";
import Pagination from "@/components/public/review/Pagination";
import type { Faq } from "@/lib/data/public";

type FaqSectionProps = {
  items: Faq[];
};

// Jumlah pertanyaan per halaman (sama seperti halaman Review).
const PER_PAGE = 6;

export default function FaqSection({ items }: FaqSectionProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const topRef = useRef<HTMLDivElement>(null);

  // Dihitung ulang hanya kalau items atau query berubah
  const filteredItems = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return items;

    return items.filter(
      (item) =>
        item.question.toLowerCase().includes(keyword) ||
        item.answer.toLowerCase().includes(keyword),
    );
  }, [items, query]);

  const isSearching = query.trim().length > 0;

  // Halaman dijepit ke rentang yang valid, jadi tetap aman bila jumlah hasil menyusut
  // (mis. data diperbarui). Kata kunci baru selalu mengembalikan ke halaman 1.
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  const goToPage = (next: number) => {
    setPage(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={topRef}>
      {/* Search bar */}
      <div className="relative mb-6 md:mb-10">
        <label htmlFor="faq-search" className="sr-only">
          Cari pertanyaan
        </label>
        <input
          id="faq-search"
          type="text"
          inputMode="search"
          autoComplete="off"
          value={query}
          onChange={(e) => changeQuery(e.target.value)}
          placeholder="Cari pertanyaan..."
          className="h-12 w-full rounded-full border border-forest bg-transparent pl-6 pr-14 font-body text-[16px] font-light text-forest placeholder:text-forest/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/30"
        />
        <Search
          strokeWidth={1.5}
          className="pointer-events-none absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 text-forest"
          aria-hidden="true"
        />
      </div>

      {/* Info untuk screen reader: jumlah hasil */}
      <p className="sr-only" aria-live="polite">
        {isSearching ? `${filteredItems.length} hasil ditemukan` : ""}
      </p>

      {/* Hasil */}
      {isSearching && filteredItems.length === 0 ? (
        <div className="py-10 text-center font-body font-light text-forest">
          <p className="text-[18px] md:text-[20px]">
            Tidak ada pertanyaan yang cocok dengan &ldquo;{query.trim()}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => changeQuery("")}
            className="mt-3 text-[16px] underline underline-offset-4 hover:opacity-70"
          >
            Hapus pencarian
          </button>
        </div>
      ) : (
        // key: tiap halaman memulai accordion dari awal (item pertama terbuka).
        <FaqAccordion key={currentPage} items={pageItems} />
      )}

      <div className="mt-12">
        <Pagination page={currentPage} totalPages={totalPages} onPageChange={goToPage} label="Paginasi pertanyaan" />
      </div>
    </div>
  );
} 