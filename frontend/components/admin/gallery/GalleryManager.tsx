"use client";

import { useEffect, useMemo, useState } from "react";

import AddImageButton from "@/components/admin/gallery/AddImageButton";
import GalleryGrid from "@/components/admin/gallery/GalleryGrid";
import { PageContent, PageHeader } from "@/components/admin/layout/PageHeader";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { Pill, PillRow } from "@/components/admin/ui/Pill";
import { GALLERY_CATEGORIES, deleteGalleryImage, getGalleryImages } from "@/lib/admin/gallery";
import type { GalleryCategory, GalleryImage } from "@/lib/admin/gallery";

type Filter = "all" | GalleryCategory;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Semua Gambar" },
  ...GALLERY_CATEGORIES,
];

export default function GalleryManager() {
  const [images, setImages] = useState<GalleryImage[] | null>(null); // null = loading
  const [filter, setFilter] = useState<Filter>("all");
  const [pending, setPending] = useState<GalleryImage | null>(null); // awaiting delete confirmation
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getGalleryImages()
      .then((data) => {
        if (!ignore) setImages(data);
      })
      .catch(() => {
        if (!ignore) setError("Gagal memuat gambar. Silakan muat ulang halaman.");
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Derived, not stored: always in sync with `images` + `filter`.
  const visibleImages = useMemo(() => {
    if (!images) return [];
    return filter === "all" ? images : images.filter((image) => image.category === filter);
  }, [images, filter]);

  async function handleConfirmDelete() {
    if (!pending) return;

    const target = pending;
    setIsDeleting(true);
    setError("");

    try {
      await deleteGalleryImage(target.id);
      setImages((current) => current?.filter((image) => image.id !== target.id) ?? current);
    } catch {
      setError("Gagal menghapus gambar. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
      setPending(null);
    }
  }

  return (
    <>
      <PageHeader title="Kelola Gallery">
        <PillRow label="Filter gambar">
          {FILTERS.map(({ value, label }) => (
            <Pill key={value} active={filter === value} onClick={() => setFilter(value)}>
              {label}
            </Pill>
          ))}
        </PillRow>
      </PageHeader>

      <PageContent>
        {error && (
          <p role="alert" className="mb-4 text-[16px] leading-6 font-light text-red-500">
            * {error}
          </p>
        )}

        {images === null ? (
          !error && (
            <p role="status" className="text-[16px] font-light text-[#222222]">
              Memuat gambar...
            </p>
          )
        ) : visibleImages.length === 0 ? (
          <p className="text-[16px] font-light text-[#222222]">
            {filter === "all" ? "Belum ada gambar." : "Belum ada gambar pada kategori ini."}
          </p>
        ) : (
          <GalleryGrid images={visibleImages} onDelete={setPending} />
        )}

        {/* Only on "Semua Gambar" (the Tambah page asks for the category itself).
            Below lg: normal flow, below the gallery, aligned right.
            lg and up: floats at the right edge, vertically in the middle of the
            screen (as in the design), whatever the length of the gallery. */}
        {images !== null && filter === "all" && (
            <div className="fixed top-1/2 right-3 z-20 -translate-y-1/2 sm:right-4 xl:right-6">
                <AddImageButton />
            </div>
        )}
      </PageContent>

      <ConfirmDialog
        open={pending !== null}
        title="Hapus Gambar?"
        description="Anda yakin ingin menghapus gambar ini? Gambar yang dihapus tidak dapat ditampilkan kembali."
        confirmLabel="Hapus"
        isLoading={isDeleting}
        onClose={() => setPending(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}