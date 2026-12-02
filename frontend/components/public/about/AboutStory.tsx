import Image from "next/image";
import SectionEyebrow from "@/components/public/SectionEyebrow";
import { isLocalImageUrl } from "@/lib/api/assets";
import { getAboutData } from "@/lib/data/profile";

export default async function AboutStory() {
  // Judul dan cerita dari admin (Kelola Informasi, Section About); data statis sebagai cadangan.
  const { eyebrow, titleLines, description, image, imageAlt } = (await getAboutData()).story;

  return (
    <section className="bg-cream py-16 lg:py-24">
      <div className="mx-auto grid w-full max-w-[1140px] items-center gap-12 px-6 sm:px-8 lg:grid-cols-2 lg:gap-16">
        {/* Kiri: teks */}
        <div>
          <SectionEyebrow>{eyebrow}</SectionEyebrow>

          {/* H1: Crimson Pro 48px light italic, tracking 3% */}
          <h1 className="mt-4 font-heading text-[36px] font-light italic leading-[1.3] tracking-[0.03em] text-brand sm:text-[44px] lg:text-[48px]">
            {titleLines[0]}
            <br />
            {titleLines[1]}
          </h1>

          {/* B1: Jost 20px light, line-height 30 */}
          <p className="mt-6 max-w-[560px] text-[18px] font-light leading-[30px] text-[#33463c] sm:text-[20px]"> 
            {description}
          </p>
        </div>

        {/* Kanan: foto + bingkai emas bergeser (depan-belakang) */}
        <div className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
          {/* Bingkai di belakang: digeser ke kanan-atas */}
          <div
            aria-hidden
            className="absolute -right-4 -top-4 bottom-4 left-4 rounded-3xl border border-gold sm:-right-5 sm:-top-5 sm:bottom-5 sm:left-5"
          />
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-md">
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority
              unoptimized={isLocalImageUrl(image)}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
} 