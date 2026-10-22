"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import StarRating from "./StarRating";
import { submitReview } from "@/lib/api/reviews";

const NAME_MAX = 60;
const CONTENT_MIN = 20;
const CONTENT_MAX = 1000;

type Errors = Partial<Record<"rating" | "name" | "content" | "agree" | "submit", string>>;

export default function ReviewForm() {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [name, setName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [content, setContent] = useState("");
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): Errors {
    const e: Errors = {};
    if (rating < 1) e.rating = "Pilih jumlah bintang terlebih dahulu.";
    if (!isAnonymous && name.trim().length === 0) e.name = "Nama wajib diisi, atau centang kirim sebagai anonim.";
    if (content.trim().length < CONTENT_MIN) e.content = `Ulasan minimal ${CONTENT_MIN} karakter.`;
    if (content.trim().length > CONTENT_MAX) e.content = `Ulasan maksimal ${CONTENT_MAX} karakter.`;
    if (!agree) e.agree = "Anda harus menyetujui pernyataan ini.";
    return e;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (submitting) return; // cegah double submit

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await submitReview({
        rating,
        name: isAnonymous ? "" : name.trim(),
        isAnonymous,
        content: content.trim(),
      });
      sessionStorage.setItem("review_submitted", "1"); // dipakai untuk menjaga halaman thank-you
      router.push("/review/thank-you");
    } catch {
      setErrors({ submit: "Ulasan gagal dikirim. Silakan coba lagi." });
      setSubmitting(false);
    }
  }

  return (
   <form
     onSubmit={handleSubmit}
     noValidate
     className="mx-auto w-full max-w-[524px] space-y-5 rounded-[2rem] bg-white px-6 py-10 shadow-[0_4px_16px_rgba(0,0,0,0.12)] sm:px-10"
   >
    {/* Bintang */}
    <div>
      <StarRating value={rating} onChange={setRating} size={36} />
      <div className="text-center"><FieldError message={errors.rating} /></div>
    </div>

    {/* Nama */}
    <div>
      <input
        type="text"
        aria-label="Nama"
        value={name}
        maxLength={NAME_MAX}
        disabled={isAnonymous}
        onChange={(e) => setName(e.target.value)}
        placeholder="Nama"
        className="h-[43px] w-full rounded-md border border-forest bg-white px-4 font-sans font-light text-forest outline-none placeholder:text-brand/70 focus:ring-2 focus:ring-brand/30 disabled:bg-forest/5"
      />
      <label className="mt-2 flex cursor-pointer items-center gap-2 font-sans text-base font-light text-forest">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-4 w-4 accent-brand"
        />
        Kirim sebagai anonim
      </label>
      <FieldError message={errors.name} />
    </div>

    {/* Ulasan */}
    <div>
      <textarea
        aria-label="Ulasan"
        value={content}
        maxLength={CONTENT_MAX}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Ketik ulasan"
        className="h-[148px] w-full resize-none rounded-md border border-forest bg-white px-4 py-3 font-sans font-light text-forest outline-none placeholder:text-brand/70 focus:ring-2 focus:ring-brand/30"
      />
      <FieldError message={errors.content} />

      <label className="mt-3 flex cursor-pointer items-start gap-2 font-sans text-base font-light text-forest">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-brand"
        />
        Ulasan ini murni berdasarkan apa yang saya alami sendiri.
      </label>
      <FieldError message={errors.agree} />
    </div>

    {errors.submit && (
      <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
        {errors.submit}
      </p>
    )}

    {/* Mengikuti guide button: tinggi 38px, radius pill, hover shadow, disabled abu-abu */}
    <button
      type="submit"
      disabled={submitting}
      className="mt-4 h-[38px] w-full rounded-full bg-brand font-sans text-lg font-medium text-white transition-shadow hover:shadow-md disabled:cursor-not-allowed disabled:bg-[#6E7773]"
    >
      {submitting ? "Mengirim…" : "Kirim Ulasan"}
    </button>
  </form>
);
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 font-sans text-sm text-red-600">
      {message}
    </p>
  );
}  