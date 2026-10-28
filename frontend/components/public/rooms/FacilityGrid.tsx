// components/public/rooms/FacilityGrid.tsx
// Dipakai untuk "Fasilitas Kamar" DAN "Fasilitas Bersama".
// Tidak punya Container maupun padding vertikal: lebar & jarak diatur oleh halaman.
// Mobile: 4 kolom (icon di atas teks). Desktop: 2 kolom (icon di kiri teks), karena berada di kolom kiri.
import FacilityIcon from "@/components/public/FacilityIcon";

export default function FacilityGrid({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null; // jangan render judul tanpa isi
  return (
    <section>
      <h2 className="font-heading text-3xl italic text-brand lg:text-4xl">{title}</h2>
      <ul className="mt-10 grid grid-cols-4 gap-x-3 gap-y-8 text-forest lg:mt-12 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-12">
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
    </section>
  );
} 