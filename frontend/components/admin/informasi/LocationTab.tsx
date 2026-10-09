"use client";

import { useEffect, useState } from "react";

import ManagedList from "@/components/admin/informasi/ManagedList";
import { DeleteButton, EditLink, FieldLabel, ValueBox } from "@/components/admin/informasi/parts";
import { locationInfo, nearbyPlaces } from "@/lib/admin/informasi";
import type { LocationInfo } from "@/lib/admin/informasi";

// Column titles of the list (desktop only: on phones each row labels itself).
const listHeader = (
  <div className="mb-1 hidden max-w-[640px] items-end gap-[11px] sm:flex">
    <FieldLabel className="mb-0 flex-1">Fasilitas Setempat</FieldLabel>
    <FieldLabel className="mb-0 w-[140px]">Jarak</FieldLabel>
    <span className="w-[97px] shrink-0" aria-hidden="true" />
  </div>
);

const miniLabel = "mb-0.5 block text-[14px] font-medium text-[#4F7060] sm:sr-only";

export default function LocationTab() {
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    locationInfo
      .get()
      .then((data) => {
        if (!ignore) setLocation(data);
      })
      .catch(() => {
        if (!ignore) setError("Gagal memuat lokasi. Silakan muat ulang halaman.");
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="max-w-[640px] space-y-2.5">
        {error && (
          <p role="alert" className="text-[16px] leading-6 font-light text-red-500">
            * {error}
          </p>
        )}

        <div>
          <FieldLabel>Lokasi</FieldLabel>
          <div className="flex items-start gap-[11px]">
            <ValueBox className="flex-1">{location ? location.address : "Memuat..."}</ValueBox>
            <EditLink href="/admin/informasi/edit/alamat/lokasi" label="Edit lokasi" />
          </div>
        </div>

        <div>
          <FieldLabel>Maps</FieldLabel>
          <div className="flex items-start gap-[11px]">
            <ValueBox className="flex-1 break-all">{location ? location.mapsUrl : "Memuat..."}</ValueBox>
            <EditLink href="/admin/informasi/edit/maps/lokasi" label="Edit link maps" />
          </div>
        </div>
      </div>

      <ManagedList
        load={nearbyPlaces.list}
        remove={nearbyPlaces.remove}
        // Popup wording is a draft: not in the design.
        confirm={{
          title: "Hapus Fasilitas Setempat?",
          description:
            "Anda yakin ingin menghapus data ini? Data yang dihapus tidak dapat ditampilkan kembali.",
        }}
        add={{ href: "/admin/informasi/tambah/setempat", label: "Tambah fasilitas setempat" }}
        header={listHeader}
        loadingText="Memuat fasilitas setempat..."
        emptyText="Belum ada fasilitas setempat."
        renderItem={(place, requestDelete) => (
          <div className="flex flex-wrap items-end gap-x-[11px] gap-y-2 sm:flex-nowrap">
            <div className="basis-full sm:flex-1 sm:basis-0">
              <span className={miniLabel}>Fasilitas Setempat</span>
              <ValueBox>{place.name}</ValueBox>
            </div>

            <div className="w-[120px] sm:w-[140px]">
              <span className={miniLabel}>Jarak</span>
              <ValueBox>{place.distance}</ValueBox>
            </div>

            <EditLink
              href={`/admin/informasi/edit/setempat/${place.id}`}
              label={`Edit ${place.name}`}
            />
            <DeleteButton onClick={requestDelete} label={`Hapus ${place.name}`} />
          </div>
        )}
      />
    </div>
  );
}