import { apiFetch } from "@/lib/api/client";
import type { ApiEnvelope, ProfilBrandDto } from "@/lib/api/dto";

export type ProfilePatch = Partial<Omit<ProfilBrandDto, "id">>;

// BE menyimpan profil brand sebagai SATU baris. GET mengembalikan baris itu
// (atau null bila tabel masih kosong).
export async function getProfile(): Promise<ProfilBrandDto | null> {
  const res = await apiFetch<ApiEnvelope<ProfilBrandDto | null>>("/profil-brand");
  return res.data ?? null;
}

// PUT /api/admin/profil-brand memperbarui baris profil tanpa perlu id
// (BE membuatnya bila belum ada). Cukup kirim kolom yang berubah.
// FormData dipakai saat ada berkas gambar (hero_image / cerita_image): apiFetch mengirimnya
// sebagai multipart dan menambahkan _method=PUT (method spoofing untuk Laravel).
export async function updateProfile(patch: ProfilePatch | FormData): Promise<ProfilBrandDto> {
  const res = await apiFetch<ApiEnvelope<ProfilBrandDto>>("/admin/profil-brand", {
    method: "PUT",
    body: patch,
    auth: true,
  });
  return res.data;
}