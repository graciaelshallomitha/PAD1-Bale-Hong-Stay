import type { Metadata } from "next";
import GuestExperiences from "@/components/public/review/GuestExperiences";
import ShareYourStory from "@/components/public/review/ShareYourStory";

export const metadata: Metadata = {
  title: "Review | Bale Hong Stay",
  description: "Pengalaman dan kesan para tamu Bale Hong Stay.",
};

export default function ReviewPage() {
  return (
    <>
      <GuestExperiences />
      <ShareYourStory />
    </>
  );
} 