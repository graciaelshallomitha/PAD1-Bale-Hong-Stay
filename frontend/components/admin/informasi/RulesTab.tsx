"use client";

import ManagedList from "@/components/admin/informasi/ManagedList";
import { DeleteButton, EditLink, FieldLabel, ValueBox } from "@/components/admin/informasi/parts";
import { rules } from "@/lib/admin/informasi";

// Same pattern as Kelola FAQ: a card per item, edit = another page,
// delete = popup, round "+" button = add page.
export default function RulesTab() {
  return (
    <ManagedList
      load={rules.list}
      remove={rules.remove}
      // Popup wording is a draft: not in the design.
      confirm={{
        title: "Hapus Peraturan?",
        description: "Peraturan yang dihapus tidak dapat ditampilkan kembali.",
      }}
      add={{ href: "/admin/informasi/tambah/peraturan", label: "Tambah peraturan" }}
      loadingText="Memuat peraturan..."
      emptyText="Belum ada peraturan."
      className="max-w-[814px] space-y-5"
      renderItem={(rule, requestDelete) => (
        <article className="rounded-[16px] border border-forest bg-cream px-5 pt-4 pb-7 shadow-[0_2px_6px_rgba(0,0,0,0.2)]">
          <FieldLabel>Peraturan</FieldLabel>
          <ValueBox>{rule.title}</ValueBox>

          <FieldLabel className="mt-2">Deskripsi</FieldLabel>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-[18px]">
            <ValueBox className="sm:flex-1">{rule.description}</ValueBox>

            <div className="flex shrink-0 justify-end gap-[11px]">
              <EditLink
                href={`/admin/informasi/edit/peraturan/${rule.id}`}
                label={`Edit peraturan ${rule.title}`}
              />
              <DeleteButton onClick={requestDelete} label={`Hapus peraturan ${rule.title}`} />
            </div>
          </div>
        </article>
      )}
    />
  );
}