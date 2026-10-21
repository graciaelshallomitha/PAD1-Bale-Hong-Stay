import HeroSection from "@/components/public/home/HeroSection";
import StarMarquee from "@/components/public/home/StarMarquee";
import RoomsSection from "@/components/public/home/RoomsSection";
import FacilitiesSection from "@/components/public/home/FacilitiesSection";
import SocialMediaSection from "@/components/public/home/SocialMediaSection";
import ReviewSection from "@/components/public/home/ReviewSection";
import BookingSection from "@/components/public/home/BookingSection";
import { facilities, hero, reviews, rooms, tiktokVideoIds } from "@/lib/data/public";

export default function HomePage() {
  // Review: 3 TERLAMA (sesuai permintaan). Nanti urutan ini dikerjakan di API/query.
  const oldestReviews = [...reviews].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).slice(0, 3);
  return (
    <>
      <HeroSection data={hero} />
      <StarMarquee />
      <RoomsSection rooms={rooms.slice(0, 3)} />
      <FacilitiesSection items={facilities.slice(0, 12)} />
      <SocialMediaSection videoIds={tiktokVideoIds.slice(0, 3)} />
      <ReviewSection reviews={oldestReviews} />
      <BookingSection />
    </>
  );
} 