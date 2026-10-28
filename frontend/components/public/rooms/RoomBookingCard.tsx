// components/public/rooms/RoomBookingCard.tsx
// Menggantikan RoomPriceCard.tsx (hapus file lama). Isi kartu: nama kamar, tipe bed, kapasitas,
// harga + tab periode, dan "Booking via" (Traveloka, Agoda, AirBnb, WhatsApp).
// Posisi (kolom kanan + sticky) diatur oleh halaman, bukan oleh komponen ini.
"use client"; // ada state untuk tab Harian/Mingguan/Bulanan
import { useState } from "react";
import Image from "next/image";
import { Bed, User } from "lucide-react";
import type { RoomDetail } from "@/lib/types/room";
import { formatRupiah } from "@/lib/data/format";

const PERIODS = [
  { key: "daily", label: "Harian", unit: "malam" },
  { key: "weekly", label: "Mingguan", unit: "minggu" },
  { key: "monthly", label: "Bulanan", unit: "bulan" },
] as const;

// Class ditulis utuh (bukan disusun dari string) supaya Tailwind bisa mendeteksinya
const PLATFORMS = [
  { key: "traveloka", label: "Traveloka", icon: "traveloka.png", color: "text-[#0194f3]" },
  { key: "agoda", label: "Agoda", icon: "agoda.png", color: "text-[#e5243b]" },
  { key: "airbnb", label: "AirBnb", icon: "airbnb.png", color: "text-[#ff385c]" },
  { key: "whatsapp", label: "WhatsApp", icon: "whatsapp.png", color: "text-brand" },
] as const;

type PlatformKey = (typeof PLATFORMS)[number]["key"];
type Props = { room: RoomDetail; whatsappHref: string };

export default function RoomBookingCard({ room, whatsappHref }: Props) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["key"]>("daily");
  const current = PERIODS.find((p) => p.key === period)!;

  // Partial: tidak semua platform wajib punya link (admin boleh mengosongkan)
  const hrefs: Partial<Record<PlatformKey, string>> = { ...room.bookingLinks, whatsapp: whatsappHref };
  const links = PLATFORMS.flatMap((p) => {
    const href = hrefs[p.key];
    return href ? [{ ...p, href }] : [];
  });

  return (
    // Desktop: kartu putih bergaris tipis + bayangan. Mobile: tanpa kotak (menyatu dengan halaman, sesuai desain mobile).
    <div className="flex flex-col gap-6 lg:rounded-2xl lg:border lg:border-brand/10 lg:bg-white lg:p-10 lg:shadow-[0_4px_24px_rgba(0,0,0,0.08)]">
      {/* 1) Identitas kamar */}
      <div className="flex flex-col gap-4">
        <h1 className="font-heading text-4xl italic text-brand">{room.name}</h1>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-forest">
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

      {/* 2) Harga. Semua jarak di dalam blok ini seragam: gap-3 */}
      <div className="flex flex-col gap-3">
        <p className="text-xs text-gold-text">Harga Mulai Dari</p>
        <p className="flex items-baseline gap-2">
          <span className="font-heading text-4xl italic leading-none text-brand">{formatRupiah(room.prices[period])}</span>
          <span className="text-sm text-brand/70">/ {current.unit}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              aria-pressed={p.key === period}
              onClick={() => setPeriod(p.key)}
              // h-[38px] + pill + hover shadow = panduan tombol proyek
              className={`h-[38px] rounded-full border border-brand px-5 text-sm transition-shadow hover:shadow-md ${
                p.key === period ? "bg-brand text-white" : "text-brand"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3) Booking via. Hanya platform yang punya link yang tampil */}
      <div className="flex flex-col gap-3 lg:border-t lg:border-brand/15 lg:pt-6">
        <p className="text-xs text-gold-text">Booking via</p>
        <div className="grid grid-cols-2 gap-3">
          {links.map((p) => (
            <a
              key={p.key}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-3 rounded-lg bg-white px-3 py-2 text-sm font-medium shadow transition-shadow hover:shadow-md ${p.color}`}
            >
              <Image src={`/icons/publicpage/booking/${p.icon}`} alt="" width={22} height={22} />
              {p.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
} 