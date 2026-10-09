"use client";

import ManagedList from "@/components/admin/informasi/ManagedList";
import { DeleteButton, EditLink, FieldLabel, ValueBox } from "@/components/admin/informasi/parts";
import { contacts } from "@/lib/admin/informasi";

// NOTE: the design shows NO "+" button on the Kontak tab, so none is added here.
// The add form already exists (/admin/informasi/tambah/kontak). To enable it,
// pass:  add={{ href: "/admin/informasi/tambah/kontak", label: "Tambah kontak" }}
export default function ContactsTab() {
  return (
    <ManagedList
      load={contacts.list}
      remove={contacts.remove}
      // Popup wording is a draft: not in the design.
      confirm={{
        title: "Hapus Kontak?",
        description: "Anda yakin ingin menghapus kontak ini? Kontak yang dihapus tidak dapat ditampilkan kembali.",
      }}
      loadingText="Memuat kontak..."
      emptyText="Belum ada kontak."
      className="max-w-[640px] space-y-2"
      renderItem={(contact, requestDelete) => (
        <div>
          <FieldLabel>{contact.name}</FieldLabel>
          <div className="flex items-start gap-[11px]">
            <ValueBox className="flex-1 break-all">{contact.url}</ValueBox>
            <EditLink
              href={`/admin/informasi/edit/kontak/${contact.id}`}
              label={`Edit kontak ${contact.name}`}
            />
            <DeleteButton onClick={requestDelete} label={`Hapus kontak ${contact.name}`} />
          </div>
        </div>
      )}
    />
  );
}