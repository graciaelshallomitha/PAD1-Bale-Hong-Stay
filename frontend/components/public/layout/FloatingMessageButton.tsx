import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/lib/constants/navigation";

export default function FloatingMessageButton() {
  return (
    <div className="sticky bottom-0 z-30 h-0">
      <Link
        href={ROUTES.booking}
        aria-label="Booking via WhatsApp"
        className="absolute bottom-6 right-6 flex size-14 items-center justify-center rounded-full bg-brand shadow-lg transition-transform hover:scale-105 sm:size-[60px]"
      >
        <Image src="/icons/publicpage/whatsapp.png" alt="" width={30} height={30} />
      </Link>
    </div>
  );
}