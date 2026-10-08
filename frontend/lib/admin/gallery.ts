// ============================================================================
// DUMMY DATA + FAKE API.
// No Laravel API contract exists yet. Field names, categories and the functions
// below are placeholders. Keep `width` and `height` in the real contract: the
// layout needs each image's aspect ratio BEFORE the image has loaded.
// ============================================================================

export type GalleryCategory = "room" | "facility" | "ambience" | "visitor";

export const GALLERY_CATEGORIES: { value: GalleryCategory; label: string }[] = [
  { value: "room", label: "Gambar Kamar" },
  { value: "facility", label: "Gambar Fasilitas" },
  { value: "ambience", label: "Gambar Suasana" },
  { value: "visitor", label: "Gambar Pengunjung" },
];

export type GalleryImage = {
  id: string;
  url: string | null; // null = gray placeholder (dummy data has no real pictures)
  width: number; // pixels
  height: number; // pixels
  category: GalleryCategory;
};

// Newest first. A deliberate mix of landscape, portrait, square and panorama.
let images: GalleryImage[] = [
  { id: "g-9", url: null, width: 1600, height: 1000, category: "room" },
  { id: "g-8", url: null, width: 1600, height: 1000, category: "facility" },
  { id: "g-7", url: null, width: 1600, height: 1000, category: "ambience" },
  { id: "g-6", url: null, width: 1000, height: 1300, category: "room" },
  { id: "g-5", url: null, width: 1000, height: 1300, category: "visitor" },
  { id: "g-4", url: null, width: 1600, height: 1000, category: "facility" },
  { id: "g-3", url: null, width: 1200, height: 1200, category: "ambience" },
  { id: "g-2", url: null, width: 2400, height: 1000, category: "ambience" },
  { id: "g-1", url: null, width: 1000, height: 1400, category: "visitor" },
];

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getGalleryImages(): Promise<GalleryImage[]> {
  await delay();
  return images.map((image) => ({ ...image }));
}

export async function getGalleryImage(id: string): Promise<GalleryImage | null> {
  await delay(200);
  const found = images.find((image) => image.id === id);
  return found ? { ...found } : null;
}

type NewImageInput = { file: File; category: GalleryCategory; width: number; height: number };

export async function addGalleryImage(input: NewImageInput): Promise<GalleryImage> {
  await delay();

  // TODO(API): upload `file` (multipart/form-data); the server returns the real
  // id and url. This dummy keeps a browser-only object URL until the page reloads.
  const created: GalleryImage = {
    id: `g-${crypto.randomUUID()}`,
    url: URL.createObjectURL(input.file),
    width: input.width,
    height: input.height,
    category: input.category,
  };

  images = [created, ...images];
  return { ...created };
}

type UpdateImageInput = {
  category: GalleryCategory;
  file?: File; // only when the admin picked a replacement picture
  width?: number;
  height?: number;
};

export async function updateGalleryImage(
  id: string,
  input: UpdateImageInput,
): Promise<GalleryImage> {
  await delay();

  const current = images.find((image) => image.id === id);
  if (!current) throw new Error("Gambar tidak ditemukan.");

  const updated: GalleryImage = {
    ...current,
    category: input.category,
    ...(input.file && input.width && input.height
      ? { url: URL.createObjectURL(input.file), width: input.width, height: input.height }
      : {}),
  };

  images = images.map((image) => (image.id === id ? updated : image));
  return { ...updated };
}

export async function deleteGalleryImage(id: string): Promise<void> {
  await delay();
  images = images.filter((image) => image.id !== id);
}