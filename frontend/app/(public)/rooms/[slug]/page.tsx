// app/(public)/rooms/[slug]/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import BookingSection from "@/components/public/home/BookingSection";
import StarMarquee from "@/components/public/home/StarMarquee";
import RoomGallery from "@/components/public/rooms/RoomGallery";
import RoomBookingCard from "@/components/public/rooms/RoomBookingCard";
import FacilityGrid from "@/components/public/rooms/FacilityGrid";
import RoomRules from "@/components/public/rooms/RoomRules";
import RoomLocation from "@/components/public/rooms/RoomLocation";
import { getRoomBySlug } from "@/lib/data/rooms";
import { getCommonFacilities, getLocation, getRules } from "@/lib/data/info";
import { contact } from "@/lib/data/public";
import { whatsappWithMessage } from "@/lib/data/format";

// Next 15+: params berupa Promise. Next 14: ganti jadi { params: { slug: string } } dan hapus `await`
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const room = await getRoomBySlug((await params).slug);
  return { title: room ? `${room.name} | Bale Hong Stay` : "Kamar tidak ditemukan" };
}

export default async function RoomDetailPage({ params }: Props) {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) notFound(); // → halaman 404 untuk slug yang tidak ada

  // Paralel: ketiganya tidak saling bergantung
  const [commonFacilities, rules, location] = await Promise.all([
    getCommonFacilities(),
    getRules(),
    getLocation(),
  ]);
  const whatsappHref = whatsappWithMessage(
    contact.whatsapp.href,
    `Halo Bale Hong, saya ingin menanyakan ketersediaan ${room.name}.`,
  );

  return (
    <main className="bg-cream [--section-gap:6rem] [--booking-pt:5rem] lg:[--section-gap:10rem]">
      {/* --section-gap = SATU-SATUNYA pengatur jarak antar-section (diukur dari desain: ±17% lebar konten di desktop).
          --booking-pt = padding-atas milik BookingSection (buka BookingSection.tsx, lihat pt-/py-; 5rem = py-20). */}

      {/* Breadcrumb: — Rooms / Twin Room — */}
      <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-4 py-6 text-gold-text">
        <span aria-hidden className="h-px w-10 bg-gold sm:w-16" />
        <p>
          <Link href="/rooms" className="hover:underline">Rooms</Link> / {room.name}
        </p>
        <span aria-hidden className="h-px w-10 bg-gold sm:w-16" />
      </nav>

      <RoomGallery images={room.images} roomName={room.name} />

      {/* ===== 2 KOLOM =====
          Mobile: 1 kolom (kartu dulu, lalu fasilitas & peraturan).
          Desktop: kiri = fasilitas + peraturan, kanan = kartu sticky.
          Kartu sticky hanya bergerak di dalam grid ini, jadi otomatis berhenti di akhir Peraturan (atas Lokasi).
          Syarat: kolom kartu harus lg:self-start, dan tidak ada overflow-hidden di grid maupun leluhurnya
          (pakai overflow-x-clip jika perlu). */}
      <div className="mt-[var(--section-gap)]">
        <Container>
          <div className="grid gap-y-[var(--section-gap)] lg:grid-cols-2 lg:gap-x-12 lg:gap-y-0">
            {/* lg:top-28 = jarak kartu dari atas layar saat menempel (sesuaikan dengan tinggi navbar) */}
            <div className="lg:col-start-2 lg:row-start-1 lg:sticky lg:top-28 lg:self-start">
              <RoomBookingCard room={room} whatsappHref={whatsappHref} />
            </div>

            <div className="flex flex-col gap-[var(--section-gap)] lg:col-start-1 lg:row-start-1">
              <FacilityGrid title="Fasilitas Kamar" items={room.facilities} />
              <FacilityGrid title="Fasilitas Bersama" items={commonFacilities} />
              <RoomRules rules={rules} />
            </div>
          </div>
        </Container>
      </div>

      {/* ===== BAWAH: Lokasi → star running → Booking. Semua jarak = --section-gap ===== */}
      <div className="mt-[var(--section-gap)]">
        <Container>
          <RoomLocation location={location} />
        </Container>
      </div>

      <div className="my-[var(--section-gap)] overflow-hidden">
        <StarMarquee />
      </div>

      {/* -mt mengimbangi padding-atas BookingSection supaya jarak star → Booking = --section-gap */}
      <div className="mt-[calc(var(--booking-pt)*-1)]">
        <BookingSection />
      </div>
    </main>
  );
} 