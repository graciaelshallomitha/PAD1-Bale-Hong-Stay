// components/public/rooms/RoomCard.tsx
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bed, User } from "lucide-react"; // samakan Bed/User dengan icon di card Home
import type { RoomSummary } from "@/lib/types/room";
import { isLocalImageUrl } from "@/lib/api/assets";

export default function RoomCard({ room }: { room: RoomSummary }) {
  return (
    <article className="group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-lg">
      {/* Link overlay: SELURUH card bisa diklik. Panah di bawah hanya penanda visual. */}
      <Link href={`/rooms/${room.slug}`} aria-label={`Lihat detail ${room.name}`} className="absolute inset-0 z-10" />

      <Image
        src={room.image}
        unoptimized={isLocalImageUrl(room.image)}
        alt={`Foto ${room.name}`}
        fill
        sizes="(min-width: 768px) 33vw, 100vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/30 to-transparent" />

      <span className="absolute right-4 top-4 rounded-full border border-forest bg-white px-3 py-1 text-xs text-forest">
        {room.available ? "Kamar Tersedia" : "Kamar Penuh"}
      </span>

      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        <h3 className="font-heading text-3xl italic sm:text-4xl">{room.name}</h3>
        <p className="mt-3 flex items-center gap-3">
          <Bed aria-hidden strokeWidth={1.5} className="size-6" />
          {room.bedType}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <p className="flex items-center gap-3">
            <User aria-hidden strokeWidth={1.5} className="size-6" />
            {room.capacity}
          </p>
          <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-[#cfe8dc] text-forest">
            <ArrowRight className="size-5" />
          </span>
        </div>
      </div>
    </article>
  );
} 