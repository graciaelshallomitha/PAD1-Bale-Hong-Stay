import { apiFetch } from "@/lib/api/client";
import type { ApiEnvelope, FaqDto } from "@/lib/api/dto";
import type { Faq } from "@/lib/data/public";

/**
 * GET /api/faq (dipanggil dari Server Component).
 * Bila BE tidak terjangkau, halaman tetap tampil dengan daftar kosong dan
 * kesalahannya dicatat di log server, bukan merusak seluruh halaman.
 */
export async function getPublicFaqs(): Promise<Faq[]> {
  try {
    const response = await apiFetch<ApiEnvelope<FaqDto[]>>("/faq");
    return response.data.map((dto) => ({
      id: dto.id,
      question: dto.pertanyaan,
      answer: dto.jawaban,
    }));
  } catch (error) {
    console.error("[faq] gagal mengambil data dari API:", error);
    return [];
  }
}