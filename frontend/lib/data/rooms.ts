// lib/data/rooms.ts
// Data kamar untuk halaman publik, dari Laravel:
//   GET /api/kamar              -> daftar (Home dan /rooms)
//   GET /api/kamar/slug/{slug}  -> detail (/rooms/[slug])
// PENTING: file ini TIDAK boleh meng-import "@/lib/data/public" (hindari circular import).
import { apiFetch } from "@/lib/api/client";
import { resolveAssetUrl, safeHttpUrl } from "@/lib/api/assets";
import { isApiError } from "@/lib/api/errors";
import { loadOrFallback } from "@/lib/data/safe";
import { DEFAULT_BOOKING_LINKS } from "@/lib/constants/booking-platforms";
import type { ApiEnvelope, KamarDto } from "@/lib/api/dto";
import type { RoomDetail, RoomSummary } from "@/lib/types/room";

// Dipakai bila kamar belum punya gambar sama sekali, supaya kartu tidak rusak.
const FALLBACK_IMAGE = "/images/room-1.jpg";

const GENERAL_ROOM_CATEGORY = "kamar"; // kategori fasilitas per kamar di BE

/**
 * Bentuk BE -> bentuk yang dipakai komponen. Fungsi murni (mudah diuji).
 * Mengembalikan null bila kamar tidak punya slug (tidak bisa dibuka lewat /rooms/[slug]).
 */
export function toRoomDetail(dto: KamarDto): RoomDetail | null {
  if (!dto.slug) return null;

  // Gambar sampul harus yang pertama di galeri; sisanya mengikuti urutan unggah.
  const gallery = [...(dto.gambar_kamar ?? [])].sort(
    (a, b) => Number(b.is_cover) - Number(a.is_cover) || a.urutan - b.urutan,
  );
  const images = gallery.map((g) => resolveAssetUrl(g.url)).filter((url): url is string => url !== null);
  const cover = resolveAssetUrl(dto.gambar_url);
  // Daftar gambar kosong tetapi ada sampul lama (kolom kamar.gambar): pakai sampul itu.
  if (images.length === 0 && cover) images.push(cover);

  return {
    slug: dto.slug,
    name: dto.nama_kamar,
    bedType: dto.jenis_kasur ?? "",
    capacity: Number(dto.kapasitas),
    available: dto.status === "available",
    image: images[0] ?? FALLBACK_IMAGE,
    images,
    prices: {
      daily: Number(dto.harga_harian),
      weekly: Number(dto.harga_mingguan),
      monthly: Number(dto.harga_bulanan),
    },
    // /kamar mengembalikan fasilitas yang ditautkan ke kamar ini; yang dari kategori lain
    // (mis. "Umum") tidak ikut, karena sudah tampil sebagai "Fasilitas Bersama".
    facilities: (dto.fasilitas ?? [])
      .filter((f) => (f.kategori ?? GENERAL_ROOM_CATEGORY).trim().toLowerCase() === GENERAL_ROOM_CATEGORY)
      .map((f) => f.nama_fasilitas),
    bookingLinks: {
      traveloka: safeHttpUrl(dto.link_traveloka) ?? DEFAULT_BOOKING_LINKS.traveloka,
      agoda: safeHttpUrl(dto.link_agoda) ?? DEFAULT_BOOKING_LINKS.agoda,
      tiketcom: safeHttpUrl(dto.link_tiketcom) ?? DEFAULT_BOOKING_LINKS.tiketcom,
      booking: DEFAULT_BOOKING_LINKS.booking,
    },
  };
}

export const toSummary = ({ slug, name, bedType, capacity, available, image }: RoomDetail): RoomSummary => ({
  slug, name, bedType, capacity, available, image,
});

// Kegagalan API: lihat lib/data/safe.ts (produksi melempar error agar cache ISR lama dipakai).
export async function getRooms(): Promise<RoomSummary[]> {
  return loadOrFallback(
    "kamar",
    async () => {
      const response = await apiFetch<ApiEnvelope<KamarDto[]>>("/kamar");
      return response.data.flatMap((dto) => {
        const room = toRoomDetail(dto);
        if (!room) console.warn(`[kamar] kamar #${dto.id} tidak punya slug, dilewati.`);
        return room ? [toSummary(room)] : [];
      });
    },
    [],
  );
}

// 404 = slug memang tidak ada -> null (halaman menampilkan notFound()).
// Kegagalan lain (server mati, 500) sengaja DILEMPAR: lebih jujur menampilkan halaman
// error daripada "kamar tidak ditemukan" yang salah.
export async function getRoomBySlug(slug: string): Promise<RoomDetail | null> {
  try {
    const response = await apiFetch<ApiEnvelope<KamarDto>>(`/kamar/slug/${encodeURIComponent(slug)}`);
    return toRoomDetail(response.data);
  } catch (error) {
    if (isApiError(error) && error.status === 404) return null;
    throw error;
  }
}