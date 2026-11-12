import { apiFetch } from "@/lib/api/client";
import { ANONYMOUS_NAME } from "@/lib/api/dto";
import type { ApiEnvelope, UlasanDto } from "@/lib/api/dto";

// Review di panel admin, terhubung ke Laravel:
//   GET /api/admin/ulasan              -> semua review (publish dan arsip)
//   PUT /api/admin/ulasan/{id}/status  -> { status: "publish" | "arsip" }
// Komponen hanya memakai getReviews / setReviewArchived dan tipe Review di bawah.

export type Review = {
  id: string;
  rating: number; // 1-5
  content: string;
  author: string | null; // null = shown as "Anonim"
  createdAt: string; // ISO 8601
  isArchived: boolean;
};

function toReview(dto: UlasanDto): Review {
  return {
    id: String(dto.id),
    rating: dto.rating,
    content: dto.teks,
    // BE menyimpan review tanpa nama sebagai "Anonim"; UI admin memakai null.
    author: dto.nama_pengunjung === ANONYMOUS_NAME ? null : dto.nama_pengunjung,
    createdAt: dto.created_at,
    isArchived: dto.status === "arsip",
  };
}

export async function getReviews(): Promise<Review[]> {
  const response = await apiFetch<ApiEnvelope<UlasanDto[]>>("/admin/ulasan", { auth: true });
  return response.data.map(toReview);
}

export async function setReviewArchived(id: string, isArchived: boolean): Promise<void> {
  await apiFetch<unknown>(`/admin/ulasan/${encodeURIComponent(id)}/status`, {
    method: "PUT",
    auth: true,
    body: { status: isArchived ? "arsip" : "publish" },
  });
}