import Link from "next/link";
import FaqSection from "@/components/public/faq/FaqSection"; 
import { getPublicFaqs } from "@/lib/data/faq";

// ASUMSI: sesuaikan dengan route form booking yang sudah kamu buat
const BOOKING_FORM_HREF = "/booking";

export const metadata = {
  title: "FAQ | Bale Hong Stay & Kost Eksklusif",
  description: "Temukan jawaban atas pertanyaan yang sering ditanyakan tentang Bale Hong.",
};

export default async function FaqPage() {
  const faqs = await getPublicFaqs();

  return (
    <main className="bg-cream">
      {/* Header */}
      <section className="px-6 pb-8 pt-12 text-center sm:px-8 md:pb-10 md:pt-16"> 
        <h1 className="font-heading text-[32px] font-light italic tracking-[0.03em] text-gold-text md:text-[48px]">
          Frequently Asked Question
        </h1>
        <p className="mx-auto mt-4 max-w-2xl font-body text-[16px] font-light leading-[30px] text-brand md:text-[20px]">
          Temukan jawaban atas pertanyaan yang sering ditanyakan tentang Bale Hong.
        </p>
      </section>

      {/* Daftar FAQ */}
      <section className="mx-auto max-w-[930px] px-6 sm:px-8">
        <FaqSection items={faqs} />
      </section> 

      {/* CTA */}
      <section className="px-6 pb-20 pt-16 text-center sm:px-8 md:pb-28 md:pt-24">
        <p className="mx-auto max-w-[900px] font-body text-[16px] font-light leading-[30px] text-brand md:text-[20px]">
          Belum menemukan jawaban yang anda cari? Jangan ragu untuk menghubungi kami. Tim Bale
          Hong siap membantu menjawab pertanyaanmu.
        </p>
        <Link
          href={BOOKING_FORM_HREF}
          className="mt-8 inline-flex h-[38px] items-center justify-center rounded-full bg-brand px-8 font-body text-[18px] font-medium tracking-[0.03em] text-white transition-shadow hover:shadow-lg"
        >
          Tanya ke WhatsApp
        </Link>
      </section>
    </main>
  );
} 