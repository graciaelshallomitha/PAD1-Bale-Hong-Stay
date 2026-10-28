"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { Review } from "@/lib/data/public";

const AUTO_SLIDE_MS = 10_000; // jeda antar slide otomatis (10 detik)

const cardsOf = (el: HTMLElement) => Array.from(el.children) as HTMLElement[];
const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Carousel berbasis scroll-snap:
// - geser jari / trackpad / panah / titik = native scroll, jadi user bebas geser sendiri
// - slide otomatis = setTimeout 10 detik yang SELALU di-reset setiap posisi berubah
//   (otomatis maupun manual), jadi setelah user geser sendiri hitungan 10 detik mulai dari awal.
export default function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0); // kartu paling kiri yang sedang tampil
  const [count, setCount] = useState(reviews.length); // jumlah posisi geser (tergantung berapa kartu yang muat)
  const [paused, setPaused] = useState(false);

  // Baca kondisi layout nyata: ada berapa posisi, dan sekarang di posisi ke berapa
  const sync = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const lefts = cardsOf(el).map((c) => c.offsetLeft);
    const maxScroll = el.scrollWidth - el.clientWidth;
    const positions = Math.max(1, lefts.filter((l) => l <= maxScroll + 1).length);
    let nearest = 0;
    lefts.forEach((l, i) => {
      if (Math.abs(l - el.scrollLeft) < Math.abs(lefts[nearest] - el.scrollLeft)) nearest = i;
    });
    setCount(positions);
    setIndex(Math.min(nearest, positions - 1));
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, [sync, reviews.length]);

  const goTo = useCallback((i: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: cardsOf(el)[i].offsetLeft, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  // Setelah posisi terakhir, kembali ke awal
  const next = useCallback(() => goTo(index >= count - 1 ? 0 : index + 1), [goTo, index, count]);
  const prev = () => goTo(index <= 0 ? count - 1 : index - 1);

  useEffect(() => {
    if (paused || count <= 1 || prefersReducedMotion()) return;
    const timer = setTimeout(next, AUTO_SLIDE_MS);
    return () => clearTimeout(timer);
  }, [paused, count, next]); // `next` berubah setiap index berubah, jadi timer ter-reset

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Ulasan tamu"
      // Jeda saat mouse di atas carousel atau fokus keyboard. Bukan untuk sentuhan, supaya di HP tidak "macet".
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={scrollerRef}
        onScroll={sync}
        className="relative mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((r) => (
          <article
            key={r.id}
            className="flex shrink-0 basis-full snap-start flex-col items-center rounded-xl bg-white p-6 text-center shadow-md md:basis-[calc((100%_-_3rem)/3)]"
          >
            <div className="flex gap-1 text-gold" aria-label={`${r.rating} dari 5 bintang`}>
              {Array.from({ length: r.rating }).map((_, i) => (<Star key={i} size={16} fill="currentColor" />))}
            </div>
            <p className="mt-4 line-clamp-4 font-heading text-[17px] leading-snug text-black/80">{r.text}</p>
            <p className="mt-4 font-body text-sm text-gold-text">· by {r.name} ·</p>
          </article>
        ))}
      </div>

      {count > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button onClick={prev} aria-label="Ulasan sebelumnya"
            className="flex size-10 items-center justify-center rounded-full border border-gold/60 text-gold transition-colors hover:bg-gold/10">
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: count }).map((_, i) => (
              <button key={i} onClick={() => goTo(i)} aria-label={`Ke ulasan ${i + 1}`} aria-current={i === index}
                className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-gold" : "w-2 bg-white/40"}`} />
            ))}
          </div>
          <button onClick={next} aria-label="Ulasan berikutnya"
            className="flex size-10 items-center justify-center rounded-full border border-gold/60 text-gold transition-colors hover:bg-gold/10">
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
}