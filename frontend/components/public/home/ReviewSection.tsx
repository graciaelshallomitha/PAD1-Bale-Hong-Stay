import { Star } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/lib/constants/navigation";
import type { Review } from "@/lib/data/public";

export default function ReviewSection({ reviews }: { reviews: Review[] }) {
  return (
    <section className="bg-espresso py-14">
      <Container>
        <SectionHeading label="Review" title="What Our Guest Say" light />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <article key={r.id} className="flex flex-col items-center rounded-xl bg-white p-6 text-center shadow-md">
              <div className="flex gap-1 text-gold" aria-label={`${r.rating} dari 5 bintang`}>
                {Array.from({ length: r.rating }).map((_, i) => (<Star key={i} size={16} fill="currentColor" />))}
              </div>
              <p className="mt-4 line-clamp-4 font-heading text-[17px] leading-snug text-black/80">{r.text}</p>
              <p className="mt-4 font-body text-sm text-gold-text">· by {r.name} ·</p>
            </article>
          ))}
        </div>
        <div className="mt-8 flex md:justify-end">
          <Button href={ROUTES.addReview} variant="gold" className="w-full md:w-auto">Tambah Review</Button>
        </div>
      </Container>
    </section>
  );
} 