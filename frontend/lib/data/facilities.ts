// lib/data/facilities.ts
// ⚠️ DUMMY. Satu sumber untuk daftar fasilitas di halaman publik (tanpa import apa pun → aman dari circular import).
// Nama HARUS sama persis dengan yang diisi admin, karena icon dicari lewat nama (lihat lib/constants/facility-icons.ts).

/** Fasilitas Umum (Kelola Informasi → Fasilitas Umum) = "Fasilitas Bersama" di detail kamar */
export const COMMON_FACILITIES: string[] = [
  "Co-Working Space",
  "Mushola",
  "Dapur",
  "Wifi",
  "CCTV",
  "Parkir Indoor",
  "Balcony",
  "Alat Kebersihan",
];

/** Fasilitas kamar (Kelola Rooms). Dummy: semua kamar memakai daftar yang sama. */
export const ROOM_FACILITIES: string[] = [
  "AC",
  "Token Listrik",
  "Kasur",
  "Smart TV",
  "Jendela",
  "Lemari",
  "Toilet Duduk",
  "Meja",
  "Water Heater",
  "Kursi",
  "Cermin",
  "Spring Bed",
  "Tempat Sampah",
  "Bantal & Selimut",
]; 