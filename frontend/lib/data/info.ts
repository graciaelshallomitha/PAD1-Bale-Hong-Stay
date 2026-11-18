// lib/data/info.ts
// ⚠️ DUMMY DATA dari Kelola Informasi (Fasilitas Umum, Peraturan Umum, Lokasi).
import type { Location, Rule } from "@/lib/types/room";
import { COMMON_FACILITIES } from "@/lib/data/facilities";
import { buildMapEmbedUrl } from "@/lib/data/format";
import { apiFetch } from "@/lib/api/client";
import type { ApiEnvelope, ProfilBrandDto, TempatTerdekatDto } from "@/lib/api/dto";
import { getProfile } from "@/lib/api/profile";

// Fasilitas Bersama = Fasilitas Umum dari admin
export async function getCommonFacilities(): Promise<string[]> {
  return COMMON_FACILITIES;
}

// Peraturan Umum dari admin (6 peraturan di prototipe)
export async function getRules(): Promise<Rule[]> {
  return [
    {
      id: 1,
      title: "Jam Check-In dan Check-Out Tamu Harian",
      description:
        "Check-in mulai pukul 13.00 WIB dan check-out paling lambat pukul 12.00 WIB. Mohon menyesuaikan jadwal kedatangan dan kepulangan agar kamar siap untuk tamu berikutnya.",
    },
    {
      id: 2,
      title: "Kebersihan Kamar Penghuni Bulanan",
      description:
        "Bagi penghuni bulanan, kamar dibersihkan oleh pengelola satu kali setiap minggu. Sprei dan selimut diganti setiap dua minggu sekali.",
    },
    {
      id: 3,
      title: "Menjaga Kebersihan dan Fasilitas",
      description:
        "Penghuni wajib menjaga kebersihan, kerapian, dan kondisi seluruh fasilitas Bale Hong. Dilarang merusak, mencoret, mengotori, atau menggunakan fasilitas secara tidak semestinya.",
    },
    {
      id: 4,
      title: "Ketentuan Menerima Tamu",
      description:
        "Tamu wajib mematuhi ketentuan kunjungan yang berlaku. Penghuni tidak diperkenankan membawa atau menerima tamu lawan jenis yang bukan mahram di dalam kamar maupun area privat hunian.",
    },
    {
      id: 5,
      title: "Larangan Membawa Barang dan Melakukan Aktivitas Terlarang",
      description:
        "Penghuni dan tamu dilarang membawa, menyimpan, menggunakan, atau mengedarkan minuman beralkohol, narkotika, psikotropika, senjata tajam, senjata api, bahan berbahaya, maupun barang ilegal lainnya.",
    },
    {
      id: 6,
      title: "Larangan Membawa Hewan Peliharaan",
      description:
        "Penghuni tidak diperkenankan membawa, memelihara, atau menitipkan hewan peliharaan di area Bale Hong.",
    },
  ];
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
  try {
    const profile = await getProfile();
    const query = mapQueryFrom(profile);
    return {
      embedUrl: query ? buildMapEmbedUrl(query, 17) : null,
      mapsUrl: profile?.maps_url || null,
    };
  } catch (error) {
    console.error("[about] gagal mengambil profil brand:", error);
    return { embedUrl: null, mapsUrl: null };
  }
}