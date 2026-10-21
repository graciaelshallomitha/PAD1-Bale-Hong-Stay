import Image from "next/image";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import { getFacilityIcon } from "@/lib/constants/facility-icons";
import type { Facility } from "@/lib/data/public";

export default function FacilitiesSection({ items }: { items: Facility[] }) {
  return (
    <section className="bg-forest py-14">
      <Container>
        <SectionHeading label="Facility" title="Fasilitas Lengkap" light />
        {/* Grid mengisi kiri→kanan, baris demi baris: 6 kolom desktop, 4 kolom mobile */}
        <ul className="mt-10 grid grid-cols-4 gap-x-2 gap-y-8 lg:grid-cols-6">
          {items.map((f) => (
            <li key={f.name} className="flex flex-col items-center text-center">
              <Image src={getFacilityIcon(f.name)} alt="" width={36} height={36} />
              <span className="mt-3 font-body text-[11px] leading-tight text-gold md:text-sm">{f.name}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
} 