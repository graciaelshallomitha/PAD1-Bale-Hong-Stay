"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { addFaq, getFaq, updateFaq } from "@/lib/admin/faq";

// Our assumptions, not in the design. Laravel must validate again.
const MAX_QUESTION_LENGTH = 255;
const MAX_ANSWER_LENGTH = 2000;

type FaqFormProps = { mode: "add" } | { mode: "edit"; faqId: string };

type LoadState = "loading" | "ready" | "not-found" | "error";
type FormErrors = { question?: string; answer?: string };

const fieldBase =
  "w-full rounded-[7px] border bg-white px-4 text-[18px] leading-[30px] font-light text-[#222222] outline-none transition focus:ring-2";

function fieldClass(hasError: boolean) {
  return `${fieldBase} ${
    hasError ? "border-red-500 focus:ring-red-500/20" : "border-forest focus:ring-forest/20"
  }`;
}

// One form for both "Tambah FAQ" and "Edit FAQ".
export default function FaqForm(props: FaqFormProps) {
  const router = useRouter();
  const isEdit = props.mode === "edit";
  const faqId = props.mode === "edit" ? props.faqId : null;

  const [loadState, setLoadState] = useState<LoadState>(isEdit ? "loading" : "ready");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit mode: load the FAQ being edited.
  // (Data diambil dari API lewat token di browser, jadi ini harus berjalan di klien.)
  useEffect(() => {
    if (!faqId) return;
    let ignore = false;

    getFaq(faqId)
      .then((found) => {
        if (ignore) return;
        if (!found) {
          setLoadState("not-found");
          return;
        }
        setQuestion(found.question);
        setAnswer(found.answer);
        setLoadState("ready");
      })
      .catch(() => {
        if (!ignore) setLoadState("error");
      });

    return () => {
      ignore = true;
    };
  }, [faqId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = { question: question.trim(), answer: answer.trim() };

    const found: FormErrors = {};
    if (!input.question) found.question = "Pertanyaan wajib diisi.";
    if (!input.answer) found.answer = "Jawaban wajib diisi.";

    setErrors(found);
    setSubmitError("");
    if (Object.keys(found).length > 0) return;

    setIsSubmitting(true);

    try {
      if (faqId) await updateFaq(faqId, input);
      else await addFaq(input);

      router.push("/admin/faq");
    } catch {
      setSubmitError("Gagal menyimpan FAQ. Silakan coba lagi.");
      setIsSubmitting(false);
    }
  }

  const title = isEdit ? "Edit FAQ" : "Tambah FAQ";

  return (
    <main className="min-h-dvh bg-cream px-6 py-6 sm:px-8 sm:py-8">
      <div className="flex min-h-[calc(100dvh-3rem)] items-center justify-center sm:min-h-[calc(100dvh-4rem)]">
        <section className="w-full max-w-[1032px] rounded-[24px] bg-white px-6 py-9 shadow-[0_4px_14px_rgba(0,0,0,0.30)] sm:px-10 sm:py-11 md:px-[70px] md:py-[56px]">
          <h1 className="mb-6 font-heading text-[32px] leading-[1.1] font-normal tracking-normal text-forest sm:mb-8 sm:text-[40px]">
            {title}
          </h1>

          {loadState === "loading" && (
            <p role="status" className="text-[16px] font-light text-[#222222]">
              Memuat FAQ...
            </p>
          )}

          {(loadState === "not-found" || loadState === "error") && (
            <div className="space-y-3">
              <p role="alert" className="text-[16px] font-light text-red-500">
                * {loadState === "not-found" ? "FAQ tidak ditemukan." : "Gagal memuat FAQ."}
              </p>
              <Link href="/admin/faq" className="text-[16px] font-medium text-[#4F7060] hover:underline">
                Kembali ke Kelola FAQ
              </Link>
            </div>
          )}

          {loadState === "ready" && (
            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-4">
                <div>
                  <label htmlFor="faq-question" className="mb-2 block text-[18px] leading-[30px] font-light text-forest">
                    Pertanyaan
                  </label>
                  <input
                    id="faq-question"
                    name="question"
                    type="text"
                    value={question}
                    maxLength={MAX_QUESTION_LENGTH}
                    onChange={(event) => {
                      setQuestion(event.target.value);
                      setErrors((current) => ({ ...current, question: undefined }));
                    }}
                    aria-invalid={Boolean(errors.question)}
                    aria-describedby={errors.question ? "faq-question-error" : undefined}
                    className={`h-[58px] ${fieldClass(Boolean(errors.question))}`}
                  />
                  {errors.question && (
                    <p id="faq-question-error" role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
                      * {errors.question}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="faq-answer" className="mb-2 block text-[18px] leading-[30px] font-light text-forest">
                    Jawaban
                  </label>
                  <textarea
                    id="faq-answer"
                    name="answer"
                    value={answer}
                    maxLength={MAX_ANSWER_LENGTH}
                    onChange={(event) => {
                      setAnswer(event.target.value);
                      setErrors((current) => ({ ...current, answer: undefined }));
                    }}
                    aria-invalid={Boolean(errors.answer)}
                    aria-describedby={errors.answer ? "faq-answer-error" : undefined}
                    className={`min-h-[107px] resize-y py-3 ${fieldClass(Boolean(errors.answer))}`}
                  />
                  {errors.answer && (
                    <p id="faq-answer-error" role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
                      * {errors.answer}
                    </p>
                  )}
                </div>
              </div>

              {isEdit ? (
                <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-[26px]">
                  <Link
                    href="/admin/faq"
                    className="flex h-[50px] items-center justify-center rounded-full border border-[#4F7060] bg-white px-4 text-[18px] leading-[30px] font-medium text-[#4F7060] transition hover:bg-[#4F7060]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2"
                  >
                    Batalkan Perubahan
                  </Link>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-[50px] rounded-full bg-[#4F7060] px-4 text-[18px] leading-[30px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-10 h-[50px] w-full rounded-full bg-[#4F7060] px-4 text-[18px] leading-[30px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:mt-12"
                >
                  {isSubmitting ? "Menyimpan..." : "Tambah FAQ"}
                </button>
              )}

              {submitError && (
                <p role="alert" className="mt-3 text-center text-[16px] leading-6 font-light text-red-500">
                  * {submitError}
                </p>
              )}
            </form>
          )}
        </section>
      </div>
    </main>
  );
}