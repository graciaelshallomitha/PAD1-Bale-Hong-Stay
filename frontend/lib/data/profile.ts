import { getProfile } from "@/lib/api/profile";
import type { ProfilBrandDto } from "@/lib/api/dto";
import { aboutData, BOOKING_WHATSAPP_NUMBER } from "@/lib/data/about";
import { contact, hero } from "@/lib/data/public";
import { bookingWhatsappNumber, buildAboutData, buildContact, mergeHero } from "@/lib/data/siteProfile";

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