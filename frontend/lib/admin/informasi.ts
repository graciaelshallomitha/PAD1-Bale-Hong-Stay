// ============================================================================
// Kelola Informasi, terhubung ke Laravel:
//   Section dan Kontak   -> satu baris profil brand   (GET /api/profil-brand,
//                           PUT /api/admin/profil-brand)
//   Alamat dan link maps -> baris profil brand yang sama
//   Fasilitas umum       -> /api/fasilitas (kategori "Umum") + /api/admin/fasilitas/bulk
//   Peraturan            -> /api/peraturan + /api/admin/peraturan
//   Tempat terdekat      -> /api/tempat-terdekat + /api/admin/tempat-terdekat
// Komponen hanya memakai objek koleksi dan tipe di file ini.
// ============================================================================

import { apiFetch } from "@/lib/api/client";
import { isApiError } from "@/lib/api/errors";
import { GENERAL_FACILITY_CATEGORY } from "@/lib/api/dto";
import type { ApiEnvelope, FasilitasDto, PeraturanDto, ProfilBrandDto, TempatTerdekatDto } from "@/lib/api/dto";
import { getProfile, updateProfile } from "@/lib/api/profile";
import type { ProfilePatch } from "@/lib/api/profile";
import { aboutData } from "@/lib/data/about";
import { hero } from "@/lib/data/public";
import { extractWhatsAppNumber, uploadedProfileImage, whatsappUrl } from "@/lib/data/siteProfile";

// image: hanya ada pada section yang punya gambar (Home dan About).
// url = gambar yang saat ini tampil di website; isCustom = false bila masih gambar bawaan.
export type SectionImage = { url: string; isCustom: boolean };
export type Section = { id: string; name: string; title: string; description: string; image?: SectionImage };
export type GeneralFacility = { id: string; name: string };
export type Contact = { id: string; name: string; url: string };
export type Rule = { id: string; title: string; description: string };
export type NearbyPlace = { id: string; name: string; distance: string };
export type LocationInfo = { address: string; mapsUrl: string };

// Bentuk koleksi yang dipakai komponen; setiap objek di bawah memenuhinya.
export type Collection<T extends { id: string }> = {
  list(): Promise<T[]>;
  get(id: string): Promise<T | null>;
  add(input: Omit<T, "id">): Promise<T>;
  update(id: string, input: Partial<Omit<T, "id">>): Promise<T>;
  remove(id: string): Promise<void>;
  saveAll(next: T[]): Promise<T[]>;
};

const unsupported = (message: string) => () => Promise.reject(new Error(message));

const isNumericId = (id: string) => /^\d+$/.test(id);

// ---- Section: tiga bagian tetap di profil brand ----------------------------
// Nama section tidak disimpan di BE (tetap), jadi hanya judul dan deskripsi yang bisa diubah.
const SECTION_FIELDS = [
  { id: "home", name: "Home", title: "hero_title", description: "hero_description" },
  { id: "about", name: "About Bale Hong", title: "cerita_title", description: "cerita_description" },
  { id: "vision", name: "Our Vision", title: "visi", description: "misi" }, // judul = visi, deskripsi = misi
] as const;

// Gambar section: kolom upload di BE, dan gambar cadangan yang tampil di website bila belum diunggah.
// Our Vision tidak punya gambar.
const SECTION_IMAGES = {
  home: { upload: "hero_image", path: "hero_image", url: "hero_image_url", fallback: hero.image },
  about: { upload: "cerita_image", path: "cerita_image", url: "cerita_image_url", fallback: aboutData.story.image },
} as const;

type ImageSectionId = keyof typeof SECTION_IMAGES;

const hasImage = (id: string): id is ImageSectionId => Object.prototype.hasOwnProperty.call(SECTION_IMAGES, id);

function toSectionImage(id: ImageSectionId, profile: ProfilBrandDto | null): SectionImage {
  const config = SECTION_IMAGES[id];
  const uploaded = uploadedProfileImage(profile?.[config.path], profile?.[config.url]);
  return uploaded ? { url: uploaded, isCustom: true } : { url: config.fallback, isCustom: false };
}

