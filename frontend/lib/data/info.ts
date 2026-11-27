// lib/data/info.ts
// Data dari Kelola Informasi untuk halaman publik, terhubung ke Laravel:
//   - fasilitas umum : GET /api/fasilitas (kategori "Umum")
//   - peraturan      : GET /api/peraturan
//   - lokasi         : lihat di bawah
// Kegagalan API: lihat lib/data/safe.ts (produksi melempar error agar cache ISR lama dipakai).
import type { Location, Rule } from "@/lib/types/room";
import { buildMapEmbedUrl } from "@/lib/data/format";
import { apiFetch } from "@/lib/api/client";
import { GENERAL_FACILITY_CATEGORY } from "@/lib/api/dto";
import type { ApiEnvelope, FasilitasDto, PeraturanDto, ProfilBrandDto, TempatTerdekatDto } from "@/lib/api/dto";
import { getProfile } from "@/lib/api/profile";
import { safeHttpUrl } from "@/lib/api/assets";
import { loadOrFallback, shouldFailLoudly } from "@/lib/data/safe";

// Fasilitas Bersama = Fasilitas Umum dari admin
export async function getCommonFacilities(): Promise<string[]> {
  return loadOrFallback(
    "fasilitas",
    async () => {
      const response = await apiFetch<ApiEnvelope<FasilitasDto[]>>("/fasilitas");
      return response.data
        .filter((item) => (item.kategori ?? GENERAL_FACILITY_CATEGORY).trim().toLowerCase() === "umum")
        .map((item) => item.nama_fasilitas);
    },
    [],
  );
}

// Peraturan Umum dari admin
export async function getRules(): Promise<Rule[]> {
  return loadOrFallback(
    "peraturan",
    async () => {
      const response = await apiFetch<ApiEnvelope<PeraturanDto[]>>("/peraturan");
      return response.data.map((item) => ({
        id: item.id,
        title: item.judul ?? "",
        description: item.deskripsi,
      }));
    },
    [],
  );
}

// Lokasi dari admin (Kelola Informasi, Lokasi): terhubung ke Laravel.
//   - tempat terdekat : GET /api/tempat-terdekat
//   - peta            : dicari lewat nama brand + alamat dari GET /api/profil-brand
// Bila API gagal atau alamat belum diisi, peta memakai alamat cadangan di bawah
// dan daftar tempat terdekat kosong; kesalahannya dicatat di log server.
const FALLBACK_MAP_QUERY = "Bale Hong Stay & Kost Eksklusif, Jl. Tegalsari Raya No.86, Sorowajan, Banguntapan, Bantul";

// Peta dicari dari nama brand + alamat di profil brand. Kolom maps_url (link)
// dipakai sebagai tautan "Buka Google Maps", bukan untuk peta yang di-embed.
function mapQueryFrom(profile: ProfilBrandDto | null): string | null {
  if (!profile?.alamat) return null;
  return [profile.nama_brand, profile.alamat].filter(Boolean).join(", ");
}

export async function getLocation(): Promise<Location> {
  const [placesResult, profileResult] = await Promise.allSettled([
    apiFetch<ApiEnvelope<TempatTerdekatDto[]>>("/tempat-terdekat"),
    getProfile(),
  ]);

  // Di produksi, kegagalan salah satunya dilempar agar cache ISR lama tetap dipakai.
  if (shouldFailLoudly()) {
    if (placesResult.status === "rejected") throw placesResult.reason;
    if (profileResult.status === "rejected") throw profileResult.reason;
  }

  if (placesResult.status === "rejected") console.error("[lokasi] gagal mengambil tempat terdekat:", placesResult.reason);
  if (profileResult.status === "rejected") console.error("[lokasi] gagal mengambil profil brand:", profileResult.reason);

  const profile = profileResult.status === "fulfilled" ? profileResult.value : null;
  const query = mapQueryFrom(profile) ?? FALLBACK_MAP_QUERY;

  const nearby =
    placesResult.status === "fulfilled"
      ? placesResult.value.data.map((dto) => ({ id: dto.id, name: dto.nama_tempat, distance: dto.jarak }))
      : [];

  return { mapEmbedUrl: buildMapEmbedUrl(query, 17), nearby };
}

export type MapInfo = {
  embedUrl: string | null; // null = alamat belum diisi / API gagal: pemanggil memakai cadangan
  mapsUrl: string | null; // link "Buka Google Maps" dari admin
};

/** Peta dan link maps untuk halaman About. */
export async function getMapInfo(): Promise<MapInfo> {
  return loadOrFallback<MapInfo>(
    "about",
    async () => {
      const profile = await getProfile();
      const query = mapQueryFrom(profile);
      const mapsUrl = profile?.maps_url ?? "";
      return {
        embedUrl: query ? buildMapEmbedUrl(query, 17) : null,
        // Hanya http/https yang boleh menjadi href (lihat safeHttpUrl).
        mapsUrl: mapsUrl && safeHttpUrl(mapsUrl) ? mapsUrl : null,
      };
    },
    { embedUrl: null, mapsUrl: null },
  );
}