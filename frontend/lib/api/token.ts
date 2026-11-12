// Penyimpanan token admin (Laravel Sanctum, Bearer token).
//
// Dipilih localStorage karena panel admin adalah aplikasi klien dan BE memakai
// token, bukan cookie. Risikonya: skrip yang berjalan di halaman (XSS) bisa
// membacanya. Mitigasi di FE: tidak ada dangerouslySetInnerHTML di proyek ini.
// Mitigasi di BE: beri masa berlaku pada token (saat ini tidak pernah kedaluwarsa).
const TOKEN_KEY = "bh_admin_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null; // mis. penyimpanan diblokir oleh browser
  }
}

export function setToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Tanpa penyimpanan, admin harus login ulang di setiap muat ulang halaman.
  }
}

export function clearToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // diabaikan
  }
}