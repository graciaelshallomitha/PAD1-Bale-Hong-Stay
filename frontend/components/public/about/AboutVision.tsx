import SectionEyebrow from "@/components/public/SectionEyebrow";
import { getAboutData } from "@/lib/data/profile";

export default async function AboutVision() {
  // Kutipan visi dari admin (Section Our Vision, judul = visi); data statis sebagai cadangan.
  const { eyebrow, quote } = (await getAboutData()).vision;

  return (
    <section className="bg-brand py-20 text-center lg:py-32">
      <div className="mx-auto max-w-[1140px] px-6 sm:px-8">
        <SectionEyebrow centered>{eyebrow}</SectionEyebrow>

        <blockquote className="mx-auto mt-8 max-w-[900px] font-heading text-[32px] font-light italic leading-[1.35] tracking-[0.03em] text-cream sm:text-[40px] lg:text-[48px]">
          {quote}
        </blockquote>
      </div>
    </section>
  );
}