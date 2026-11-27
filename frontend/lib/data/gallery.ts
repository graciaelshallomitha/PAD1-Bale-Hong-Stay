// Galeri untuk halaman publik, dari GET /api/galeri (lewat lib/api/gallery.ts).
// Kegagalan API: lihat lib/data/safe.ts (produksi melempar error agar cache ISR lama dipakai).
import { fetchGallery } from "@/lib/api/gallery";
import type { GalleryKey } from "@/lib/api/gallery";
import { loadOrFallback } from "@/lib/data/safe";

export type GalleryCategory = "rooms" | "facilities" | "views" | "visitors";

export type GalleryImage = {
  id: number;
  src: string | null; // null = kotak abu-abu seperti desain
  alt: string;
  category: GalleryCategory | null; // null = tampil di "See All" saja
  width: number; // dari BE; 0 = tidak diketahui (layout memakai rasio cadangan)
  height: number;
};

const PUBLIC_CATEGORY: Record<GalleryKey, GalleryCategory> = {
  room: "rooms",
  facility: "facilities",
  ambience: "views",
  visitor: "visitors",
};

const ALT_LABEL: Record<GalleryKey, string> = {
  room: "kamar",
  facility: "fasilitas",
  ambience: "suasana",
  visitor: "pengunjung",
};

export async function getGalleryImages(): Promise<GalleryImage[]> {
  return loadOrFallback(
    "galeri",
    async () =>
      (await fetchGallery()).map((item) => ({
        id: item.id,
        src: item.url,
        alt: item.key ? `Foto ${ALT_LABEL[item.key]} Bale Hong` : "Foto galeri Bale Hong",
        category: item.key ? PUBLIC_CATEGORY[item.key] : null,
        width: item.width,
        height: item.height,
      })),
    [],
  );
}

export const galleryFilters: { label: string; value: GalleryCategory | "all" }[] = [
  { label: "See All", value: "all" },
  { label: "Rooms", value: "rooms" },
  { label: "Facilities", value: "facilities" },
  { label: "Views", value: "views" },
  { label: "Visitors", value: "visitors" },
]; 