// Tipe bersama untuk komponen publik, plus teks cadangan (hero, contact) yang dipakai bila API profil
// tidak tersedia saat build. Data kamar/review/FAQ/fasilitas berasal dari backend (lib/data/*.ts).
import type { RoomSummary } from "@/lib/types/room";

export type Room = RoomSummary;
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

export const contact = {
  address: "Jl. Tegalsari Raya No.86, Sorowajan, Kec. Banguntapan, Kabupaten Bantul, Daerah Istimewa Yogyakarta 55198",
  instagram: { label: "@balehong.stay", href: "https://instagram.com/balehong.stay" },
  tiktok: { label: "@balehong.stay", href: "https://tiktok.com/@balehong.stay" },
  whatsapp: { label: "0882236361771", href: "https://wa.me/62882236361771" },
};