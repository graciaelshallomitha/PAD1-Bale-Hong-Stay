import type { Metadata } from "next";
import AboutStory from "@/components/public/about/AboutStory";
import AboutVision from "@/components/public/about/AboutVision";
import ContactLocation from "@/components/public/about/ContactLocation";
import StarMarquee from "@/components/public/home/StarMarquee";       // ← sesuaikan path/nama
import BookingSection from "@/components/public/home/BookingSection";  // ← sesuaikan path/nama

export const metadata: Metadata = {
  title: "About | Bale Hong Stay & Kost Eksklusif",
  description: "Kisah di balik Bale Hong, visi kami, serta kontak dan lokasi.",
};

export default function AboutPage() {
  return (
    <>
      <AboutStory />
      <AboutVision />
      <ContactLocation />
      <StarMarquee />
      <BookingSection />
    </>
  );
} 