import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { ROUTES } from "@/lib/constants/navigation";

// fixed = tetap di layar saat scroll, boleh menutupi konten. top-2/3 konsisten dengan tombol "+" admin.
export default function FloatingMessageButton() {
  return (
    <Link
      href={ROUTES.booking}
      aria-label="Hubungi kami untuk booking"
      className="fixed right-4 top-2/3 z-30 flex size-14 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-lg transition-transform hover:scale-105 sm:right-6 sm:size-[60px]"
    >
      <MessageSquare size={26} />
    </Link>
  );
} 