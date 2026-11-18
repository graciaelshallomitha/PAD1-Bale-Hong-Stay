import { apiFetch } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { ApiEnvelope, ProfilBrandDto } from "@/lib/api/dto";

// BE menyimpan profil brand sebagai SATU baris. GET mengembalikan baris itu
// (atau null bila tabel masih kosong).
export async function getProfile(): Promise<ProfilBrandDto | null> {
  const res = await apiFetch<ApiEnvelope<ProfilBrandDto | null>>("/profil-brand");
  return res.data ?? null;
}

// Update memerlukan id baris. Kita ambil dari GET supaya komponen tidak perlu tahu.
export async function updateProfile(patch: Partial<Omit<ProfilBrandDto, "id">>): Promise<ProfilBrandDto> {
  const current = await getProfile();
  if (!current) {
    throw new ApiError("Data profil brand belum ada di server. Jalankan seeder profil brand di backend.", 404);
  }

  const res = await apiFetch<ApiEnvelope<ProfilBrandDto>>(`/admin/profil-brand/${current.id}`, {
    method: "PUT",
    body: patch,
    auth: true,
  });
  return res.data;
}