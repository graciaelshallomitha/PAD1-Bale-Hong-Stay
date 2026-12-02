import Image from "next/image";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/lib/constants/navigation";
import type { hero } from "@/lib/data/public";
import { isLocalImageUrl } from "@/lib/api/assets";

export default function HeroSection({ data }: { data: typeof hero }) {
  return (
    // Mobile: teks dulu baru gambar (urutan DOM). Desktop: 2 kolom, teks kiri, gambar kanan.
    <section className="py-10 lg:py-12">
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="font-body text-sm text-gold-text">{data.eyebrow}</p>
          <h1 className="mt-3 max-w-[520px] font-heading text-[40px] italic leading-[1.1] text-brand md:text-[56px] lg:text-[64px]">{data.title}</h1>
          <span className="my-6 block h-[2px] w-[60px] bg-gold" />
          <p className="max-w-[460px] font-body text-[15px] leading-relaxed text-black/80">{data.description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button href={ROUTES.booking} variant="gold">Booking Sekarang</Button>
            <Button href={ROUTES.rooms} variant="outline">Lihat Kamar</Button>
          </div>
        </div>

        {/* Border emas tipis digeser ke kanan-atas, gambar di depannya */}
        <div className="relative">
          <div aria-hidden className="absolute -right-3 -top-3 h-full w-full rounded-xl border border-gold/60 lg:-right-5 lg:-top-5" />
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl lg:aspect-[1.1/1]">
            <Image src={data.image} alt="Bale Hong Stay" fill priority unoptimized={isLocalImageUrl(data.image)} sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </Container>
    </section>
  );
} 