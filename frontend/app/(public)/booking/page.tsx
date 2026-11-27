import type { Metadata } from "next";
import BookingForm from "@/components/public/booking/BookingForm";
import { getBookingWhatsapp } from "@/lib/data/profile";
import { getRooms } from "@/lib/data/rooms";

export const metadata: Metadata = {
  title: "Booking & Pertanyaan | Bale Hong Stay & Kost Eksklusif",
};

// Dipakai bila daftar kamar belum bisa dimuat, supaya pengunjung tetap bisa bertanya lewat WhatsApp.
const FALLBACK_ROOM_TYPE = "Tanyakan ketersediaan kamar";

export default async function BookingPage() {
  // Tipe kamar mengikuti data Kelola Rooms.
  const rooms = await getRooms().catch(() => []);
  const names = [...new Set(rooms.map((room) => room.name))];
  const roomTypes = names.length > 0 ? names : [FALLBACK_ROOM_TYPE];

  // Nomor WhatsApp dari admin (Kelola Informasi, Kontak); nomor statis sebagai cadangan.
  const whatsappNumber = await getBookingWhatsapp();

  return (
    <section className="bg-cream px-6 py-16 sm:px-8 lg:py-24">
      <BookingForm roomTypes={roomTypes} whatsappNumber={whatsappNumber} />
    </section>
  );
} 