import HeroSection from "@/components/public/home/HeroSection";
import StarMarquee from "@/components/public/home/StarMarquee";
import RoomsSection from "@/components/public/home/RoomsSection";
import FacilitiesSection from "@/components/public/home/FacilitiesSection";
import SocialMediaSection from "@/components/public/home/SocialMediaSection";
import ReviewSection from "@/components/public/home/ReviewSection";
import BookingSection from "@/components/public/home/BookingSection";
import { facilities, rooms, tiktokVideoIds } from "@/lib/data/public";
import { getHero } from "@/lib/data/profile";
import { getHomeReviews } from "@/lib/data/reviews";

export default async function HomePage() {
  // Review dari API (aturan pemilihan 3 review ada di lib/data/reviews.ts).
  const homeReviews = await getHomeReviews();
  // Judul dan deskripsi hero dari admin (Kelola Informasi, Section Home); data statis sebagai cadangan.
  const hero = await getHero();
  return (
    <>
      <HeroSection data={hero} />
      <StarMarquee />
      <RoomsSection rooms={rooms.slice(0, 3)} />
      <FacilitiesSection items={facilities.slice(0, 12)} />
      <SocialMediaSection videoIds={tiktokVideoIds.slice(0, 3)} />
      <ReviewSection reviews={homeReviews} />
      <BookingSection />
    </>
  );
} 