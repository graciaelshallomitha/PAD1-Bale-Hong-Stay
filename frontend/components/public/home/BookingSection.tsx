import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { ROUTES } from "@/lib/constants/navigation";

export default function BookingSection() {
  return (
    <section className="py-16 text-center">
      <Container>
        <p className="inline-flex items-center gap-3 font-body text-sm text-gold-text">
          <span className="h-px w-8 bg-gold" /> Booking <span className="h-px w-8 bg-gold" />
        </p>
        <p className="mx-auto mt-5 max-w-[460px] font-body text-[15px] leading-relaxed text-black/80">
          Tanyakan ketersediaan kamar dan lanjutkan percakapan langsung dengan owner melalui WhatsApp.
        </p>
        <Button href={ROUTES.booking} className="mt-6 w-full md:w-auto">Booking Sekarang</Button>
      </Container>
    </section>
  );
} 