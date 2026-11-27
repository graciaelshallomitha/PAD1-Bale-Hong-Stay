// app/(public)/rooms/page.tsx
import Container from "@/components/ui/Container";
import RoomCard from "@/components/public/rooms/RoomCard";
import BookingSection from "@/components/public/home/BookingSection";
import { getRooms } from "@/lib/data/rooms";

export const metadata = { title: "Rooms | Bale Hong Stay" };

export default async function RoomsPage() {
  const rooms = await getRooms();
  return (
    <main className="bg-cream">
      <section className="pb-24 pt-10">
        <Container>
          <h1 className="text-center font-heading text-4xl italic text-gold-text">Choose Rooms</h1>
          <p className="mt-2 text-center text-forest/80">
            Temukan kamar yang sesuai dengan kebutuhan dan kenyamanan Anda.
          </p>
          {rooms.length === 0 ? (
            <p className="mt-12 text-center text-forest/80">
              Daftar kamar belum tersedia saat ini. Silakan kembali lagi nanti atau hubungi kami melalui WhatsApp.
            </p>
          ) : (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.slug} room={room} />
              ))}
            </div>
          )}
        </Container>
      </section>
      <BookingSection />
    </main>
  );
} 