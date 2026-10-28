// lib/data/info.ts
// ⚠️ DUMMY DATA dari Kelola Informasi (Fasilitas Umum, Peraturan Umum, Lokasi).
import type { Location, Rule } from "@/lib/types/room";
import { COMMON_FACILITIES } from "@/lib/data/facilities";
import { buildMapEmbedUrl } from "@/lib/data/format";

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

// Lokasi dari admin (Kelola Informasi → Lokasi). Dummy: peta dicari lewat nama + alamat.
const MAP_QUERY = "Bale Hong Stay & Kost Eksklusif, Jl. Tegalsari Raya No.86, Sorowajan, Banguntapan, Bantul";

export async function getLocation(): Promise<Location> {
  return {
    mapEmbedUrl: buildMapEmbedUrl(MAP_QUERY, 17),
    nearby: [
      { id: 1, name: "Malioboro", distance: "16 Menit" },
      { id: 2, name: "Jogja Expo Center", distance: "8 Menit" },
      { id: 3, name: "Alfamart", distance: "350 Meter" },
      { id: 4, name: "Galaxy Water Park", distance: "550 Meter" },
    ],
  };
} 