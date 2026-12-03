// components/public/rooms/RoomGallery.tsx
"use client"; // thumbnail mobile butuh state
import { useState } from "react";
import Image from "next/image";
import Container from "@/components/ui/Container";
import { isLocalImageUrl } from "@/lib/api/assets";

export default function RoomGallery({ images, roomName }: { images: string[]; roomName: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) return null;

  return (
    <Container>
      {/* MOBILE: 1 foto besar + baris thumbnail yang bisa di-scroll */}
      <div className="lg:hidden">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
          <Image src={images[active]} alt={`${roomName} foto ${active + 1}`} fill priority unoptimized={isLocalImageUrl(images[active])} sizes="100vw" className="object-cover" />
        </div>
        {/* p-1 + -mx-1: ring thumbnail aktif (ring-2) keluar 2px dari kotaknya, jadi butuh ruang di semua sisi
            agar tidak terpotong oleh overflow-x-auto. -mx-1 menjaga tepi kiri tetap sejajar dengan foto besar. */}
        <div className="-mx-1 mt-1 flex gap-2 overflow-x-auto p-1">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Tampilkan foto ${i + 1}`}
              className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-lg ${i === active ? "ring-2 ring-brand" : "opacity-80"}`}
            >
              <Image src={src} alt="" fill unoptimized={isLocalImageUrl(src)} sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* DESKTOP: 1 foto besar (2 baris) + 4 foto kecil */}
      <div className="hidden h-[460px] grid-cols-[1.7fr_1fr_1fr] grid-rows-2 gap-3 lg:grid">
        {images.slice(0, 5).map((src, i) => (
          <div key={`${src}-${i}`} className={`relative overflow-hidden rounded-2xl ${i === 0 ? "row-span-2" : ""}`}>
            <Image
              src={src}
              alt={`${roomName} foto ${i + 1}`}
              fill
              unoptimized={isLocalImageUrl(src)}
              priority={i === 0}
              sizes={i === 0 ? "45vw" : "22vw"}
              className="object-cover"
            />
          </div>
        ))}
      </div>
    </Container>
  );
} 