function toSections(profile: ProfilBrandDto | null): Section[] {
  return SECTION_FIELDS.map((field) => {
    const section: Section = {
      id: field.id,
      name: field.name,
      title: profile?.[field.title] ?? "",
      description: profile?.[field.description] ?? "",
    };
    return hasImage(field.id) ? { ...section, image: toSectionImage(field.id, profile) } : section;
  });
}

export const sections: Collection<Section> & {
  // Sama seperti update, tetapi boleh disertai berkas gambar baru (dikirim sebagai multipart).
  updateWithImage(
    id: string,
    input: Partial<Pick<Section, "title" | "description">>,
    image: File | null,
  ): Promise<Section>;
} = {
  async list() {
    return toSections(await getProfile());
  },

  async get(id) {
    return (await this.list()).find((section) => section.id === id) ?? null;
  },

  add: unsupported("Section tidak dapat ditambahkan."),
  remove: unsupported("Section tidak dapat dihapus."),
  saveAll: unsupported("Section tidak dapat disimpan sekaligus."),

  async update(id, input) {
    const field = SECTION_FIELDS.find((item) => item.id === id);
    if (!field) throw new Error("Section tidak ditemukan.");

    const patch: ProfilePatch = {};
    if (input.title !== undefined) patch[field.title] = input.title;
    if (input.description !== undefined) patch[field.description] = input.description;

    const saved = await updateProfile(patch);
    return toSections(saved).find((section) => section.id === id) as Section;
  },

  async updateWithImage(id, input, image) {
    // Tanpa gambar baru: jalur JSON yang lama, tidak berubah.
    if (!image || !hasImage(id)) return this.update(id, input);

    const field = SECTION_FIELDS.find((item) => item.id === id);
    if (!field) throw new Error("Section tidak ditemukan.");

    const form = new FormData();
    if (input.title !== undefined) form.append(field.title, input.title);
    if (input.description !== undefined) form.append(field.description, input.description);
    form.append(SECTION_IMAGES[id].upload, image);

    const saved = await updateProfile(form);
    return toSections(saved).find((section) => section.id === id) as Section;
  },
};

// ---- Kontak: tiga platform tetap di profil brand ---------------------------
// WhatsApp disimpan BE sebagai nomor (kolom no_telp); admin mengedit sebagai tautan wa.me.
function toContacts(profile: ProfilBrandDto | null): Contact[] {
  return [
    { id: "whatsapp", name: "WhatsApp", url: whatsappUrl(profile?.no_telp) },
    { id: "instagram", name: "Instagram", url: profile?.instagram ?? "" },
    { id: "tiktok", name: "TikTok", url: profile?.tiktok ?? "" },
  ];
}

export const contacts: Collection<Contact> = {
  async list() {
    return toContacts(await getProfile());
  },

  async get(id) {
    return (await this.list()).find((contact) => contact.id === id) ?? null;
  },

  add: unsupported("Kontak tidak dapat ditambahkan."),
  remove: unsupported("Kontak tidak dapat dihapus."),

  async saveAll(next) {
    const urlOf = (id: string) => next.find((contact) => contact.id === id)?.url.trim();
    const patch: ProfilePatch = {};

    const whatsapp = urlOf("whatsapp");
    if (whatsapp !== undefined) {
      const number = extractWhatsAppNumber(whatsapp);
      if (!number) throw new Error("Link WhatsApp harus berformat https://wa.me/62xxxxxxxxxx.");
      patch.no_telp = number;
    }

    const instagram = urlOf("instagram");
    if (instagram !== undefined) patch.instagram = instagram;

    const tiktok = urlOf("tiktok");
    if (tiktok !== undefined) patch.tiktok = tiktok;

    return toContacts(await updateProfile(patch));
  },

  async update(id, input) {
    const current = await this.list();
    const saved = await this.saveAll(current.map((contact) => (contact.id === id ? { ...contact, ...input } : contact)));
    return saved.find((contact) => contact.id === id) as Contact;
  },
};

