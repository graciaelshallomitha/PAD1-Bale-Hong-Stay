// Fungsi murni untuk mengubah profil brand dari API menjadi data halaman publik.
// Aturannya: nilai dari admin dipakai bila terisi, bila kosong dipakai data statis
// (supaya halaman tidak pernah kosong atau menampilkan tautan buatan).
import { resolveAssetUrl, safeHttpUrl } from "@/lib/api/assets";
import type { ProfilBrandDto } from "@/lib/api/dto";
import type { aboutData } from "@/lib/data/about";

type AboutData = typeof aboutData;

const digitsOnly = (value: string) => value.replace(/\D/g, "");

// Nomor lokal Indonesia "0882..." diubah ke format internasional "62882..." (syarat wa.me).
export function normalizePhone(raw: string | null | undefined): string {
  const digits = digitsOnly(raw ?? "");
  if (!digits) return "";
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

export function whatsappUrl(noTelp: string | null | undefined): string {
  const number = normalizePhone(noTelp);
  return number ? `https://wa.me/${number}` : "";
}

// Tampilan nomor untuk pengunjung: 62882... -> 0882...
export function phoneLabel(noTelp: string | null | undefined): string {
  const number = normalizePhone(noTelp);
  return number.startsWith("62") ? `0${number.slice(2)}` : number;
}

/**
 * Mengambil nomor dari tautan WhatsApp (https://wa.me/62... atau
 * https://api.whatsapp.com/send?phone=62...). null bila bukan tautan WhatsApp yang dikenal.
 */
export function extractWhatsAppNumber(link: string): string | null {
  try {
    const url = new URL(link);
    const host = url.hostname.replace(/^www\./, "");
    let digits = "";

    if (host === "wa.me") digits = digitsOnly(url.pathname);
    else if (host.endsWith("whatsapp.com")) digits = digitsOnly(url.searchParams.get("phone") ?? "");
    else return null;

    const number = normalizePhone(digits);
    return number.length >= 8 && number.length <= 20 ? number : null;
  } catch {
    return null;
  }
}

/** https://www.instagram.com/balehong.stay/ -> "@balehong.stay" */
export function handleFromUrl(link: string): string {
  try {
    const segment = new URL(link).pathname.split("/").find(Boolean) ?? "";
    const name = segment.replace(/^@/, "");
    return name ? `@${name}` : link;
  } catch {
    return link;
  }
}

/**
 * Username TikTok dari tautan profil: https://www.tiktok.com/@balehong.stay -> "balehong.stay".
 * null bila bukan tautan profil TikTok (mis. tautan pendek vm.tiktok.com, atau teks bebas).
 * Username dicek ketat karena nilainya dipakai membangun elemen embed: hanya huruf, angka,
 * titik, dan garis bawah (aturan username TikTok) yang lolos.
 */
export function tiktokHandle(link: string | null | undefined): string | null {
  try {
    const url = new URL((link ?? "").trim());
    const host = url.hostname.replace(/^www\./, "");
    if (host !== "tiktok.com") return null;
    const segment = url.pathname.split("/").find((part) => part.startsWith("@"));
    const name = segment?.slice(1) ?? "";
    return /^[A-Za-z0-9._]{2,24}$/.test(name) ? name : null;
  } catch {
    return null;
  }
}

/**
 * ID video dari tautan video TikTok lengkap:
 *   https://www.tiktok.com/@akun/video/7123456789012345678  ->  "7123456789012345678"
 * null bila bukan tautan video TikTok. Tautan pendek (vm.tiktok.com/xxxx) memang tidak berisi
 * ID: ID-nya baru diketahui setelah tautan dibuka dan dialihkan, sesuatu yang tidak bisa
 * dilakukan di sini. Admin diminta menyalin tautan lengkap dari bilah alamat browser.
 * ID dicek ketat (hanya angka) karena nilainya dipakai menyusun src iframe.
 */
export function tiktokVideoId(link: string | null | undefined): string | null {
  try {
    const url = new URL((link ?? "").trim());
    const host = url.hostname.replace(/^www\./, "");
    if (host !== "tiktok.com" && !host.endsWith(".tiktok.com")) return null;
    const match = url.pathname.match(/\/video\/(\d{15,25})(?:\/|$)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

const filled = (value: string | null | undefined) => (value ?? "").trim();

// Link dari admin yang menjadi href: hanya http/https yang lolos ("javascript:..." dan
// teks bebas dianggap belum diisi). Nilai asli dikembalikan apa adanya, tanpa normalisasi.
const cleanLink = (value: string | null | undefined) => (safeHttpUrl(value) ? filled(value) : "");

// ---- Gambar section (Home dan About) -------------------------------------
// BE selalu mengisi hero_image / cerita_image dengan path bawaan (placeholder) sebelum admin
// mengunggah gambar sendiri. Path bawaan itu BUKAN gambar sungguhan, jadi dianggap "belum ada"
// dan halaman memakai gambar statis (public/images) sebagai cadangan.
const DEFAULT_PROFILE_IMAGES = ["profil/home-default.png", "profil/about-default.png"];

const isDefaultProfileImage = (value: string) => DEFAULT_PROFILE_IMAGES.some((name) => value.endsWith(name));

/**
 * URL gambar unggahan admin yang siap dipakai di <Image>, atau null bila admin belum
 * mengunggah gambar (path bawaan, kosong, atau URL tidak aman).
 */
export function uploadedProfileImage(
  path: string | null | undefined,
  url: string | null | undefined,
): string | null {
  const storedPath = filled(path);
  const storedUrl = filled(url);
  if (storedPath && isDefaultProfileImage(storedPath)) return null;
  if (storedUrl && isDefaultProfileImage(storedUrl)) return null;
  return resolveAssetUrl(storedUrl);
}

// ---- Home ---------------------------------------------------------------
export function mergeHero<T extends { title: string; description: string; image?: string }>(
  base: T,
  profile: ProfilBrandDto | null,
): T {
  const image = uploadedProfileImage(profile?.hero_image, profile?.hero_image_url);

  return {
    ...base,
    title: filled(profile?.hero_title) || base.title,
    description: filled(profile?.hero_description) || base.description,
    ...(image ? { image } : {}),
  };
}

// ---- Footer -------------------------------------------------------------
type Social = { label: string; href: string };
export type ContactData = { address: string; instagram: Social; tiktok: Social; whatsapp: Social };

export function buildContact<C extends ContactData>(base: C, profile: ProfilBrandDto | null): C {
  const instagram = cleanLink(profile?.instagram);
  const tiktok = cleanLink(profile?.tiktok);
  const wa = whatsappUrl(profile?.no_telp);

  return {
    ...base,
    address: filled(profile?.alamat) || base.address,
    instagram: instagram ? { label: handleFromUrl(instagram), href: instagram } : base.instagram,
    tiktok: tiktok ? { label: handleFromUrl(tiktok), href: tiktok } : base.tiktok,
    whatsapp: wa ? { label: phoneLabel(profile?.no_telp), href: wa } : base.whatsapp,
  };
}

// ---- About --------------------------------------------------------------
export function buildAboutData(base: AboutData, profile: ProfilBrandDto | null): AboutData {
  const storyTitle = filled(profile?.cerita_title);
  const storyText = filled(profile?.cerita_description);
  const storyImage = uploadedProfileImage(profile?.cerita_image, profile?.cerita_image_url);
  const vision = filled(profile?.visi).replace(/^[“"]+|[”"]+$/g, "");

  const instagram = cleanLink(profile?.instagram);
  const tiktok = cleanLink(profile?.tiktok);
  const wa = whatsappUrl(profile?.no_telp);

  const items = base.contact.items.map((item) => {
    if (item.id === "whatsapp" && wa) return { ...item, href: wa, label: phoneLabel(profile?.no_telp) };
    if (item.id === "instagram" && instagram) return { ...item, href: instagram, label: handleFromUrl(instagram) };
    if (item.id === "tiktok" && tiktok) return { ...item, href: tiktok, label: handleFromUrl(tiktok) };
    return item;
  });

  return {
    ...base,
    story: {
      ...base.story,
      // Desain: baris 1 tetap "Bale Hong", baris 2 = judul dari admin.
      titleLines: storyTitle ? [base.story.titleLines[0], storyTitle] : base.story.titleLines,
      description: storyText || base.story.description,
      image: storyImage ?? base.story.image,
    },
    vision: {
      ...base.vision,
      quote: vision ? `“${vision}”` : base.vision.quote,
    },
    contact: { ...base.contact, items },
  };
}

// ---- Booking ------------------------------------------------------------
export function bookingWhatsappNumber(profile: ProfilBrandDto | null, fallback: string): string {
  return normalizePhone(profile?.no_telp) || fallback;
}