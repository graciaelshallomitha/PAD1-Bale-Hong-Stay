import { apiFetch } from "@/lib/api/client";
import type { ApiEnvelope, UlasanDto } from "@/lib/api/dto";
import type { Review } from "@/lib/data/public";
import { loadOrFallback } from "@/lib/data/safe";

// Jumlah kartu di carousel Home.
const HOME_REVIEW_COUNT = 3;

/**
 * Review untuk carousel Home: GET /api/ulasan (hanya yang berstatus publish).
 *
 * ATURAN YANG BERLAKU: yang ditampilkan adalah 3 review TERBARU. Review baru langsung
 * menggeser yang paling lama keluar dari carousel; mengarsipkan salah satunya
 * memunculkan review berikutnya (butuh sampai 60 detik karena cache).
 */
export async function getHomeReviews(): Promise<Review[]> {
  return loadOrFallback(
    "home-review",
    async () => {
      const response = await apiFetch<ApiEnvelope<UlasanDto[]>>("/ulasan");
      return response.data
        .map((dto) => ({
          id: dto.id,
          name: dto.nama_pengunjung,
          rating: dto.rating,
          text: dto.teks,
          createdAt: dto.created_at,
        }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)) // terbaru dulu
        .slice(0, HOME_REVIEW_COUNT);
    },
    [],
  );
} 