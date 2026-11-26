import type { Metadata } from "next";
import BookingForm from "@/components/public/booking/BookingForm";
import { getBookingWhatsapp } from "@/lib/data/profile";

export const metadata: Metadata = {
  title: "Booking & Pertanyaan | Bale Hong Stay & Kost Eksklusif",
};

// DUMMY: nanti ambil dari Kelola Rooms (nama kamar harus mengikuti data admin,
// bukan nama yang ditulis manual di sini).
const roomTypes = ["Standard Room", "Twin Room", "Single Room"];

export default async function BookingPage() {
  // Nomor WhatsApp dari admin (Kelola Informasi, Kontak); nomor statis sebagai cadangan.
  const whatsappNumber = await getBookingWhatsapp();

  return (
    <section className="bg-cream px-6 py-16 sm:px-8 lg:py-24">
      <BookingForm roomTypes={roomTypes} whatsappNumber={whatsappNumber} />
    </section>
  );
} 