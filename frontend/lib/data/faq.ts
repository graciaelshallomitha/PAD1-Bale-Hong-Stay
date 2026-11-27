import { apiFetch } from "@/lib/api/client";
import type { ApiEnvelope, FaqDto } from "@/lib/api/dto";
import type { Faq } from "@/lib/data/public";
import { loadOrFallback } from "@/lib/data/safe";

/**
 * GET /api/faq (dipanggil dari Server Component).
 * Kegagalan API: lihat lib/data/safe.ts (produksi melempar error agar cache ISR lama dipakai).
 */
export async function getPublicFaqs(): Promise<Faq[]> {
  return loadOrFallback(
    "faq",
    async () => {
      const response = await apiFetch<ApiEnvelope<FaqDto[]>>("/faq");
      return response.data.map((dto) => ({
        id: dto.id,
        question: dto.pertanyaan,
        answer: dto.jawaban,
      }));
    },
    [],
  );
}