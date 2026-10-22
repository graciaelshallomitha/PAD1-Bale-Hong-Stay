export type GalleryCategory = "rooms" | "facilities" | "views" | "visitors";

export type GalleryImage = {
  id: number;
  src: string | null; // null = kotak abu-abu seperti desain
  alt: string;
  category: GalleryCategory;
  width: number; // idealnya dihitung BE saat upload
  height: number;
};

const categories: GalleryCategory[] = ["rooms", "facilities", "views", "visitors"];

// campuran landscape dan portrait
const sizes = [
  [1600, 1067], [900, 1200], [1600, 1067], [1500, 1000], [900, 1200],
  [1600, 900], [1200, 1200], [1600, 1067], [900, 1200], [1500, 1000],
  [1600, 1067], [1200, 900],
];

export const galleryImages: GalleryImage[] = Array.from({ length: 30 }, (_, i) => {
  const [width, height] = sizes[i % sizes.length];
  return {
    id: i + 1,
    src: null,
    alt: `Foto galeri Bale Hong ${i + 1}`,
    category: categories[i % categories.length],
    width,
    height,
  };
});

export const galleryFilters: { label: string; value: GalleryCategory | "all" }[] = [
  { label: "See All", value: "all" },
  { label: "Rooms", value: "rooms" },
  { label: "Facilities", value: "facilities" },
  { label: "Views", value: "views" },
  { label: "Visitors", value: "visitors" },
]; 