// ============================================================================
// DUMMY DATA + FAKE API.
// The Laravel API contract does not exist yet, so the field names below and
// the two functions are placeholders. When the contract is ready, only this
// file should change (the components just call getReviews / setReviewArchived).
// ============================================================================

export type Review = {
  id: string;
  rating: number; // 1-5
  content: string;
  author: string | null; // null = shown as "Anonim"
  createdAt: string; // ISO 8601
  isArchived: boolean;
};

let reviews: Review[] = [
  { id: "r-012", rating: 5, author: null, createdAt: "2026-10-07T08:00:00Z", isArchived: false, content: "Kami menginap tiga malam bersama keluarga dan seluruh pengalamannya sangat menyenangkan. Kamar luas dan bersih, pendingin ruangan berfungsi baik, dan kasurnya nyaman sehingga anak-anak bisa tidur nyenyak. Petugas resepsionis ramah, membantu membawakan barang, dan memberi rekomendasi tempat makan di sekitar. Sarapan tersedia tepat waktu dengan pilihan menu yang cukup beragam. Satu masukan kecil: area parkir agak sempit saat akhir pekan, tetapi staf membantu mengatur kendaraan. Secara keseluruhan kami sangat puas dan berencana kembali pada liburan berikutnya." },
  { id: "r-011", rating: 5, author: null, createdAt: "2026-10-06T09:15:00Z", isArchived: false, content: "Kamarnya bersih dan nyaman, pelayanannya ramah sekali. Suasananya tenang dan cocok untuk melepas penat. Pasti menginap lagi di sini." },
  { id: "r-010", rating: 4, author: "Dewi", createdAt: "2026-10-05T14:40:00Z", isArchived: false, content: "Fasilitas lengkap dan lokasinya strategis. Sarapannya enak, hanya saja tempat parkir agak sempit saat akhir pekan." },
  { id: "r-009", rating: 5, author: null, createdAt: "2026-10-04T08:05:00Z", isArchived: false, content: "Staf sangat membantu dan responsif. Kamar luas, kasur empuk, dan area bersantainya terawat. Sangat direkomendasikan untuk keluarga." },
  { id: "r-008", rating: 3, author: null, createdAt: "2026-10-02T19:20:00Z", isArchived: false, content: "Secara umum cukup baik, tetapi air panas sempat tidak menyala di pagi hari. Setelah dilaporkan, staf langsung menanganinya." },
  { id: "r-007", rating: 5, author: "Budi", createdAt: "2026-09-30T11:00:00Z", isArchived: false, content: "Pengalaman menginap yang menyenangkan. Pemandangan dari kamar indah dan lingkungannya sangat bersih." },
  { id: "r-006", rating: 4, author: null, createdAt: "2026-09-28T16:30:00Z", isArchived: false, content: "Harga sepadan dengan kualitasnya. Proses check-in cepat dan petugasnya ramah." },
  { id: "r-005", rating: 5, author: null, createdAt: "2026-09-25T10:10:00Z", isArchived: false, content: "Tempat yang pas untuk liburan singkat. Kamar wangi dan tertata rapi, tidur jadi nyenyak." },
  { id: "r-004", rating: 4, author: "Sari", createdAt: "2026-09-20T13:45:00Z", isArchived: false, content: "Lokasi mudah ditemukan dan banyak pilihan makanan di sekitar penginapan. Wifi cukup stabil." },
  { id: "r-003", rating: 2, author: null, createdAt: "2026-09-15T21:00:00Z", isArchived: true, content: "Pendingin ruangan kurang dingin dan suara dari luar cukup terdengar pada malam hari." },
  { id: "r-002", rating: 5, author: null, createdAt: "2026-09-10T07:30:00Z", isArchived: true, content: "Dapatkan promo menarik hanya hari ini, hubungi kami sekarang!!!" },
  { id: "r-001", rating: 1, author: null, createdAt: "2026-09-01T12:00:00Z", isArchived: true, content: "tes tes tes" },
];

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getReviews(): Promise<Review[]> {
  await delay();
  return reviews.map((review) => ({ ...review }));
}

export async function setReviewArchived(
  id: string,
  isArchived: boolean,
): Promise<void> {
  await delay();
  reviews = reviews.map((review) =>
    review.id === id ? { ...review, isArchived } : review,
  );
} 