// ---- Fasilitas umum --------------------------------------------------------
// /api/fasilitas berisi SEMUA fasilitas; yang kategori "Umum" tampil di tab ini
// (kategori "Kamar" adalah fasilitas per kamar).
const isGeneralFacility = (dto: FasilitasDto) =>
  (dto.kategori ?? GENERAL_FACILITY_CATEGORY).trim().toLowerCase() === "umum";

const toFacility = (dto: FasilitasDto): GeneralFacility => ({ id: String(dto.id), name: dto.nama_fasilitas });
const facilityPath = (id: string) => `/admin/fasilitas/${encodeURIComponent(id)}`;

export const facilities: Collection<GeneralFacility> = {
  async list() {
    const response = await apiFetch<ApiEnvelope<FasilitasDto[]>>("/fasilitas");
    return response.data.filter(isGeneralFacility).map(toFacility);
  },

  async get(id) {
    return (await this.list()).find((facility) => facility.id === id) ?? null;
  },

  async add(input) {
    const response = await apiFetch<ApiEnvelope<FasilitasDto>>("/admin/fasilitas", {
      method: "POST",
      auth: true,
      body: { nama_fasilitas: input.name, kategori: GENERAL_FACILITY_CATEGORY },
    });
    return toFacility(response.data);
  },

  async update(id, input) {
    const response = await apiFetch<ApiEnvelope<FasilitasDto>>(facilityPath(id), {
      method: "PUT",
      auth: true,
      body: input.name !== undefined ? { nama_fasilitas: input.name } : {},
    });
    return toFacility(response.data);
  },

  async remove(id) {
    await apiFetch<unknown>(facilityPath(id), { method: "DELETE", auth: true });
  },

  // Satu permintaan: BE membuat yang baru, mengubah yang ada, dan menghapus fasilitas
  // umum yang tidak ada di daftar. Catatan: BE TIDAK menghapus apa pun bila daftar
  // kosong, jadi kasus itu ditangani di sini dengan menghapus satu per satu.
  async saveAll(next) {
    if (next.length === 0) {
      for (const facility of await this.list()) await this.remove(facility.id);
      return [];
    }

    const response = await apiFetch<ApiEnvelope<FasilitasDto[]>>("/admin/fasilitas/bulk", {
      method: "POST",
      auth: true,
      body: {
        facilities: next.map((facility) => ({
          ...(isNumericId(facility.id) ? { id: Number(facility.id) } : {}), // id sementara dari form: buat baru
          nama_fasilitas: facility.name,
          kategori: GENERAL_FACILITY_CATEGORY,
        })),
      },
    });
    return response.data.map(toFacility);
  },
};

// ---- Peraturan ---------------------------------------------------------------
const toRule = (dto: PeraturanDto): Rule => ({ id: String(dto.id), title: dto.judul ?? "", description: dto.deskripsi });
const rulePath = (id: string) => `/admin/peraturan/${encodeURIComponent(id)}`;

export const rules: Collection<Rule> = {
  async list() {
    const response = await apiFetch<ApiEnvelope<PeraturanDto[]>>("/peraturan");
    return response.data.map(toRule);
  },

  async get(id) {
    try {
      const response = await apiFetch<ApiEnvelope<PeraturanDto>>(rulePath(id), { auth: true });
      return toRule(response.data);
    } catch (error) {
      if (isApiError(error) && error.status === 404) return null;
      throw error;
    }
  },

  async add(input) {
    const response = await apiFetch<ApiEnvelope<PeraturanDto>>("/admin/peraturan", {
      method: "POST",
      auth: true,
      body: { judul: input.title, deskripsi: input.description },
    });
    return toRule(response.data);
  },

  async update(id, input) {
    const response = await apiFetch<ApiEnvelope<PeraturanDto>>(rulePath(id), {
      method: "PUT",
      auth: true,
      body: {
        ...(input.title !== undefined ? { judul: input.title } : {}),
        ...(input.description !== undefined ? { deskripsi: input.description } : {}),
      },
    });
    return toRule(response.data);
  },

  async remove(id) {
    await apiFetch<unknown>(rulePath(id), { method: "DELETE", auth: true });
  },

  saveAll: unsupported("Peraturan tidak dapat disimpan sekaligus."),
};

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