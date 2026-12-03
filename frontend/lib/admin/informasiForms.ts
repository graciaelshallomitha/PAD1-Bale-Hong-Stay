// Describes every "edit / add" form of Kelola Informasi as DATA, so a single
// generic component (InfoEntryForm) can render all of them.
// Adding a new form later = adding one entry here + one list in the manager.

import { rules, sections } from "@/lib/admin/informasi";
import type { SectionImage } from "@/lib/admin/informasi";
import type { InfoTabKey } from "@/lib/admin/informasiTabs";

export type Values = Record<string, string>;

export type FieldDef = {
  key: string;
  label: string;
  maxLength: number;
  multiline?: boolean;
  url?: boolean; // must be a http(s) link
  readOnly?: boolean; // ditampilkan tetapi tidak bisa diubah (BE tidak menyimpannya)
  // Keterangan di bawah kolom. Boleh berupa fungsi dari id data yang diedit
  // (mis. Section Home, About, dan Our Vision punya keterangan berbeda).
  hint?: string | ((id: string | undefined) => string | undefined);
  // Kolom disembunyikan (tidak ditampilkan dan tidak divalidasi) untuk id tertentu.
  hiddenFor?: (id: string | undefined) => boolean;
};

// Kolom gambar opsional pada form edit (hanya untuk id yang tercantum di `ids`).
export type ImageFieldDef = { label: string; ids: readonly string[] };

export type EntryExtras = { image?: File | null };

export type FormDef = {
  titleAdd?: string; // undefined = this form cannot be used for adding
  titleEdit: string;
  tab: InfoTabKey; // where "Batalkan" / a successful save goes back to
  fields: FieldDef[];
  image?: ImageFieldDef;
  load: (id: string) => Promise<Values | null>;
  loadImage?: (id: string) => Promise<SectionImage | null>;
  create?: (values: Values) => Promise<void>;
  update: (id: string, values: Values, extras?: EntryExtras) => Promise<void>;
};

const SECTION_TITLE_HINT: Record<string, string> = {
  home: "Tampil sebagai judul besar di bagian atas halaman Home.",
  about: "Tampil sebagai baris kedua judul halaman About; baris pertama tetap “Bale Hong”.",
  vision: "Tampil sebagai kutipan visi di halaman About (tanda kutip ditambahkan otomatis).",
};

const SECTION_DESCRIPTION_HINT: Record<string, string> = {
  home: "Tampil di bawah judul pada halaman Home.",
  about: "Tampil sebagai cerita Bale Hong pada halaman About.",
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
      // Nama section tetap di BE (Home / About / Our Vision): hanya tampil, tidak bisa diubah.
      { key: "name", label: "Nama Section", maxLength: 100, readOnly: true },
      { key: "title", label: "Judul", maxLength: 150, hint: (id) => (id ? SECTION_TITLE_HINT[id] : undefined) },
      {
        key: "description",
        label: "Deskripsi",
        maxLength: 1000,
        multiline: true,
        hint: (id) => (id ? SECTION_DESCRIPTION_HINT[id] : undefined),
        // Our Vision hanya memakai Judul (kutipan visi); deskripsi/misi tidak ditampilkan di website.
        hiddenFor: (id) => id === "vision",
      },
    ],
    // Gambar hanya untuk Home dan About (Our Vision tanpa gambar).
    image: { label: "Gambar", ids: ["home", "about"] },
    load: async (id) => {
      const found = await sections.get(id);
      return found && { name: found.name, title: found.title, description: found.description };
    },
    loadImage: async (id) => (await sections.get(id))?.image ?? null,
    update: async (id, v, extras) => {
      // Our Vision: kirim Judul saja, sehingga isi misi lama di database tidak tertimpa.
      const input = id === "vision" ? { title: v.title } : { title: v.title, description: v.description };
      await sections.updateWithImage(id, input, extras?.image ?? null);
    },
  },

  // NOT in the design: same pattern as the other forms (and as the FAQ form).
  peraturan: {
    titleAdd: "Tambah Peraturan",
    titleEdit: "Edit Peraturan",
    tab: "peraturan",
    fields: [
      { key: "title", label: "Peraturan", maxLength: 150, hint: "Judul singkat peraturan, mis. Jam Bertamu." },
      {
        key: "description",
        label: "Deskripsi",
        maxLength: 1000,
        multiline: true,
        hint: "Penjelasan peraturan. Tampil pada daftar peraturan di halaman detail kamar.",
      },
    ],
    load: async (id) => {
      const found = await rules.get(id);
      return found && { title: found.title, description: found.description };
    },
    create: async (v) => {
      await rules.add({ title: v.title, description: v.description });
    },
    update: async (id, v) => {
      await rules.update(id, { title: v.title, description: v.description });
    },
  },
} satisfies Record<string, FormDef>;

export type EntryKind = keyof typeof ENTRY_FORMS;

export function isEntryKind(value: string): value is EntryKind {
  return Object.prototype.hasOwnProperty.call(ENTRY_FORMS, value);
}