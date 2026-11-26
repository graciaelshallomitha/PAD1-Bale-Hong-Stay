import GalleryBrowser from "@/components/public/gallery/GalleryBrowser";
import { getGalleryImages } from "@/lib/data/gallery";

export const metadata = { title: "Gallery | Bale Hong" };

export default async function GalleryPage() {
  const images = await getGalleryImages();

  return (
    <section className="bg-cream">
      <div className="mx-auto w-full max-w-[1140px] px-6 pb-[90px] pt-10 sm:px-8 lg:pt-[50px]">
        <header className="text-center">
          {/* H1: Crimson Pro 48 light italic, tracking 3% */}
          <h1 className="font-heading text-[40px] font-light italic tracking-[0.03em] text-gold-text md:text-[48px]">
            Our Gallery
          </h1>
          {/* B1: Jost 20 light, lh 30 */}
          <p className="mt-3 text-[18px] font-light leading-[30px] text-brand md:text-[20px]">
            Lihat berbagai sudut dan suasana Bale Hong melalui galeri kami
          </p>
        </header>

        <GalleryBrowser images={images} />
      </div>
    </section>
  );
} 