// components/public/rooms/RoomRules.tsx
// Latar krem (sama dengan fasilitas), bukan coklat lagi. Tanpa Container: lebar diatur oleh halaman.
import MaskIcon from "@/components/ui/MaskIcon";
import type { Rule } from "@/lib/types/room";

export default function RoomRules({ rules }: { rules: Rule[] }) {
  if (rules.length === 0) return null;
  return (
    <section>
      <h2 className="font-heading text-3xl italic text-brand lg:text-4xl">Peraturan</h2>
      <ul className="mt-10 space-y-10 text-forest lg:mt-12">
        {rules.map((r) => (
          <li key={r.id} className="flex gap-4">
            {/* MaskIcon: warna bullet mengikuti text-forest, apa pun warna asli PNG-nya */}
            <MaskIcon src="/icons/publicpage/rule-bullet.png" className="mt-1 h-6 w-6" />
            <div>
              <h3 className="font-heading text-lg lg:text-xl">{r.title}</h3>
              <p className="mt-2 text-sm leading-6 text-forest/70">{r.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
} 