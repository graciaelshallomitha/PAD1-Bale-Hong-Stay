"use client";

import { useEffect, useMemo, useState } from "react";

import { PageContent, PageHeader } from "@/components/admin/layout/PageHeader";
import ReviewCard from "@/components/admin/review/ReviewCard";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { getReviews, setReviewArchived } from "@/lib/admin/reviews";
import type { Review } from "@/lib/admin/reviews";

type Filter = "latest" | "all" | "archived";

const LATEST_LIMIT = 6;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "latest", label: "Review Terbaru" },
  { value: "all", label: "Semua Review" },
  { value: "archived", label: "Review Diarsipkan" },
];

// Not in the design: wording is ours.
const EMPTY_MESSAGES: Record<Filter, string> = {
  latest: "Belum ada review terbaru.",
  all: "Belum ada review.",
  archived: "Belum ada review yang diarsipkan.",
};

export default function ReviewManager() {
  const [reviews, setReviews] = useState<Review[] | null>(null); // null = loading
  const [filter, setFilter] = useState<Filter>("latest");
  const [pending, setPending] = useState<Review | null>(null); // review awaiting confirmation
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getReviews()
      .then((data) => {
        if (!ignore) setReviews(data);
      })
      .catch(() => {
        if (!ignore) setError("Gagal memuat review. Silakan muat ulang halaman.");
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Derived data: never store this in state, just compute it from
  // `reviews` + `filter` so the two can never go out of sync.
  const visibleReviews = useMemo(() => {
    if (!reviews) return [];

    const sorted = [...reviews].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    if (filter === "archived") return sorted.filter((review) => review.isArchived);

    const active = sorted.filter((review) => !review.isArchived);
    return filter === "latest" ? active.slice(0, LATEST_LIMIT) : active;
  }, [reviews, filter]);

  async function handleConfirm() {
    if (!pending) return;

    const target = pending;
    const nextArchived = !target.isArchived;

    setIsSaving(true);
    setError("");

    try {
      await setReviewArchived(target.id, nextArchived);

      setReviews((current) =>
        current
          ? current.map((review) =>
              review.id === target.id
                ? { ...review, isArchived: nextArchived }
                : review,
            )
          : current,
      );
    } catch {
      setError("Gagal menyimpan perubahan. Silakan coba lagi.");
    } finally {
      setIsSaving(false);
      setPending(null);
    }
  }

  // Wording of the popup depends on the direction of the action.
  const isArchiving = pending ? !pending.isArchived : true;

  return (
    <>
      <PageHeader title="Kelola Review">
        <div
          role="group"
          aria-label="Filter review"
          className="-mx-6 -my-1 flex gap-2 overflow-x-auto px-6 py-1 [scrollbar-width:none] sm:mx-0 sm:gap-4 sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {FILTERS.map(({ value, label }) => {
            const isActive = filter === value;

            return (
              <button
                key={value}
                type="button"
                onClick={(event) => {
                  setFilter(value);
                  event.currentTarget.scrollIntoView({
                    behavior: "smooth",
                    inline: "nearest",
                    block: "nearest",
                  });
                }}
                aria-pressed={isActive}
                className={`shrink-0 whitespace-nowrap h-[34px] rounded-full border border-[#4F7060] px-4 text-[15px] font-medium tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 ${
                  isActive
                    ? "bg-[#4F7060] text-white"
                    : "bg-transparent text-[#4F7060] hover:bg-[#4F7060]/10"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </PageHeader>

      <PageContent>
        {error && (
          <p role="alert" className="mb-4 text-[16px] leading-[24px] font-light text-red-500">
            * {error}
          </p>
        )}

        {reviews === null ? (
          !error && (
            <p role="status" className="text-[16px] font-light text-[#222222]">
              Memuat review...
            </p>
          )
        ) : visibleReviews.length === 0 ? (
          <p className="text-[16px] font-light text-[#222222]">{EMPTY_MESSAGES[filter]}</p>
        ) : (
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleReviews.map((review) => (
              <li key={review.id} className="flex">
                <ReviewCard review={review} onToggleArchive={setPending} />
              </li>
            ))}
          </ul>
        )}
      </PageContent>

      <ConfirmDialog
        open={pending !== null}
        title={isArchiving ? "Arsipkan Review?" : "Batalkan Arsip Review?"}
        description={
          isArchiving
            ? "Review ini tidak akan ditampilkan di halaman utama. Anda dapat menampilkannya kembali melalui Review Diarsipkan."
            : "Review ini akan ditampilkan kembali di halaman utama setelah arsip dibatalkan." 
        }
        confirmLabel={isArchiving ? "Arsipkan" : "Batalkan Arsip"} 
        isLoading={isSaving}
        onClose={() => setPending(null)}
        onConfirm={handleConfirm}
      />
    </>
  );
} 