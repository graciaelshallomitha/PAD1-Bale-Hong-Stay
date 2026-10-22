// components/public/rooms/RoomPriceCard.tsx
"use client"; // ada state untuk tab Harian/Mingguan/Bulanan
import { useState } from "react";
import Image from "next/image";
import type { RoomDetail } from "@/types/room";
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

export default function RoomPriceCard({ room, whatsappHref }: Props) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["key"]>("daily");
  const current = PERIODS.find((p) => p.key === period)!;

  // Partial: tidak semua platform wajib punya link (admin boleh mengosongkan)
  const hrefs: Partial<Record<PlatformKey, string>> = {
    ...room.bookingLinks,
    whatsapp: whatsappHref,
  };
  const links = PLATFORMS.flatMap((p) => {
    const href = hrefs[p.key];
    return href ? [{ ...p, href }] : [];
  });

  return (
    // JARAK VERTIKAL SERAGAM: semua jarak antar-elemen di dalam kartu memakai gap-3 (label→harga, harga→tab,
    // tab→"Booking via", "Booking via"→tombol). Ubah gap-3 di tiga tempat jika ingin lebih renggang/rapat.
    // Desktop: sticky + terpusat, menempel di lg:top-[50vh] (50% tinggi layar; naikkan angka = makin turun).
    // Mobile: kartu biasa. mx-6 / sm:mx-8 → samakan dengan padding horizontal Container-mu.
    <div className="mx-6 flex flex-col gap-3 rounded-2xl bg-cream py-4 sm:mx-8 lg:pointer-events-auto lg:sticky lg:top-[50vh] lg:mx-auto lg:grid lg:max-w-[900px] lg:grid-cols-[1fr_auto_1fr] lg:gap-8 lg:p-6 lg:shadow-[0_4px_24px_rgba(0,0,0,0.12)]">
      <div className="flex flex-col gap-3">
        <p className="text-xs text-gold-text">Harga Mulai Dari</p>
        <p className="flex items-baseline gap-2">
          {/* leading-none: tinggi baris = tinggi huruf, supaya jarak label→harga terukur sama dengan jarak lainnya */}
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
              className={`rounded-full border border-brand px-4 py-1.5 text-sm transition-colors ${
                p.key === period ? "bg-brand text-white" : "text-brand hover:bg-brand/10"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div aria-hidden className="hidden w-px bg-brand/30 lg:block" />

      <div className="flex flex-col gap-3">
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