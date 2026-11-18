// Satu-satunya tempat yang membaca environment untuk API.
// Isi NEXT_PUBLIC_API_URL di .env.local (lihat .env.example).
const DEV_FALLBACK_URL = "http://127.0.0.1:8000/api";

// trim() + "||" (bukan "??"): baris "NEXT_PUBLIC_API_URL=" yang dibiarkan kosong
// menghasilkan string kosong, dan itu harus dianggap belum diisi.
const fromEnv = process.env.NEXT_PUBLIC_API_URL?.trim();

if (!fromEnv && process.env.NODE_ENV === "production") {
  // Gagal keras daripada diam-diam memanggil alamat yang salah di produksi.
  throw new Error("NEXT_PUBLIC_API_URL belum diisi. Atur di environment deployment atau .env.local.");
}

export const API_URL = (fromEnv || DEV_FALLBACK_URL).replace(/\/+$/, "");

// Origin backend tanpa "/api". Dipakai nanti untuk URL file di /storage.
export const API_ORIGIN = API_URL.replace(/\/api$/, "");

// Halaman publik (Server Component) memakai cache singkat ini.
// Konsekuensinya: perubahan dari admin muncul di publik paling lambat sekian detik.
export const PUBLIC_REVALIDATE_SECONDS = 60;