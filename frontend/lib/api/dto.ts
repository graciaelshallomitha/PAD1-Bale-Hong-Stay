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

// Nilai kolom kategori untuk fasilitas umum (default BE bila kategori tidak dikirim).
export const GENERAL_FACILITY_CATEGORY = "Umum";

// Nama yang disimpan BE untuk review tanpa nama.
export const ANONYMOUS_NAME = "Anonim";