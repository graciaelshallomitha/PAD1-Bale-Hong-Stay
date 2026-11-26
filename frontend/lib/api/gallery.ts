// Pintu tunggal data galeri dari Laravel, dipakai admin (lib/admin/gallery.ts) DAN
// halaman publik (lib/data/gallery.ts). Dua sisi itu punya nama kategori sendiri,
// jadi pemetaan kategori BE <-> FE diletakkan di sini, satu kali.
import { apiFetch } from "@/lib/api/client";
import { resolveAssetUrl } from "@/lib/api/assets";
import type { ApiEnvelope, GaleriDto } from "@/lib/api/dto";

// Kunci internal FE (sama dengan GalleryCategory di lib/admin/gallery.ts).
export type GalleryKey = "room" | "facility" | "ambience" | "visitor";

// Nilai yang DISIMPAN ke kolom galeri.kategori. Semuanya ada di daftar sinonim filter
// GET /api/galeri?category=... milik BE, jadi filter di sisi BE tetap berfungsi.
export const GALLERY_API_VALUE: Record<GalleryKey, string> = {
  room: "Kamar",
  facility: "Fasilitas",
  ambience: "Suasana",
  visitor: "Pengunjung",
};

// Kolom kategori BE berupa teks bebas, jadi saat membaca semua sinonim diterima.
const SYNONYMS: Record<string, GalleryKey> = {
  rooms: "room", room: "room", kamar: "room", "gambar kamar": "room",
  facilities: "facility", facility: "facility", fasilitas: "facility", "gambar fasilitas": "facility",
  views: "ambience", view: "ambience", ambience: "ambience", suasana: "ambience", "gambar suasana": "ambience",
  visitors: "visitor", visitor: "visitor", pengunjung: "visitor", "gambar pengunjung": "visitor",
};

/** null = kategori tidak dikenal (foto tetap tampil di "semua", tidak di tab kategori). */
export function parseGalleryKey(raw: string | null | undefined): GalleryKey | null {
  return SYNONYMS[(raw ?? "").trim().toLowerCase()] ?? null;
}

export type GalleryItem = {
  id: number;
  url: string | null; // null = BE tidak punya file / URL tidak valid
  width: number; // 0 = belum diketahui (tampilan memakai rasio cadangan)
  height: number;
  key: GalleryKey | null;
};

export function toGalleryItem(dto: GaleriDto): GalleryItem {
  return {
    id: dto.id,
    url: resolveAssetUrl(dto.foto_url),
    width: Number(dto.width) > 0 ? Number(dto.width) : 0,
    height: Number(dto.height) > 0 ? Number(dto.height) : 0,
    key: parseGalleryKey(dto.kategori),
  };
}

/** GET /api/galeri: semua foto, terbaru dulu. Filter kategori dilakukan di FE (data kecil). */
export async function fetchGallery(): Promise<GalleryItem[]> {
  const response = await apiFetch<ApiEnvelope<GaleriDto[]>>("/galeri");
  return response.data.map(toGalleryItem);
}