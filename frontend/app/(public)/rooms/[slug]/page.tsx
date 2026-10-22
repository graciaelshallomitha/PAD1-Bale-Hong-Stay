// app/(public)/rooms/[slug]/page.tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bed, User } from "lucide-react";
import Container from "@/components/ui/Container";
import BookingSection from "@/components/public/home/BookingSection";
import StarMarquee from "@/components/public/home/StarMarquee";
import RoomGallery from "@/components/public/rooms/RoomGallery";
import RoomPriceCard from "@/components/public/rooms/RoomPriceCard";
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
    <main className="bg-cream [--section-gap:3rem] [--booking-pt:5rem] lg:[--section-gap:4rem]">
      {/* --section-gap = SATU-SATUNYA pengatur jarak antar-section (gallery, fasilitas, peraturan, lokasi, star, booking).
          --booking-pt = padding-atas milik BookingSection (buka BookingSection.tsx, lihat pt-/py-; 5rem = py-20) agar bisa diimbangi. */}
      {/* Breadcrumb: — Rooms / Twin Room — */}
      <nav aria-label="Breadcrumb" className="flex items-center justify-center gap-4 py-6 text-gold-text">
        <span aria-hidden className="h-px w-10 bg-gold sm:w-16" />
        <p>
          <Link href="/rooms" className="hover:underline">Rooms</Link> / {room.name}
        </p>
        <span aria-hidden className="h-px w-10 bg-gold sm:w-16" />
      </nav>

      <RoomGallery images={room.images} roomName={room.name} />

      {/* ===== WRAPPER: judul → fasilitas → peraturan → ruang kosong =====
          SATU variabel --section-gap mengatur SEMUA jarak: gallery→judul, judul→Fasilitas Kamar,
          Fasilitas Kamar→Fasilitas Bersama, Fasilitas Bersama→Peraturan. Ubah angkanya di sini saja.
          Kartu harga (sticky) hanya bergerak di dalam wrapper ini → jangan beri overflow-hidden
          di wrapper maupun leluhurnya (pakai overflow-x-clip jika perlu). */}
      <div className="relative mt-[var(--section-gap)] flex flex-col gap-[var(--section-gap)]">
        <Container>
          {/* lg:min-h-28 = tinggi minimal blok judul agar kartu tidak menimpa "Fasilitas Kamar" saat di posisi awal */}
          <div className="lg:min-h-28">
            <h1 className="font-heading text-4xl italic text-brand">{room.name}</h1>
            <div className="mt-6 flex flex-wrap gap-x-16 gap-y-3 text-forest">
              <p className="flex items-center gap-4">
                <Bed aria-hidden strokeWidth={1.25} className="size-7" />
                {room.bedType}
              </p>
              <p className="flex items-center gap-4">
                <User aria-hidden strokeWidth={1.25} className="size-7" />
                Maks. {room.capacity} Orang
              </p>
            </div>
          </div>
        </Container>

        {/* Mobile: biasa di alur halaman. Desktop: layer absolute setinggi wrapper = "arena" sticky.
            lg:-top-6 → posisi awal kartu sedikit di atas judul (menimpa judul, sesuai desain).
            JANGAN bungkus kartu dengan Container di sini: sticky kehilangan tinggi arenanya. */}
        <div className="lg:pointer-events-none lg:absolute lg:inset-x-0 lg:-top-6 lg:bottom-0 lg:z-10">
          <RoomPriceCard room={room} whatsappHref={whatsappHref} />
        </div>

        <FacilityGrid title="Fasilitas Kamar" items={room.facilities} />
        <FacilityGrid title="Fasilitas Bersama" items={commonFacilities} />
        <RoomRules rules={rules} />

        {/* Ruang kosong tempat kartu "parkir" sebelum hilang (desktop saja). Sesuaikan tingginya dengan tinggi kartu. */}
        <div aria-hidden className="hidden h-36 lg:block" />
      </div>

      {/* ===== BAWAH: Lokasi → star running → Booking. Semua jarak = --section-gap ===== */}
      <div className="mt-[var(--section-gap)]">
        <RoomLocation location={location} />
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