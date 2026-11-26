import HeroSection from "@/components/public/home/HeroSection";
import StarMarquee from "@/components/public/home/StarMarquee";
import RoomsSection from "@/components/public/home/RoomsSection";
import FacilitiesSection from "@/components/public/home/FacilitiesSection";
import SocialMediaSection from "@/components/public/home/SocialMediaSection";
import ReviewSection from "@/components/public/home/ReviewSection";
import BookingSection from "@/components/public/home/BookingSection";
import { getHero, getTikTokContent } from "@/lib/data/profile";
import { getHomeReviews } from "@/lib/data/reviews";
import { getRooms } from "@/lib/data/rooms";
import { getCommonFacilities } from "@/lib/data/info";

export default async function HomePage() {
  // Kelima data tidak saling bergantung, jadi diambil bersamaan (bukan satu per satu).
  const [hero, rooms, commonFacilities, tiktok, homeReviews] = await Promise.all([
    getHero(), // judul + deskripsi hero dari admin (cadangan: data statis)
    getRooms(), // dari GET /api/kamar
    getCommonFacilities(), // Fasilitas Umum dari admin
    getTikTokContent(), // link video dari Kelola Konten, link profil dari Kelola Informasi
    getHomeReviews(), // aturan pemilihan 3 review ada di lib/data/reviews.ts
  ]);

  return (
    <>
      <HeroSection data={hero} />
      <StarMarquee />
      <RoomsSection rooms={rooms.slice(0, 3)} />
      <FacilitiesSection items={commonFacilities.slice(0, 12).map((name) => ({ name }))} />
      {/* key: bila daftar video berubah, komponen mulai dari awal (video aktif tidak "nyasar") */}
      <SocialMediaSection key={tiktok.videoIds.join(",")} videoIds={tiktok.videoIds} profileUrl={tiktok.profileUrl} />
      <ReviewSection reviews={homeReviews} />
      <BookingSection />
    </>
  );
} 