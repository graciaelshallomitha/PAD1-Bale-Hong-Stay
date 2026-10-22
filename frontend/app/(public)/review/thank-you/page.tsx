import type { Metadata } from "next";
import ThankYouContent from "@/components/public/review/ThankYouContent";

export const metadata: Metadata = {
  title: "Thank You | Bale Hong Stay",
  robots: { index: false }, // halaman ini tidak perlu muncul di Google
};

export default function ThankYouPage() {
  return <ThankYouContent />;
} 