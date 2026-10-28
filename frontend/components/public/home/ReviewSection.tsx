import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import Button from "@/components/ui/Button";
import ReviewCarousel from "@/components/public/home/ReviewCarousel";
import { ROUTES } from "@/lib/constants/navigation";
import type { Review } from "@/lib/data/public";

// Tetap server component; hanya carousel-nya yang client component
export default function ReviewSection({ reviews }: { reviews: Review[] }) {
  return (
    <section className="bg-espresso py-14">
      <Container>
        <SectionHeading label="Review" title="What Our Guest Say" light />
        <ReviewCarousel reviews={reviews} />
        <div className="mt-8 flex md:justify-end">
          <Button href={ROUTES.addReview} variant="gold" className="w-full md:w-auto">Tambah Review</Button>
        </div>
      </Container>
    </section>
  );
} 