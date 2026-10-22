// components/public/rooms/FacilityGrid.tsx
// Dipakai untuk "Fasilitas Kamar" DAN "Fasilitas Bersama".
// Tidak punya padding vertikal sendiri: jarak antar-section diatur oleh halaman (gap), supaya selalu konsisten.
import Container from "@/components/ui/Container";
import FacilityIcon from "@/components/public/FacilityIcon";

export default function FacilityGrid({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null; // jangan render judul tanpa isi
  return (
    <section>
      <Container>
        <h2 className="font-heading text-3xl italic text-brand lg:text-4xl">{title}</h2>
        {/* Mobile: icon di atas teks. Desktop: icon di kiri teks. Warna icon = warna teks (text-forest) */}
        <ul className="mt-8 grid grid-cols-4 gap-x-3 gap-y-8 text-forest lg:gap-y-10">
          {items.map((name) => (
            <li
              key={name}
              className="flex flex-col items-center gap-2 text-center text-xs sm:text-sm lg:flex-row lg:gap-4 lg:text-left lg:text-base"
            >
              <FacilityIcon name={name} className="h-7 w-7 lg:h-8 lg:w-8" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
} 