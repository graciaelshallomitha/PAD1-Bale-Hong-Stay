"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import Icon from "@/components/admin/ui/Icon";
import type { RoomImage } from "@/lib/admin/rooms";

const MAX_FILE_SIZE_MB = 10; // our assumption, not in the design
// SVG is excluded on purpose: it can contain scripts.
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type ImagesFieldProps = {
  images: RoomImage[];
  error?: string; // dari validasi form (mis. belum ada gambar)
  onAdd: (files: File[]) => void;
  onRemove: (image: RoomImage) => void; // parent shows the confirm popup
};

export default function ImagesField({ images, error: formError, onAdd, onRemove }: ImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileError, setFileError] = useState("");
  const error = fileError || formError || "";

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ""; // lets the user pick the same file again

    const valid: File[] = [];
    const problems: string[] = [];

    // UX check only: Laravel must validate type and size again.
    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        problems.push(`${file.name}: format harus JPG, PNG, atau WebP.`);
      } else if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        problems.push(`${file.name}: ukuran maksimal ${MAX_FILE_SIZE_MB} MB.`);
      } else {
        valid.push(file);
      }
    }

    setFileError(problems.join(" "));
    if (valid.length > 0) onAdd(valid);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
        <p className="text-[18px] leading-6 text-forest">Gambar Kamar</p>

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-describedby="images-hint"
          className="h-9 rounded-full border border-[#4F7060] px-4 text-[18px] font-medium text-[#4F7060] transition hover:bg-[#4F7060]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2"
        >
          + Tambah Gambar
        </button>

        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          multiple
          onChange={handleFiles}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      <p id="images-hint" className="mt-2 text-[14px] leading-5 font-light text-forest/70">
        Format JPG, PNG, atau WebP. Maksimal {MAX_FILE_SIZE_MB} MB per gambar.
      </p>

      {error && (
        <p role="alert" className="mt-2 text-[16px] leading-6 font-light text-red-500">
          * {error}
        </p>
      )}

      {images.length === 0 ? (
        <p className="mt-4 text-[16px] font-light text-[#222222]">Belum ada gambar.</p>
      ) : (
        <ul className="mt-4 grid max-w-[1057px] grid-cols-1 gap-[17px] sm:grid-cols-2 xl:grid-cols-3">
          {images.map((image, index) => (
            <li
              key={image.id}
              className="relative aspect-[341/207] overflow-hidden rounded-[18px] bg-[#DADADA] shadow-[0_2px_6px_rgba(0,0,0,0.25)]"
            >
              {image.url && (
                <Image
                  src={image.url}
                  alt={`Gambar kamar ${index + 1}`}
                  fill
                  unoptimized
                  sizes="(min-width: 1280px) 341px, 50vw"
                  className="object-cover"
                />
              )}

              <button
                type="button"
                onClick={() => onRemove(image)}
                aria-label={`Hapus gambar kamar ${index + 1}`}
                aria-haspopup="dialog"
                className="absolute right-4 bottom-4 flex size-10.75 items-center justify-center rounded-[6px] border border-forest bg-cream/90 text-forest transition hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
              >
                <Icon name="trash" className="size-7" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}