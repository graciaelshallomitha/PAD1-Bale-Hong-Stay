"use client";

import ManagedList from "@/components/admin/informasi/ManagedList";
import { DeleteButton, EditLink, ValueBox } from "@/components/admin/informasi/parts";
import { facilities } from "@/lib/admin/informasi";

export default function FacilitiesTab() {
  return (
    <ManagedList
      load={facilities.list}
      remove={facilities.remove}
      // Popup wording is a draft (copied from the room-facility popup): not in the design.
      confirm={{
        title: "Hapus Fasilitas?",
        description:
          "Anda yakin ingin menghapus fasilitas ini? Fasilitas yang dihapus tidak dapat ditampilkan kembali.",
      }}
      add={{ href: "/admin/informasi/tambah/fasilitas", label: "Tambah fasilitas" }}
      loadingText="Memuat fasilitas..."
      emptyText="Belum ada fasilitas."
      renderItem={(facility, requestDelete) => (
        <div className="flex items-center gap-[11px]">
          <ValueBox className="flex-1">{facility.name}</ValueBox>
          <EditLink
            href={`/admin/informasi/edit/fasilitas/${facility.id}`}
            label={`Edit fasilitas ${facility.name}`}
          />
          <DeleteButton onClick={requestDelete} label={`Hapus fasilitas ${facility.name}`} />
        </div>
      )}
    />
  );
}