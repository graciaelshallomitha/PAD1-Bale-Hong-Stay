// ============================================================================
// DUMMY DATA + FAKE API.
// No Laravel API contract exists yet: field names, the way sections are
// identified ("home" / "about") and every function here are placeholders.
// When the contract is ready, only this file should change.
//
// STATUS INTEGRASI:
//   - nearbyPlaces dan locationInfo  -> sudah terhubung ke Laravel (di bawah)
//   - sections, rules, facilities, contacts -> masih DUMMY (menunggu keputusan BE)
// ============================================================================

import { apiFetch } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import type { ApiEnvelope, TempatTerdekatDto } from "@/lib/api/dto";
import { getProfile, updateProfile } from "@/lib/api/profile";

export type Section = { id: string; name: string; title: string; description: string };
export type GeneralFacility = { id: string; name: string };
export type Contact = { id: string; name: string; url: string };
export type Rule = { id: string; title: string; description: string };
export type NearbyPlace = { id: string; name: string; distance: string };
export type LocationInfo = { address: string; mapsUrl: string };

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// Bentuk koleksi yang dipakai komponen. Implementasi dummy (createCollection)
// dan implementasi API (mis. nearbyPlaces) sama-sama memenuhinya.
export type Collection<T extends { id: string }> = {
  list(): Promise<T[]>;
  get(id: string): Promise<T | null>;
  add(input: Omit<T, "id">): Promise<T>;
  update(id: string, input: Partial<Omit<T, "id">>): Promise<T>;
  remove(id: string): Promise<void>;
  saveAll(next: T[]): Promise<T[]>;
};

// A tiny in-memory "table" with the usual operations. One generic helper
// instead of copy-pasting the same five functions four times.
function createCollection<T extends { id: string }>(initial: T[], prefix: string): Collection<T> {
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

// ---- Tempat terdekat: terhubung ke Laravel ---------------------------------
//   GET    /api/tempat-terdekat             -> daftar (publik)
//   GET    /api/admin/tempat-terdekat/{id}  -> satu data
//   POST   /api/admin/tempat-terdekat       -> tambah
//   PUT    /api/admin/tempat-terdekat/{id}  -> ubah
//   DELETE /api/admin/tempat-terdekat/{id}  -> hapus
function toNearbyPlace(dto: TempatTerdekatDto): NearbyPlace {
  return { id: String(dto.id), name: dto.nama_tempat, distance: dto.jarak };
}

const toNearbyBody = (input: { name?: string; distance?: string }) => ({
  ...(input.name !== undefined ? { nama_tempat: input.name } : {}),
  ...(input.distance !== undefined ? { jarak: input.distance } : {}),
});

const nearbyPath = (id: string) => `/admin/tempat-terdekat/${encodeURIComponent(id)}`;

export const nearbyPlaces: Collection<NearbyPlace> = {
  async list() {
    const response = await apiFetch<ApiEnvelope<TempatTerdekatDto[]>>("/tempat-terdekat");
    return response.data.map(toNearbyPlace);
  },

  async get(id) {
    try {
      const response = await apiFetch<ApiEnvelope<TempatTerdekatDto>>(nearbyPath(id), { auth: true });
      return toNearbyPlace(response.data);
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  async add(input) {
    const response = await apiFetch<ApiEnvelope<TempatTerdekatDto>>("/admin/tempat-terdekat", {
      method: "POST",
      auth: true,
      body: toNearbyBody(input),
    });
    return toNearbyPlace(response.data);
  },

  async update(id, input) {
    const response = await apiFetch<ApiEnvelope<TempatTerdekatDto>>(nearbyPath(id), {
      method: "PUT",
      auth: true,
      body: toNearbyBody(input),
    });
    return toNearbyPlace(response.data);
  },

  async remove(id) {
    await apiFetch<unknown>(nearbyPath(id), { method: "DELETE", auth: true });
  },

  // BE tidak punya endpoint massal, jadi daftar dibandingkan dengan isi server lalu
  // dikirim sebagai hapus / ubah / tambah. Dijalankan berurutan agar urutan tambah
  // terjaga. TIDAK atomik: bila satu langkah gagal, langkah sebelumnya sudah tersimpan
  // dan error dilempar ke pemanggil (form menampilkannya; admin bisa menyimpan ulang).
  async saveAll(next) {
    const server = await this.list();
    const serverById = new Map(server.map((item) => [item.id, item]));
    const nextIds = new Set(next.map((item) => item.id));

    for (const item of server) {
      if (!nextIds.has(item.id)) await this.remove(item.id);
    }

    for (const item of next) {
      const existing = serverById.get(item.id);
      if (!existing) {
        // id sementara dari form (belum ada di server): buat baru.
        await this.add({ name: item.name, distance: item.distance });
      } else if (existing.name !== item.name || existing.distance !== item.distance) {
        await this.update(item.id, { name: item.name, distance: item.distance });
      }
    }

    return this.list();
  },
};

// ---- Alamat dan link maps: terhubung ke Laravel ----------------------------
// Keduanya adalah kolom alamat dan maps_url pada satu baris profil brand
// (GET /api/profil-brand, PUT /api/admin/profil-brand/{id}).
export const locationInfo = {
  async get(): Promise<LocationInfo> {
    const profile = await getProfile();
    return { address: profile?.alamat ?? "", mapsUrl: profile?.maps_url ?? "" };
  },

  async update(input: Partial<LocationInfo>): Promise<LocationInfo> {
    const saved = await updateProfile({
      ...(input.address !== undefined ? { alamat: input.address } : {}),
      ...(input.mapsUrl !== undefined ? { maps_url: input.mapsUrl } : {}),
    });
    return { address: saved.alamat, mapsUrl: saved.maps_url ?? "" };
  },
};