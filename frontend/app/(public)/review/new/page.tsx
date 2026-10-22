import type { Metadata } from "next";
import ReviewForm from "@/components/public/review/ReviewForm";

export const metadata: Metadata = { title: "Tambah Review | Bale Hong Stay" };

export default function NewReviewPage() {
  return (
    <section className="bg-cream px-6 py-16 sm:px-8 lg:px-[60px] lg:py-20">
      <ReviewForm />
    </section>
  );
} 