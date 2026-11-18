import { apiFetch } from "@/lib/api/client";
import type { ApiEnvelope, UlasanDto } from "@/lib/api/dto";
import type { NewReviewPayload, PaginatedReviews, Review } from "@/lib/types/review";

function toReview(dto: UlasanDto): Review {
  return {
    id: dto.id,
    rating: dto.rating,
    content: dto.teks,
    name: dto.nama_pengunjung, // BE sudah mengisi "Anonim" bila tidak ada nama
  };
}

/**
 * GET /api/ulasan: BE mengembalikan SEMUA review berstatus publish, terbaru dulu,
 * tanpa paginasi. Selama datanya kecil, halaman dibagi di sini. Bila BE kelak
 * menyediakan ?page dan meta, cukup ganti isi fungsi ini; pemanggil tidak berubah.
 */
export async function getApprovedReviews(
  page: number,
  perPage = 6,
): Promise<PaginatedReviews> {
  const response = await apiFetch<ApiEnvelope<UlasanDto[]>>("/ulasan");
  const all = response.data.map(toReview);

  const total = all.length;
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), lastPage);
  const start = (safePage - 1) * perPage;

  return {
    data: all.slice(start, start + perPage),
    meta: { currentPage: safePage, lastPage, perPage, total },
  };
}

/**
 * POST /api/ulasan. Review langsung tampil (BE tidak punya tahap moderasi);
 * admin dapat mengarsipkannya. Nama kosong atau anonim: field nama tidak dikirim,
 * BE mengisinya "Anonim".
 */
export async function submitReview(payload: NewReviewPayload): Promise<void> {
  const name = payload.isAnonymous ? "" : payload.name.trim();

  await apiFetch<unknown>("/ulasan", {
    method: "POST",
    body: {
      rating: payload.rating,
      teks: payload.content.trim(),
      ...(name ? { nama_pengunjung: name } : {}),
    },
  });
}