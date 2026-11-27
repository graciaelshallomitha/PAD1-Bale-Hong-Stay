import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, User } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";
import type { Room } from "@/lib/data/public";
import { isLocalImageUrl } from "@/lib/api/assets";

function RoomCard({ room }: { room: Room }) {
  return (
    <Link href={`/rooms/${room.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-xl shadow-md md:aspect-[3/3.6]">
      <Image src={room.image} alt={room.name} fill unoptimized={isLocalImageUrl(room.image)} sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <span className="absolute right-3 top-3 rounded-full bg-white px-3 py-0.5 font-body text-[11px] text-black">
        {room.available ? "Kamar Tersedia" : "Kamar Penuh"}
      </span>
      <div className="absolute inset-x-5 bottom-5 text-white">
        <h3 className="font-heading text-3xl italic">{room.name}</h3>
        <p className="mt-2 flex items-center gap-2 font-body text-sm"><BedDouble size={18} /> {room.bedType}</p>
        <div className="mt-1 flex items-center justify-between font-body text-sm">
          <span className="flex items-center gap-2"><User size={18} /> {room.capacity}</span>
          <span className="flex size-8 items-center justify-center rounded-full bg-cream text-brand"><ArrowRight size={16} /></span>
        </div>
      </div>
    </Link>
  );
}

export default function RoomsSection({ rooms }: { rooms: Room[] }) {
  return (
    <section className="pb-16">
      <Container>
        <SectionHeading label="Rooms" title="Pilihan Kamar" />
        {/* 1 kolom di mobile (kiri→tengah→kanan jadi atas→bawah), 3 kolom di md+ */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {rooms.map((r) => (<RoomCard key={r.slug} room={r} />))}
        </div>
      </Container>
    </section>
  );
} 