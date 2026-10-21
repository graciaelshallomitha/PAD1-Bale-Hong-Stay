// ⚠️ DUMMY DATA. Nanti diganti fetch ke Laravel API (nama endpoint & field BELUM fix).
export type Room = { slug: string; name: string; bedType: string; capacity: number; available: boolean; image: string };
export type Facility = { name: string };
export type Review = { id: number; name: string; rating: number; text: string; createdAt: string };

export const hero = {
  eyebrow: "Stay & Kost Eksklusif · Bantul, Yogyakarta",
  title: "Sentuhan Jawa, Kenyamanan Modern",
  description:
    "Lebih dari sekadar tempat menginap, Bale Hong hadir untuk membuatmu merasa pulang, beristirahat, dan siap melanjutkan langkah.",
  image: "/images/hero-balehong.jpg",
};

export const rooms: Room[] = [
  { slug: "standard-room", name: "Standard Room", bedType: "Queen Bed", capacity: 2, available: true, image: "/images/room-1.jpg" },
  { slug: "twin-room", name: "Twin Room", bedType: "Double Single Bed", capacity: 2, available: true, image: "/images/room-2.jpg" },
  { slug: "single-room", name: "Single Room", bedType: "Single Bed", capacity: 1, available: false, image: "/images/room-3.jpg" },
];

export const facilities: Facility[] = [
  "AC", "Wifi", "Smart TV", "Water Heater", "Kamar Mandi Dalam", "Spring Bed & Selimut",
  "Meja", "Lemari", "Parkir Indoor", "CCTV", "Co-Working Space", "Mushola",
].map((name) => ({ name }));

// ID video TikTok, urutan: terbaru -> terlama. Nanti dari backend (lihat catatan di bawah jawaban).
export const tiktokVideoIds = ["7000000000000000001", "7000000000000000002", "7000000000000000003"];

export const reviews: Review[] = [1, 2, 3].map((id) => ({
  id, name: "Anonim", rating: 5, createdAt: `2026-01-0${id}`,
  text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tincidunt egestas lorem, ac sodales nisl viverra vitae.",
}));

export const contact = {
  address: "Jl. Tegalsari Raya No.86, Sorowajan, Kec. Banguntapan, Kabupaten Bantul, Daerah Istimewa Yogyakarta 55198",
  instagram: { label: "@balehong.stay", href: "https://instagram.com/balehong.stay" },
  tiktok: { label: "@balehong.stay", href: "https://tiktok.com/@balehong.stay" },
  whatsapp: { label: "0882236361771", href: "https://wa.me/62882236361771" },
}; 