// ============================================================================
// Kelola Konten: tiga link video TikTok yang tampil di section Social Media (Home).
// Disimpan di profil brand (kolom video_1, video_2, video_3):
//   GET /api/profil-brand           -> baca
//   PUT /api/admin/profil-brand     -> simpan (cukup kolom yang dikirim)
// ============================================================================
import { getProfile, updateProfile } from "@/lib/api/profile";
import type { ProfilBrandDto } from "@/lib/api/dto";
import type { ProfilePatch } from "@/lib/api/profile";
import { tiktokVideoId } from "@/lib/data/siteProfile";

export type ContentSlot = { id: "video_1" | "video_2" | "video_3"; label: string; url: string };

const SLOTS = [
  { id: "video_1", label: "Konten 1" },
  { id: "video_2", label: "Konten 2" },
  { id: "video_3", label: "Konten 3" },
] as const;

export const MAX_CONTENT_URL_LENGTH = 500; // sama dengan batas kolom di BE (max:500)

const toSlots = (profile: ProfilBrandDto | null): ContentSlot[] =>
  SLOTS.map((slot) => ({ ...slot, url: profile?.[slot.id] ?? "" }));

/**
 * Pesan error untuk satu link, atau null bila boleh disimpan. Kosong = slot dikosongkan.
 * Hanya untuk UX: tampilan publik memeriksa ulang dan mengabaikan link yang tidak valid.
 */
export function contentLinkError(raw: string): string | null {
  const url = raw.trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) return "Link harus diawali http:// atau https://.";
  if (!tiktokVideoId(url)) {
    return "Gunakan link video TikTok lengkap, mis. https://www.tiktok.com/@akun/video/1234567890123456789. Link pendek (vm.tiktok.com) tidak dapat dipakai.";
  }
  return null;
}

export const contentLinks = {
  async list(): Promise<ContentSlot[]> {
    return toSlots(await getProfile());
  },

  // Selalu mengirim ketiga kolom, supaya slot yang dikosongkan admin benar-benar terhapus.
  async saveAll(next: ContentSlot[]): Promise<ContentSlot[]> {
    const patch: ProfilePatch = {};
    for (const slot of SLOTS) {
      const found = next.find((item) => item.id === slot.id);
      patch[slot.id] = found ? found.url.trim() : "";
    }
    return toSlots(await updateProfile(patch));
  },
};