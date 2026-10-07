"use client";

import { useState } from "react";

import type { Facility } from "@/lib/admin/rooms";

const MAX_LENGTH = 30; // our assumption, not in the design

type FacilitiesFieldProps = {
  facilities: Facility[];
  onAdd: (label: string) => void;
  onRemove: (facility: Facility) => void; // parent shows the confirm popup
};

export default function FacilitiesField({
  facilities,
  onAdd,
  onRemove,
}: FacilitiesFieldProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function reset() {
    setValue("");
    setError("");
    setIsAdding(false);
  }

  function submit() {
    const label = value.trim();

    if (!label) {
      setError("Nama fasilitas wajib diisi.");
      return;
    }

    if (facilities.some((f) => f.label.toLowerCase() === label.toLowerCase())) {
      setError("Fasilitas sudah ada.");
      return;
    }

    onAdd(label);
    reset();
  }

  const pillBase =
    "h-9 shrink-0 rounded-full px-4 text-[18px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2";

  return (
    <div>
      <p id="facilities-label" className="mb-0.5 text-[18px] leading-6 text-forest">
        Fasilitas Kamar
      </p>

      <div
        role="group"
        aria-labelledby="facilities-label"
        className="flex max-w-[520px] flex-wrap items-center gap-x-3 gap-y-2.5 rounded-[6px] border border-forest px-[14px] py-[10px]"
      >
        {facilities.map((facility) => (
          <button
            key={facility.id}
            type="button"
            onClick={() => onRemove(facility)}
            title="Klik untuk menghapus"
            aria-haspopup="dialog"
            className={`${pillBase} bg-[#4F7060] text-white hover:bg-[#405C4E]`}
          >
            {facility.label}
          </button>
        ))}

        {isAdding ? (
          <div className="flex flex-wrap items-center gap-2">
            <input
              autoFocus
              type="text"
              value={value}
              maxLength={MAX_LENGTH}
              aria-label="Nama fasilitas baru"
              aria-invalid={Boolean(error)}
              onChange={(event) => {
                setValue(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  submit();
                }
                if (event.key === "Escape") reset();
              }}
              className="h-9 w-[180px] rounded-full border border-[#4F7060] bg-white px-4 text-[16px] font-light text-[#222222] outline-none focus:ring-2 focus:ring-[#4F7060]/20"
            />
            <button type="button" onClick={submit} className={`${pillBase} bg-[#4F7060] text-white hover:bg-[#405C4E]`}>
              Tambah
            </button>
            <button type="button" onClick={reset} className={`${pillBase} border border-[#4F7060] text-[#4F7060] hover:bg-[#4F7060]/10`}>
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className={`${pillBase} border border-[#4F7060] text-[#4F7060] hover:bg-[#4F7060]/10`}
          >
            + Tambah Fasilitas
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
          * {error}
        </p>
      )}
    </div>
  );
}