// Describes every "edit / add" form of Kelola Informasi as DATA, so a single
// generic component (InfoEntryForm) can render all of them.
// Adding a new form later = adding one entry here + one list in the manager.

import { contacts, facilities, locationInfo, nearbyPlaces, sections } from "@/lib/admin/informasi";
import type { InfoTabKey } from "@/lib/admin/informasiTabs";

export type Values = Record<string, string>;

export type FieldDef = {
  key: string;
  label: string;
  maxLength: number;
  multiline?: boolean;
  url?: boolean; // must be a http(s) link
};

export type FormDef = {
  titleAdd?: string; // undefined = this form cannot be used for adding
  titleEdit: string;
  tab: InfoTabKey; // where "Batalkan" / a successful save goes back to
  fields: FieldDef[];
  load: (id: string) => Promise<Values | null>;
  create?: (values: Values) => Promise<void>;
  update: (id: string, values: Values) => Promise<void>;
};

// Only http(s) links are accepted. Stored links end up in href attributes on
// the public site, and "javascript:..." there would be an XSS hole.
// (Laravel must apply the same rule: never trust the client.)
export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export const ENTRY_FORMS = {
  section: {
    titleEdit: "Edit Section",
    tab: "section",
    fields: [
      { key: "name", label: "Nama Section", maxLength: 100 },
      { key: "title", label: "Judul", maxLength: 150 },
      { key: "description", label: "Deskripsi", maxLength: 1000, multiline: true },
    ],
    load: async (id) => {
      const found = await sections.get(id);
      return found && { name: found.name, title: found.title, description: found.description };
    },
    update: async (id, v) => {
      await sections.update(id, { name: v.name, title: v.title, description: v.description });
    },
  },

  fasilitas: {
    titleAdd: "Tambah Fasilitas",
    titleEdit: "Edit Fasilitas",
    tab: "fasilitas",
    fields: [{ key: "name", label: "Nama", maxLength: 100 }],
    load: async (id) => {
      const found = await facilities.get(id);
      return found && { name: found.name };
    },
    create: async (v) => {
      await facilities.add({ name: v.name });
    },
    update: async (id, v) => {
      await facilities.update(id, { name: v.name });
    },
  },

  kontak: {
    titleAdd: "Tambah Kontak",
    titleEdit: "Edit Kontak",
    tab: "kontak",
    fields: [
      { key: "name", label: "Nama", maxLength: 50 },
      { key: "url", label: "Link", maxLength: 300, url: true },
    ],
    load: async (id) => {
      const found = await contacts.get(id);
      return found && { name: found.name, url: found.url };
    },
    create: async (v) => {
      await contacts.add({ name: v.name, url: v.url });
    },
    update: async (id, v) => {
      await contacts.update(id, { name: v.name, url: v.url });
    },
  },

  // NOT in the design: the three forms below follow the pattern of the others.
  alamat: {
    titleEdit: "Edit Lokasi",
    tab: "lokasi",
    fields: [{ key: "address", label: "Lokasi", maxLength: 255 }],
    load: async () => {
      const found = await locationInfo.get();
      return { address: found.address };
    },
    update: async (_id, v) => {
      await locationInfo.update({ address: v.address });
    },
  },

  maps: {
    titleEdit: "Edit Maps",
    tab: "lokasi",
    fields: [{ key: "mapsUrl", label: "Maps", maxLength: 500, url: true }],
    load: async () => {
      const found = await locationInfo.get();
      return { mapsUrl: found.mapsUrl };
    },
    update: async (_id, v) => {
      await locationInfo.update({ mapsUrl: v.mapsUrl });
    },
  },

  setempat: {
    titleAdd: "Tambah Fasilitas Setempat",
    titleEdit: "Edit Fasilitas Setempat",
    tab: "lokasi",
    fields: [
      { key: "name", label: "Fasilitas Setempat", maxLength: 100 },
      { key: "distance", label: "Jarak", maxLength: 30 },
    ],
    load: async (id) => {
      const found = await nearbyPlaces.get(id);
      return found && { name: found.name, distance: found.distance };
    },
    create: async (v) => {
      await nearbyPlaces.add({ name: v.name, distance: v.distance });
    },
    update: async (id, v) => {
      await nearbyPlaces.update(id, { name: v.name, distance: v.distance });
    },
  },
} satisfies Record<string, FormDef>;

export type EntryKind = keyof typeof ENTRY_FORMS;

export function isEntryKind(value: string): value is EntryKind {
  return Object.prototype.hasOwnProperty.call(ENTRY_FORMS, value);
}