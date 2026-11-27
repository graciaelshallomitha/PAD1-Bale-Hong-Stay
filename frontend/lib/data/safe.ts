// Penanganan kegagalan API untuk data halaman publik (Server Component, cache ISR).
//
// Masalah yang dihindari: bila try/catch menelan error lalu mengembalikan daftar kosong,
// render ulang ISR dianggap "sukses" dan MENGGANTIKAN halaman bagus terakhir dengan
// halaman kosong. Karena itu, di produksi (saat melayani permintaan / revalidasi) error
// sengaja dilempar: Next.js lalu tetap memakai versi halaman yang lama dan mencoba lagi.
//
// Cadangan (data kosong atau statis) hanya dipakai saat:
//   - `next build`  : build tidak boleh gagal hanya karena backend sedang mati. Halaman
//                     yang terbentuk akan diperbarui otomatis oleh revalidasi berikutnya.
//   - pengembangan  : supaya frontend bisa dikerjakan tanpa backend hidup.
export function shouldFailLoudly(): boolean {
  return process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
}

export async function loadOrFallback<T>(label: string, load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (shouldFailLoudly()) throw error;
    console.error(`[${label}] gagal mengambil data dari API:`, error);
    return fallback;
  }
}