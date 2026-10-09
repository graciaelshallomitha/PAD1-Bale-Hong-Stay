// ============================================================================
// DUMMY DATA + FAKE API.
// No Laravel API contract exists yet: field names, the way sections are
// identified ("home" / "about") and every function here are placeholders.
// When the contract is ready, only this file should change.
// ============================================================================

export type Section = { id: string; name: string; title: string; description: string };
export type GeneralFacility = { id: string; name: string };
export type Contact = { id: string; name: string; url: string };
export type Rule = { id: string; title: string; description: string };
export type NearbyPlace = { id: string; name: string; distance: string };
export type LocationInfo = { address: string; mapsUrl: string };

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// A tiny in-memory "table" with the usual operations. One generic helper
// instead of copy-pasting the same five functions four times.
function createCollection<T extends { id: string }>(initial: T[], prefix: string) {
  let items = initial;

  return {
    async list(): Promise<T[]> {
      await delay();
      return items.map((item) => ({ ...item }));
    },

    async get(id: string): Promise<T | null> {
      await delay(200);
      const found = items.find((item) => item.id === id);
      return found ? { ...found } : null;
    },

    async add(input: Omit<T, "id">): Promise<T> {
      await delay();
      // TODO(API): the server returns the real id.
      const created = { ...input, id: `${prefix}-${crypto.randomUUID()}` } as unknown as T;
      items = [...items, created];
      return { ...created };
    },

    async update(id: string, input: Partial<Omit<T, "id">>): Promise<T> {
      await delay();
      const current = items.find((item) => item.id === id);
      if (!current) throw new Error("Data tidak ditemukan.");

      const updated: T = { ...current, ...input };
      items = items.map((item) => (item.id === id ? updated : item));
      return { ...updated };
    },

    async remove(id: string): Promise<void> {
      await delay();
      items = items.filter((item) => item.id !== id);
    },

    // Replaces the whole list in one go (used by pages that edit a list
    // in place and save with ONE "Simpan Perubahan" button).
    // TODO(API): probably several calls (create / update / delete) or one bulk endpoint.
    async saveAll(next: T[]): Promise<T[]> {
      await delay();
      items = next.map((item) => ({ ...item }));
      return items.map((item) => ({ ...item }));
    },
  };
}

export const sections = createCollection<Section>(
  [
    {
      id: "home",
      name: "Home",
      title: "Selamat Datang di Bale Hong",
      description: "Tempat tinggal dan menginap yang nyaman di tengah suasana yang tenang.",
    },
    {
      id: "about",
      name: "About Bale Hong",
      title: "Stay & Kost Eksklusif",
      description:
        "Hadir di Bantul, Yogyakarta, Bale Hong menawarkan ruang yang nyaman untuk tinggal dan menginap dalam suasana yang tenang.",
    },
    {
      // Placeholder: the real name / title of the third section was not given yet.
      id: "section-3",
      name: "Section 3",
      title: "Judul Section 3",
      description: "Deskripsi contoh untuk section ketiga. Ganti dengan isi yang sebenarnya.",
    },
  ],
  "sec",
);

export const rules = createCollection<Rule>(
  [
    {
      id: "rule-1",
      title: "Waktu Check-in dan Check-out",
      description:
        "Check-in mulai pukul 13.00 WIB dan check-out paling lambat pukul 12.00 WIB. Mohon menyesuaikan jadwal kedatangan dan kepulangan agar kamar siap untuk tamu berikutnya.",
    },
    {
      id: "rule-2",
      title: "Menjaga Kebersihan dan Fasilitas",
      description: "Mohon menjaga kebersihan kamar dan area bersama serta merawat fasilitas yang disediakan.",
    },
    {
      id: "rule-3",
      title: "Menjaga Ketenangan",
      description: "Mohon tidak membuat kebisingan pada malam hari agar tidak mengganggu kenyamanan tamu lain.",
    },
  ],
  "rule",
);

export const facilities = createCollection<GeneralFacility>(
  ["Mushola", "Parkiran Motor", "Parkiran Mobil", "Dapur Bersama", "Lobby", "Jemuran", "Wifi"].map(
    (name, index) => ({ id: `fac-${index + 1}`, name }),
  ),
  "fac",
);

export const contacts = createCollection<Contact>(
  [
    { id: "con-1", name: "WhatsApp", url: "https://wa.me/620000000000" },
    { id: "con-2", name: "Instagram", url: "https://instagram.com/balehong" },
    { id: "con-3", name: "TikTok", url: "https://tiktok.com/@balehong" },
  ],
  "con",
);

export const nearbyPlaces = createCollection<NearbyPlace>(
  [
    { id: "near-1", name: "Rumah Sakit ...", distance: "100 m" },
    { id: "near-2", name: "Minimarket ...", distance: "300 m" },
    { id: "near-3", name: "Pasar ...", distance: "1 km" },
  ],
  "near",
);

// The address and the maps link exist only once, so they are not a collection.
let location: LocationInfo = {
  address: "Jl. ..., Bantul, Yogyakarta",
  mapsUrl: "https://maps.example.com/balehong",
};

export const locationInfo = {
  async get(): Promise<LocationInfo> {
    await delay();
    return { ...location };
  },

  async update(input: Partial<LocationInfo>): Promise<LocationInfo> {
    await delay();
    location = { ...location, ...input };
    return { ...location };
  },
};