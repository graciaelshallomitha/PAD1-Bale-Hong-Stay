// Dua fungsi kecil untuk data yang berasal dari admin / server dan akan menjadi
// atribut HTML (src gambar, href link). Keduanya mengembalikan null / undefined bila
// nilainya tidak aman atau tidak valid, sehingga pemanggil cukup menangani "tidak ada".
import { API_ORIGIN } from "@/lib/api/config";

/**
 * URL file di storage Laravel -> URL yang dapat dibuka dari browser.
 *
 * BE membuat URL dari APP_URL (Storage::url). Bila APP_URL di .env BE tidak sama dengan
 * alamat yang dipakai FE (mis. http://localhost vs http://127.0.0.1:8000), gambar tidak
 * akan termuat. Karena itu path "/storage/..." diambil dari URL BE lalu diarahkan ke
 * API_ORIGIN, alamat BE yang sudah pasti benar untuk FE.
 * Bila URL bukan file storage, dipakai apa adanya (selama http/https).
 */
export function resolveAssetUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw, API_ORIGIN);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.pathname.startsWith("/storage/") ? `${API_ORIGIN}${url.pathname}` : url.href;
  } catch {
    return null;
  }
}

/**
 * Link dari admin (mis. link Traveloka) hanya boleh http/https.
 * Tanpa pengecekan ini, nilai seperti "javascript:alert(1)" akan menjadi href yang
 * berjalan saat pengunjung mengklik. String kosong dan null dianggap "belum ada".
 */
export function safeHttpUrl(raw: string | null | undefined): string | undefined {
  const value = (raw ?? "").trim();
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

/**
 * true bila gambar berasal dari alamat lokal / jaringan privat (localhost, 127.x, 10.x,
 * 192.168.x, 172.16-31.x, *.local, host.docker.internal).
 * Pengoptimal gambar Next.js menolak host seperti ini, jadi saat BE berjalan lokal atau di
 * Docker, gambar harus dimuat langsung oleh browser (prop `unoptimized`). Untuk alamat
 * publik (produksi) hasilnya false, dan gambar tetap dioptimalkan lewat images.remotePatterns
 * di next.config.mjs.
 */
export function isLocalImageUrl(src: string | null | undefined): boolean {
  if (!src || !/^https?:\/\//i.test(src)) return false;
  try {
    const host = new URL(src).hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (host === "localhost" || host === "::1" || host === "host.docker.internal") return true;
    if (host.endsWith(".local") || host.endsWith(".localhost")) return true;
    const parts = host.split(".").map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
      const [a, b] = parts;
      return a === 127 || a === 10 || a === 0 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254);
    }
    return false;
  } catch {
    return false;
  }
}