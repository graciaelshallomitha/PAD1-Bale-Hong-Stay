// lib/constants/facility-icons.ts
const base = "/icons/publicpage/facilities";

// Kunci = nama fasilitas persis seperti yang diisi admin di Kelola Informasi / Kelola Rooms
const FACILITY_ICONS: Record<string, string> = {
  // ── sudah ada ──
  "AC": `${base}/ac.png`,
  "Wifi": `${base}/wifi.png`,
  "Smart TV": `${base}/tv.png`,
  "Water Heater": `${base}/heater.png`,
  "Kamar Mandi Dalam": `${base}/bath.png`,
  "Spring Bed & Selimut": `${base}/bed.png`,
  "Meja": `${base}/desk.png`,
  "Lemari": `${base}/wardrobe.png`,
  "Parkir Indoor": `${base}/parking.png`,
  "CCTV": `${base}/cctv.png`,
  "Co-Working Space": `${base}/cowork.png`,
  "Mushola": `${base}/mushola.png`,

  // ── alias nama baru → file yang SUDAH ada ──
  "Kasur": `${base}/bed.png`,
  "Spring Bed": `${base}/bed.png`,
  "Toilet Duduk": `${base}/bath.png`,

  // ── butuh file PNG baru: hapus // setelah file-nya ada di folder facilities/ ──
  "Token Listrik": `${base}/token-listrik.png`,
  "Jendela": `${base}/jendela.png`,
  "Kursi": `${base}/kursi.png`,
  "Cermin": `${base}/cermin.png`,
  "Tempat Sampah": `${base}/tempat-sampah.png`,
  "Bantal & Selimut": `${base}/bantal-selimut.png`,
  "Dapur": `${base}/dapur.png`,
  "Balcony": `${base}/balcony.png`,
  "Alat Kebersihan": `${base}/alat-kebersihan.png`,
};

// Normalisasi supaya "wifi", "WiFi ", dan "Wifi" dianggap sama
const normalize = (s: string) => s.trim().toLowerCase();
const LOOKUP = new Map(Object.entries(FACILITY_ICONS).map(([k, v]) => [normalize(k), v]));

export const getFacilityIcon = (name: string) => LOOKUP.get(normalize(name)) ?? `${base}/default.png`; 