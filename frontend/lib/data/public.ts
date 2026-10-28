// ⚠️ DUMMY DATA. Nanti diganti fetch ke Laravel API (nama endpoint & field BELUM fix).
import type { RoomSummary } from "@/types/room";
import { roomDetails, toSummary } from "@/lib/data/rooms";

export type Room = RoomSummary; // alias: kode lama yang meng-import { Room } dari sini tetap jalan
export type Facility = { name: string };
export type Review = { id: number; name: string; rating: number; text: string; createdAt: string };
export type Faq = {
  id: number;
  question: string;
  answer: string;
};

export const hero = {
  eyebrow: "Stay & Kost Eksklusif · Bantul, Yogyakarta",
  title: "Sentuhan Jawa, Kenyamanan Modern",
  description:
    "Lebih dari sekadar tempat menginap, Bale Hong hadir untuk membuatmu merasa pulang, beristirahat, dan siap melanjutkan langkah.",
  image: "/images/hero-balehong.jpg",
};

// Diturunkan dari rooms.ts supaya data kamar hanya punya satu sumber
export const rooms: Room[] = roomDetails.map(toSummary);

export const facilities: Facility[] = [
  "AC", "Wifi", "Smart TV", "Water Heater", "Kamar Mandi Dalam", "Spring Bed & Selimut",
  "Meja", "Lemari", "Parkir Indoor", "CCTV", "Co-Working Space", "Mushola",
].map((name) => ({ name }));

// ID video TikTok, urutan: terbaru -> terlama. Nanti dari backend (lihat catatan di bawah jawaban).
export const tiktokVideoIds = ["7000000000000000001", "7000000000000000002", "7000000000000000003"];

// REVISI 2: jadi 6 review supaya carousel Home punya 6 kartu
export const reviews: Review[] = [1, 2, 3, 4, 5, 6].map((id) => ({
  id, name: "Anonim", rating: 5, createdAt: `2026-01-0${id}`,
  text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tincidunt egestas lorem, ac sodales nisl viverra vitae.",
}));

export const contact = {
  address: "Jl. Tegalsari Raya No.86, Sorowajan, Kec. Banguntapan, Kabupaten Bantul, Daerah Istimewa Yogyakarta 55198",
  instagram: { label: "@balehong.stay", href: "https://instagram.com/balehong.stay" },
  tiktok: { label: "@balehong.stay", href: "https://tiktok.com/@balehong.stay" },
  whatsapp: { label: "0882236361771", href: "https://wa.me/62882236361771" },
};

// DUMMY: nanti diganti data dari Kelola FAQ (nama endpoint belum fix)
export const faqs: Faq[] = [
  {
    id: 1,
    question: "Frequently Asked Question - Question",
    answer:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus tincidunt egestas lorem, ac sodales nisl viverra vitae. Ut vitae nisi lectus. Praesent tristique convallis turpis in semper. In consectetur non mi in blandit.",
  },
  { id: 2, question: "Frequently Asked Question - Question", answer: "Lorem ipsum dolor sit amet." },
  { id: 3, question: "Frequently Asked Question - Question", answer: "Lorem ipsum dolor sit amet." },
  { id: 4, question: "Frequently Asked Question - Question", answer: "Lorem ipsum dolor sit amet." },
  { id: 5, question: "Frequently Asked Question - Question", answer: "Lorem ipsum dolor sit amet." },
];