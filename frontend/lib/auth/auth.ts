import { apiFetch } from "@/lib/api/client";
import { clearToken, setToken } from "@/lib/api/token";

type LoginResponse = {
  message: string;
  admin: { id: number; username: string };
  token: string;
};

// POST /api/login (BE membatasi 5 percobaan per menit).
// Error (401 / 429 / jaringan) dilempar sebagai ApiError; form cukup menampilkan message-nya.
export async function login(username: string, password: string) {
  const response = await apiFetch<LoginResponse>("/login", {
    method: "POST",
    body: { username, password },
  });

  setToken(response.token);

  return {
    success: true,
    user: {
      username: response.admin.username,
      role: "admin",
    },
  };
}

// Token lokal SELALU dihapus, walaupun request ke server gagal: admin tetap
// keluar dari panel. (Catatan: token BE saat ini tidak punya masa berlaku, jadi
// bila request gagal, token lama masih sah di server sampai BE memberi kedaluwarsa.)
export async function logout() {
  try {
    await apiFetch<unknown>("/admin/logout", { method: "POST", auth: true });
  } catch {
    // Sesi mungkin sudah tidak sah (401) atau server tidak terjangkau.
  } finally {
    clearToken();
  }
}

// PUT /api/admin/ganti-password. BE memakai aturan "confirmed", jadi field
// password_baru_confirmation wajib ada. Form hanya punya satu kolom password
// baru, jadi nilainya sama dengan password_baru.
export async function changePassword(oldPassword: string, newPassword: string) {
  await apiFetch<unknown>("/admin/ganti-password", {
    method: "PUT",
    auth: true,
    body: {
      password_lama: oldPassword,
      password_baru: newPassword,
      password_baru_confirmation: newPassword,
    },
  });

  return { success: true };
}