import type { Metadata } from "next";
import ReviewForm from "@/components/public/review/ReviewForm";

export const metadata: Metadata = {
  title: "Tambah Review | Bale Hong Stay",
};

export default function NewReviewPage() {
  return (
    <section className="bg-cream px-6 py-16 sm:px-8 lg:px-[60px] lg:py-24">
      <header className="mx-auto mb-10 max-w-2xl text-center">
        <h1 className="font-heading text-4xl text-brand sm:text-5xl">Tambah Review</h1>
        <p className="mt-4 font-sans text-foreground/70">
          Bagikan pengalamanmu selama menginap di Bale Hong.
        </p>
      </header>
      <ReviewForm />
    </section>
  );
} 