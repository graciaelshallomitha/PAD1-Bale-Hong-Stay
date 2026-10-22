// components/public/rooms/RoomRules.tsx
import Image from "next/image";
import Container from "@/components/ui/Container";
import type { Rule } from "@/types/room";

export default function RoomRules({ rules }: { rules: Rule[] }) {
  if (rules.length === 0) return null;
  return (
    <section className="bg-brown py-16 text-cream">
      <Container>
        <h2 className="font-heading text-3xl italic lg:text-4xl">Peraturan</h2>
        <ul className="mt-8 max-w-3xl space-y-8">
          {rules.map((r) => (
            <li key={r.id} className="flex gap-4">
              {/* brightness-0 invert = jadikan putih. Hapus jika rule-bullet.png sudah berwarna terang */}
              <Image
                src="/icons/publicpage/rule-bullet.png"
                alt=""
                width={24}
                height={24}
                className="mt-1 h-6 w-6 shrink-0 brightness-0 invert"
              />
              <div>
                <h3 className="font-heading text-lg lg:text-xl">{r.title}</h3>
                <p className="mt-2 text-sm leading-6 text-cream/80">{r.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
} 