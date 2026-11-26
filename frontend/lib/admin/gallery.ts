// ============================================================================
// Kelola Gallery, terhubung ke Laravel:
//   GET    /api/galeri               -> daftar (publik)
//   GET    /api/admin/galeri/{id}    -> satu foto
//   POST   /api/admin/galeri         -> unggah (multipart: foto, kategori)
//   PUT    /api/admin/galeri/{id}    -> ubah kategori dan/atau ganti file
//   DELETE /api/admin/galeri/{id}    -> hapus
// width dan height dihitung BE dari file yang diunggah; FE hanya membacanya untuk
// menghitung rasio layout sebelum gambar selesai dimuat.
// ============================================================================
import { apiFetch } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import { GALLERY_API_VALUE, fetchGallery, toGalleryItem } from "@/lib/api/gallery";
import type { GalleryItem } from "@/lib/api/gallery";
import type { ApiEnvelope, GaleriDto } from "@/lib/api/dto"; 

export type GalleryCategory = "room" | "facility" | "ambience" | "visitor";

export const GALLERY_CATEGORIES: { value: GalleryCategory; label: string }[] = [
  { value: "room", label: "Gambar Kamar" },
  { value: "facility", label: "Gambar Fasilitas" },
  { value: "ambience", label: "Gambar Suasana" },
  { value: "visitor", label: "Gambar Pengunjung" },
];

export type GalleryImage = {
  id: string;
  url: string | null; // null = kotak abu-abu (file tidak tersedia)
  width: number; // piksel; 0 = belum diketahui
  height: number;
  category: GalleryCategory | null; // null = kategori di BE tidak dikenal
};

const toImage = (item: GalleryItem): GalleryImage => ({
  id: String(item.id),
  url: item.url,
  width: item.width,
  height: item.height,
  category: item.key,
});

const imagePath = (id: string) => `/admin/galeri/${encodeURIComponent(id)}`;

export async function getGalleryImages(): Promise<GalleryImage[]> {
  return (await fetchGallery()).map(toImage);
}

export async function getGalleryImage(id: string): Promise<GalleryImage | null> {
  try {
    const response = await apiFetch<ApiEnvelope<GaleriDto>>(imagePath(id), { auth: true });
    return toImage(toGalleryItem(response.data));
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}

// width/height dari form diabaikan: BE menghitung sendiri dari file (jangan percaya klien).
type NewImageInput = { file: File; category: GalleryCategory; width?: number; height?: number };

export async function addGalleryImage(input: NewImageInput): Promise<GalleryImage> {
  const body = new FormData();
  body.append("foto", input.file);
  body.append("kategori", GALLERY_API_VALUE[input.category]);

  const response = await apiFetch<ApiEnvelope<GaleriDto>>("/admin/galeri", {
    method: "POST",
    auth: true,
    body,
  });
  return toImage(toGalleryItem(response.data));
}

type UpdateImageInput = {
  category: GalleryCategory;
  file?: File; // hanya bila admin memilih gambar pengganti
  width?: number;
  height?: number;
};

export async function updateGalleryImage(id: string, input: UpdateImageInput): Promise<GalleryImage> {
  // Pakai multipart + method spoofing (apiFetch mengubah PUT menjadi POST + _method=PUT),
  // karena file hanya terbaca BE lewat multipart.
  const body = new FormData();
  body.append("kategori", GALLERY_API_VALUE[input.category]);
  if (input.file) body.append("foto", input.file);

  const response = await apiFetch<ApiEnvelope<GaleriDto>>(imagePath(id), {
    method: "PUT",
    auth: true,
    body,
  });
  return toImage(toGalleryItem(response.data));
}

export async function deleteGalleryImage(id: string): Promise<void> {
  await apiFetch<unknown>(imagePath(id), { method: "DELETE", auth: true });
}