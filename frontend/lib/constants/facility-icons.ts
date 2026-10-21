// lib/constants/facility-icons.ts
const base = "/icons/publicpage/facilities";

// Kunci = nama fasilitas persis seperti yang diisi admin di Kelola Informasi
const FACILITY_ICONS: Record<string, string> = {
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
};

// Normalisasi supaya "wifi", "WiFi ", dan "Wifi" dianggap sama
const normalize = (s: string) => s.trim().toLowerCase();
const LOOKUP = new Map(Object.entries(FACILITY_ICONS).map(([k, v]) => [normalize(k), v]));

export const getFacilityIcon = (name: string) => LOOKUP.get(normalize(name)) ?? `${base}/default.png`; 