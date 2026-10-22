import type { Metadata } from "next";
import BookingForm from "@/components/public/booking/BookingForm";

export const metadata: Metadata = {
  title: "Booking & Pertanyaan | Bale Hong Stay & Kost Eksklusif",
};

// DUMMY: nanti ambil dari Kelola Rooms (nama kamar harus mengikuti data admin,
// bukan nama yang ditulis manual di sini).
const roomTypes = ["Standard Room", "Twin Room", "Single Room"];

export default function BookingPage() {
  return (
    <section className="bg-cream px-6 py-16 sm:px-8 lg:py-24">
      <BookingForm roomTypes={roomTypes} />
    </section>
  );
} 