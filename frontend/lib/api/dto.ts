// Bentuk data persis seperti yang dikirim backend Laravel (snake_case, nama Indonesia).
// Komponen TIDAK boleh memakai tipe ini langsung: ubah dulu lewat mapper di
// lib/admin/* atau lib/data/*, supaya perubahan kontrak cukup menyentuh lapisan itu.

export type ApiEnvelope<T> = {
  status: string;
  message?: string;
  data: T;
};

export type UlasanDto = {
  id: number;
  nama_pengunjung: string;
  rating: number;
  teks: string;
  status: "publish" | "arsip";
  created_at: string;
};

export type FaqDto = {
  id: number;
  pertanyaan: string;
  jawaban: string;
};

export type TempatTerdekatDto = {
  id: number;
  nama_tempat: string;
  jarak: string;
};

export type ProfilBrandDto = {
  id: number;
  nama_brand: string;
  no_telp: string;
  alamat: string;
  maps_url: string | null;
  instagram: string | null;
  tiktok: string | null;
  hero_title: string | null;
  hero_description: string | null;
  cerita_title: string | null;
  cerita_description: string | null;
  visi: string | null;
  misi: string | null;
  // Gambar section Home (hero) dan About (cerita), dikelola admin di Kelola Informasi.
  // Opsional: data lama / respons tiruan boleh tidak memilikinya. Path bawaan BE
  // (profil/home-default.png, profil/about-default.png) = admin belum mengunggah gambar.
  hero_image?: string | null;
  hero_image_url?: string | null;
  cerita_image?: string | null;
  cerita_image_url?: string | null;
  // Link video TikTok (Kelola Konten). Opsional: data lama / respons tiruan boleh tidak memilikinya.
  video_1?: string | null;
  video_2?: string | null;
  video_3?: string | null;
};

export type FasilitasDto = {
  id: number;
  nama_fasilitas: string;
  slug: string | null;
  kategori: string | null; // "Umum" (fasilitas umum) atau "Kamar" (fasilitas per kamar)
};

export type PeraturanDto = {
  id: number;
  judul: string | null;
  deskripsi: string;
};

export type GaleriDto = {
  id: number;
  foto_url: string | null;
  kategori: string | null; // teks bebas di BE; lihat parseGalleryKey di lib/api/gallery.ts
  width: number | null; // dihitung BE saat upload; null pada data lama
  height: number | null;
};

export type GambarKamarDto = {
  id: number;
  url: string;
  is_cover: boolean;
  urutan: number;
};

export type KamarDto = {
  id: number;
  nama_kamar: string;
  slug: string | null;
  jenis_kasur: string | null;
  status: "available" | "not_available";
  kapasitas: number;
  harga_harian: number;
  harga_mingguan: number;
  harga_bulanan: number;
  gambar_url: string | null; // URL gambar sampul
  gambar_kamar?: GambarKamarDto[] | null;
  fasilitas?: FasilitasDto[] | null;
};

// Nilai kolom kategori untuk fasilitas per kamar (Kelola Rooms).
export const ROOM_FACILITY_CATEGORY = "Kamar";

// Nilai kolom kategori untuk fasilitas umum (default BE bila kategori tidak dikirim).
export const GENERAL_FACILITY_CATEGORY = "Umum";

// Nama yang disimpan BE untuk review tanpa nama.
export const ANONYMOUS_NAME = "Anonim";