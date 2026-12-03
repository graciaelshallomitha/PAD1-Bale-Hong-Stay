"use client";

import Image from "next/image";

import ManagedList from "@/components/admin/informasi/ManagedList";
import { EditLink, FieldLabel, ValueBox } from "@/components/admin/informasi/parts";
import { sections } from "@/lib/admin/informasi";

export default function SectionsTab() {
  return (
    <ManagedList
      load={sections.list}
      loadingText="Memuat section..."
      emptyText="Belum ada section."
      className="max-w-[814px] space-y-5"
      renderItem={(section) => (
        <article className="rounded-[12px] border border-forest bg-cream px-5 pt-4 pb-5 shadow-[0_2px_6px_rgba(0,0,0,0.2)]">
          <FieldLabel>Nama Section</FieldLabel>
          <ValueBox>{section.name}</ValueBox>

          <FieldLabel className="mt-2">Judul</FieldLabel>
          {section.id === "vision" ? (
            // Our Vision hanya punya Judul, jadi tombol edit ada di baris ini.
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-[29px]">
              <ValueBox className="sm:flex-1">{section.title}</ValueBox>
              <div className="flex justify-end">
                <EditLink
                  href={`/admin/informasi/edit/section/${section.id}`}
                  label={`Edit section ${section.name}`}
                />
              </div>
            </div>
          ) : (
            <ValueBox>{section.title}</ValueBox>
          )}

          {section.image && (
            <>
              <FieldLabel className="mt-2">Gambar</FieldLabel>
              <div className="relative aspect-[4/3] w-full max-w-[220px] overflow-hidden rounded-[6px] border border-forest bg-cream">
                <Image
                  src={section.image.url}
                  alt={`Gambar section ${section.name}`}
                  fill
                  unoptimized
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              {!section.image.isCustom && (
                <p className="mt-1 text-[14px] leading-5 font-light text-forest/70">Gambar bawaan Bale Hong.</p>
              )}
            </>
          )}

          {section.id !== "vision" && (
            <>
              <FieldLabel className="mt-2">Deskripsi</FieldLabel>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-[29px]">
                <ValueBox className="sm:flex-1">{section.description}</ValueBox>
                <div className="flex justify-end">
                  <EditLink
                    href={`/admin/informasi/edit/section/${section.id}`}
                    label={`Edit section ${section.name}`}
                  />
                </div>
              </div>
            </>
          )}
        </article>
      )}
    />
  );
}