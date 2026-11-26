import { getProfile } from "@/lib/api/profile";
import type { ProfilBrandDto } from "@/lib/api/dto";
import { aboutData, BOOKING_WHATSAPP_NUMBER } from "@/lib/data/about";
import { contact, hero } from "@/lib/data/public";
import { bookingWhatsappNumber, buildAboutData, buildContact, mergeHero, tiktokHandle, tiktokVideoId } from "@/lib/data/siteProfile";

/**
 * Profil brand untuk halaman publik (dipanggil dari Server Component).
 * Bila API gagal, mengembalikan null dan semua halaman memakai data statis
 * sebagai cadangan; kesalahannya dicatat di log server.
 * (Beberapa pemanggilan dalam satu render memakai satu permintaan yang sama.)
 */
async function getSiteProfile(): Promise<ProfilBrandDto | null> {
  try {
    return await getProfile();
  } catch (error) {
    console.error("[profil] gagal mengambil profil brand dari API:", error);
    return null;
  }
}

export async function getHero() {
  return mergeHero(hero, await getSiteProfile());
}

export async function getContact() {
  return buildContact(contact, await getSiteProfile());
}

export async function getAboutData() {
  return buildAboutData(aboutData, await getSiteProfile());
}

export async function getBookingWhatsapp(): Promise<string> {
  return bookingWhatsappNumber(await getSiteProfile(), BOOKING_WHATSAPP_NUMBER);
}

/**
 * Konten TikTok untuk section Social Media di Home (Kelola Konten).
 * - videoIds: dari tiga link video yang ditempel admin (video_1..3), urutannya dipertahankan.
 *   ID diekstrak di sini dengan aturan ketat, BUKAN memakai tiktok_video_ids dari BE: BE
 *   mengembalikan teks mentah bila link tidak berisi ID, dan menggeser posisi slot yang kosong.
 * - profileUrl: tautan profil dari kolom TikTok di Kelola Informasi (tanpa akun cadangan,
 *   supaya tidak menautkan ke akun yang belum tentu ada). null bila belum diisi.
 */
export async function getTikTokContent(): Promise<{ videoIds: string[]; profileUrl: string | null }> {
  const profile = await getSiteProfile();
  const ids = [profile?.video_1, profile?.video_2, profile?.video_3]
    .map(tiktokVideoId)
    .filter((id): id is string => id !== null);
  const handle = tiktokHandle(profile?.tiktok);
  return {
    videoIds: [...new Set(ids)], // video yang sama di dua slot hanya tampil sekali
    profileUrl: handle ? `https://www.tiktok.com/@${handle}` : null,
  };
} 