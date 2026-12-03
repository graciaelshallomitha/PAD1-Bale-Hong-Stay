// components/public/rooms/RoomBookingCard.tsx
// Isi kartu: nama kamar, tipe bed, kapasitas, harga + tab periode, dan "Cek Harga & Ketersediaan"
// (daftar link vertikal: Traveloka, Agoda, Tiket.com, Trip.com, Booking.com).
// Posisi (kolom kanan + sticky) diatur oleh halaman, bukan oleh komponen ini.
"use client"; // ada state untuk tab Harian/Mingguan/Bulanan
import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Bed, Globe, User } from "lucide-react";
import type { RoomDetail } from "@/lib/types/room";
import { formatRupiah } from "@/lib/data/format";

const PERIODS = [
  { key: "daily", label: "Harian", unit: "malam" },
  { key: "weekly", label: "Mingguan", unit: "minggu" },
  { key: "monthly", label: "Bulanan", unit: "bulan" },
] as const;

// Selalu ditampilkan semua (walau link belum ada), supaya tiap kamar punya set yang sama.
// Logo: public/icons/publicpage/booking/<logo>. Tanpa `logo` (mis. Trip.com) dipakai ikon umum;
// untuk memasang logo, taruh berkasnya di folder itu lalu isi `logo` (mis. logo: "tripcom.png").
type Platform = { key: keyof RoomDetail["bookingLinks"]; label: string; logo?: string };

const PLATFORMS: readonly Platform[] = [
  { key: "traveloka", label: "Traveloka", logo: "traveloka.png" },
  { key: "agoda", label: "Agoda", logo: "agoda.png" }, 
  { key: "tiketcom", label: "Tiket.com", logo: "tiketcom.webp" },
  { key: "tripcom", label: "Trip.com", logo: "trip-com.png" }, 
  { key: "booking", label: "Booking.com", logo: "booking.png" },
];

const ROW = "flex items-center gap-4 rounded-lg border border-brand/15 bg-white px-4 py-3";

type Props = { room: RoomDetail };

export default function RoomBookingCard({ room }: Props) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["key"]>("daily");
  const current = PERIODS.find((p) => p.key === period)!;

  return (
    // Desktop: kartu putih bergaris tipis + bayangan. Mobile: tanpa kotak (menyatu dengan halaman).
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
        <p className="text-sm text-gold-text">Harga Mulai Dari</p>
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

      {/* 3) Cek Harga & Ketersediaan: daftar link vertikal */}
      <div className="flex flex-col gap-3">
        <p className="text-sm text-gold-text">Cek Harga &amp; Ketersediaan</p>
        <ul className="flex flex-col gap-3">
          {PLATFORMS.map((p) => {
            const href = room.bookingLinks[p.key];
            const content = (
              <>
                {p.logo ? (
                  <Image
                    src={`/icons/publicpage/booking/${p.logo}`}
                    alt=""
                    width={40}
                    height={32}
                    className="h-8 w-10 shrink-0 object-contain"
                  />
                ) : (
                  <span aria-hidden className="flex h-8 w-10 shrink-0 items-center justify-center text-brand">
                    <Globe strokeWidth={1.5} className="size-6" />
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-base text-forest">{p.label}</span>
                  <span className="block text-sm text-forest/60">Lihat harga di {p.label}</span>
                </span>
                <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-5 shrink-0 text-forest/70" />
              </>
            );
            return (
              <li key={p.key}>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${ROW} transition-shadow hover:shadow-md`}
                  >
                    {content}
                    <span className="sr-only">(dibuka di tab baru)</span>
                  </a>
                ) : (
                  // Link belum ada: baris tetap tampil (sesuai desain) tetapi tidak bisa diklik
                  <div aria-disabled="true" title="Link belum tersedia" className={`${ROW} cursor-default`}>
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}