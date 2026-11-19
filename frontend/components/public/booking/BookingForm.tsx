"use client";

import { useState } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { BOOKING_WHATSAPP_NUMBER } from "@/lib/data/about";

type Props = {
  /** Nomor WhatsApp tujuan (format 62xxx). Default: nomor statis cadangan. */
  whatsappNumber?: string;
  /** Nama tipe kamar. Nanti ambil dari Kelola Rooms, jangan di-hardcode. */
  roomTypes: string[];
};

type FormState = {
  name: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  note: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

const INITIAL: FormState = { name: "", roomType: "", checkIn: "", checkOut: "", note: "" };

// Satu sumber style untuk semua field: tinggi 43px, radius 6px, border tipis hijau.
const fieldClass =
  "block h-[43px] w-full rounded-[6px] border border-brand bg-white px-4 text-[18px] font-light text-black outline-none transition-shadow placeholder:text-black/50 focus:ring-2 focus:ring-brand/30";

const labelClass = "mb-2 block text-[18px] font-light text-black";

// Menyembunyikan ikon kalender bawaan browser, tapi area kliknya dibuat menutupi
// seluruh field sehingga klik di mana saja membuka date picker.
const dateClass =
  "[&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 " +
  "[&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full " +
  "[&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0";

function todayISO() {
  const d = new Date();
  const off = d.getTimezoneOffset() * 60000; // koreksi zona waktu lokal
  return new Date(d.getTime() - off).toISOString().split("T")[0];
}

function formatDateID(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function validate(v: FormState): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Nama wajib diisi.";
  if (!v.roomType) e.roomType = "Pilih tipe kamar.";
  if (!v.checkIn) e.checkIn = "Pilih tanggal check-in.";
  else if (v.checkIn < todayISO()) e.checkIn = "Tanggal check-in tidak boleh sebelum hari ini.";
  if (!v.checkOut) e.checkOut = "Pilih tanggal check-out.";
  else if (v.checkIn && v.checkOut <= v.checkIn) e.checkOut = "Check-out harus setelah check-in.";
  return e;
}

function buildMessage(v: FormState) {
  const lines = [
    "Halo Bale Hong, saya ingin bertanya/mengajukan reservasi.",
    "",
    `Nama: ${v.name.trim()}`,
    `Tipe Kamar: ${v.roomType}`,
    `Check-in: ${formatDateID(v.checkIn)}`,
    `Check-out: ${formatDateID(v.checkOut)}`,
  ];
  if (v.note.trim()) lines.push(`Pertanyaan: ${v.note.trim()}`);
  return lines.join("\n");
}

export default function BookingForm({ roomTypes, whatsappNumber = BOOKING_WHATSAPP_NUMBER }: Props) {
  const [values, setValues] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Errors>({});

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined })); // hapus error saat user memperbaiki
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildMessage(values))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const errorText = (msg?: string) =>
    msg ? <p className="mt-1 text-[14px] text-red-600">{msg}</p> : null;

  return (
    <div className="mx-auto w-full max-w-[680px] rounded-[32px] bg-white p-6 shadow-lg sm:p-10 lg:p-[58px]">
      {/* H2: Crimson Pro 40px regular */}
      <h1 className="font-heading text-[32px] font-normal text-brand sm:text-[40px]">
        Booking &amp; Pertanyaan
      </h1>
      {/* B5: Jost 18px light italic */}
      <p className="mt-1 text-[18px] font-light italic leading-[30px] text-black"> 
        Lengkapi formulir untuk bertanya atau mengajukan reservasi melalui WhatsApp.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-10 flex flex-col gap-5">
        {/* Nama */}
        <div>
          <label htmlFor="name" className={labelClass}>Nama</label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(e) => update("name", e.target.value)}
            aria-invalid={!!errors.name}
            className={fieldClass}
          />
          {errorText(errors.name)}
        </div>

        {/* Tipe Kamar (dropdown) */}
        <div>
          <label htmlFor="roomType" className={labelClass}>Tipe Kamar</label>
          <div className="relative">
            <select
              id="roomType"
              value={values.roomType}
              onChange={(e) => update("roomType", e.target.value)}
              aria-invalid={!!errors.roomType}
              className={`${fieldClass} cursor-pointer appearance-none pr-12 ${
                values.roomType ? "text-black" : "text-black/50"
              }`}
            >
              <option value="" disabled>Pilih tipe kamar</option>
              {roomTypes.map((room) => (
                <option key={room} value={room} className="text-black"> 
                  {room}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-brand"
            />
          </div>
          {errorText(errors.roomType)}
        </div>

        {/* Tanggal check-in & check-out: 2 kolom di layar sm ke atas */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="checkIn" className={labelClass}>Tanggal check-in</label>
            <div className="relative">
              <input
                id="checkIn"
                type="date"
                min={todayISO()}
                value={values.checkIn}
                onChange={(e) => update("checkIn", e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
                aria-invalid={!!errors.checkIn}
                className={`${fieldClass} ${dateClass} pr-12`}
              />
              <CalendarDays
                aria-hidden
                className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-brand"
                strokeWidth={1.5}
              />
            </div>
            {errorText(errors.checkIn)}
          </div>

          <div>
            <label htmlFor="checkOut" className={labelClass}>Tanggal check-out</label>
            <div className="relative">
              <input
                id="checkOut"
                type="date"
                min={values.checkIn || todayISO()}
                value={values.checkOut}
                onChange={(e) => update("checkOut", e.target.value)}
                onClick={(e) => e.currentTarget.showPicker?.()}
                aria-invalid={!!errors.checkOut}
                className={`${fieldClass} ${dateClass} pr-12`}
              />
              <CalendarDays
                aria-hidden
                className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-brand"
                strokeWidth={1.5}
              />
            </div>
            {errorText(errors.checkOut)}
          </div>
        </div>

        {/* Pertanyaan tambahan (opsional) */}
        <div>
          <label htmlFor="note" className={labelClass}>Pertanyaan tambahan</label>
          <input
            id="note"
            type="text"
            value={values.note}
            onChange={(e) => update("note", e.target.value)}
            className={fieldClass}
          />
        </div>

        <button
          type="submit"
          className="mt-4 h-[44px] w-full rounded-full bg-brand text-[18px] font-medium tracking-[0.03em] text-white transition-shadow hover:shadow-lg"
        >
          Tanya ke WhatsApp
        </button>
      </form>
    </div>
  );
} 