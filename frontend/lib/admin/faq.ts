// ============================================================================
// DUMMY DATA + FAKE API.
// No Laravel API contract exists yet. Field names and the functions below are
// placeholders. Keep every call in this file so that, when the contract is
// ready, only this file changes.
// ============================================================================

export type Faq = {
  id: string;
  question: string;
  answer: string;
};

export type FaqInput = { question: string; answer: string };

let faqs: Faq[] = [
  {
    id: "f-1",
    question: "Apakah terdapat tempat parkir untuk mobil?",
    answer: "Ya, Bale Hong menyediakan tempat parkir yang luas untuk mobil.",
  },
  {
    id: "f-2",
    question: "Apakah tersedia layanan sarapan?",
    answer: "Contoh jawaban dummy untuk pertanyaan kedua. Isi sebenarnya akan datang dari API.",
  },
  {
    id: "f-3",
    question: "Bagaimana cara melakukan pemesanan kamar?",
    answer:
      "Contoh jawaban dummy yang sengaja dibuat lebih panjang supaya terlihat bagaimana teks jawaban turun ke baris berikutnya di dalam kartu tanpa terpotong dan tanpa merusak tata letak tombol di sebelahnya.",
  },
];

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getFaqs(): Promise<Faq[]> {
  await delay();
  return faqs.map((faq) => ({ ...faq }));
}

export async function getFaq(id: string): Promise<Faq | null> {
  await delay(200);
  const found = faqs.find((faq) => faq.id === id);
  return found ? { ...found } : null;
}

export async function addFaq(input: FaqInput): Promise<Faq> {
  await delay();

  // TODO(API): the server returns the real id.
  const created: Faq = { id: `f-${crypto.randomUUID()}`, ...input };
  faqs = [...faqs, created]; // new FAQs go to the END (assumption)
  return { ...created };
}

export async function updateFaq(id: string, input: FaqInput): Promise<Faq> {
  await delay();

  const current = faqs.find((faq) => faq.id === id);
  if (!current) throw new Error("FAQ tidak ditemukan.");

  const updated: Faq = { ...current, ...input };
  faqs = faqs.map((faq) => (faq.id === id ? updated : faq));
  return { ...updated };
}

export async function deleteFaq(id: string): Promise<void> {
  await delay();
  faqs = faqs.filter((faq) => faq.id !== id);
}