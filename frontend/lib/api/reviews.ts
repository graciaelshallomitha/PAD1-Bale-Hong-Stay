import { dummyReviews } from "@/lib/data/reviews";
import type { NewReviewPayload, PaginatedReviews } from "@/lib/types/review";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * TODO(API): nama endpoint belum final.
 * Rencana: GET /api/reviews?page=1&per_page=6
 * Backend hanya mengembalikan review yang disetujui admin (is_visible = true),
 * diurutkan dari yang terbaru.
 */
export async function getApprovedReviews(
  page: number,
  perPage = 6
): Promise<PaginatedReviews> {
  await sleep(400); // simulasi jaringan, hapus saat pakai API asli

  const total = dummyReviews.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), lastPage);
  const start = (safePage - 1) * perPage;

  return {
    data: dummyReviews.slice(start, start + perPage),
    meta: { currentPage: safePage, lastPage, perPage, total },
  };
}

/**
 * TODO(API): nama endpoint belum final.
 * Rencana: POST /api/reviews dengan body NewReviewPayload.
 * Review baru berstatus pending sampai admin menyetujui.
 */
export async function submitReview(payload: NewReviewPayload): Promise<void> {
  await sleep(600);
  console.log("DUMMY submit:", payload);
  // Saat API asli: if (!res.ok) throw new Error(...)
} 