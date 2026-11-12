// lib/types/room.ts
// Kontrak data kamar di frontend. Saat backend Laravel siap, samakan bentuk JSON-nya
// dengan tipe ini (atau terjemahkan di satu lapisan mapper).

/** Data ringkas untuk card (halaman list & Home) */
export type RoomSummary = {
  slug: string;
  name: string;
  bedType: string;
  capacity: number;
  available: boolean;
  image: string; // foto sampul
};

/** Data lengkap untuk halaman detail */
export type RoomDetail = RoomSummary & {
  prices: { daily: number; weekly: number; monthly: number };
  facilities: string[]; // nama fasilitas kamar (diketik admin)
  images: string[]; // galeri
  // Link postingan kamar di platform. BELUM ADA → boleh kosong (baris tetap tampil, belum bisa diklik)
  bookingLinks: { traveloka?: string; agoda?: string; tiketcom?: string };
};

export type Rule = { id: number; title: string; description: string };

export type Location = {
  mapEmbedUrl: string;
  nearby: { id: number; name: string; distance: string }[];
}; 