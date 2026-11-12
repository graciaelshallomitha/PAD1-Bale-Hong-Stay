// FAQ di panel admin, terhubung ke Laravel:
//   GET    /api/faq             -> daftar (endpoint publik; BE tidak punya daftar khusus admin)
//   GET    /api/admin/faq/{id}  -> satu FAQ
//   POST   /api/admin/faq       -> tambah
//   PUT    /api/admin/faq/{id}  -> ubah
//   DELETE /api/admin/faq/{id}  -> hapus
// Komponen hanya memakai fungsi dan tipe di file ini.

import { apiFetch } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import type { ApiEnvelope, FaqDto } from "@/lib/api/dto";

export type Faq = {
  id: string;
  question: string;
  answer: string;
};

export type FaqInput = { question: string; answer: string };

function toFaq(dto: FaqDto): Faq {
  return { id: String(dto.id), question: dto.pertanyaan, answer: dto.jawaban };
}

function toBody(input: FaqInput) {
  return { pertanyaan: input.question, jawaban: input.answer };
}

const faqPath = (id: string) => `/admin/faq/${encodeURIComponent(id)}`;

export async function getFaqs(): Promise<Faq[]> {
  const response = await apiFetch<ApiEnvelope<FaqDto[]>>("/faq");
  return response.data.map(toFaq);
}

export async function getFaq(id: string): Promise<Faq | null> {
  try {
    const response = await apiFetch<ApiEnvelope<FaqDto>>(faqPath(id), { auth: true });
    return toFaq(response.data);
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}

export async function addFaq(input: FaqInput): Promise<Faq> {
  const response = await apiFetch<ApiEnvelope<FaqDto>>("/admin/faq", {
    method: "POST",
    auth: true,
    body: toBody(input),
  });
  return toFaq(response.data);
}

export async function updateFaq(id: string, input: FaqInput): Promise<Faq> {
  const response = await apiFetch<ApiEnvelope<FaqDto>>(faqPath(id), {
    method: "PUT",
    auth: true,
    body: toBody(input),
  });
  return toFaq(response.data);
}

export async function deleteFaq(id: string): Promise<void> {
  await apiFetch<unknown>(faqPath(id), { method: "DELETE", auth: true });
}