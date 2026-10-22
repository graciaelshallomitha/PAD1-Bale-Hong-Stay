// lib/data/format.ts
// Hasil: "Rp300.000" (sesuai desain). Prefix manual karena Intl style:"currency" menghasilkan "Rp 300.000" (dengan spasi).
export const formatRupiah = (n: number) => `Rp${new Intl.NumberFormat("id-ID").format(n)}`;

export const whatsappWithMessage = (href: string, message: string) =>
  `${href}?text=${encodeURIComponent(message)}`;

/**
 * URL embed Google Maps TANPA API key, langsung zoom ke tempat yang dicari.
 * z=17 → level jalan/bangunan (makin besar makin dekat). Catatan: ini bentuk URL tidak resmi;
 * untuk produksi, ambil src dari Google Maps → Share → Embed a map, lalu simpan di admin.
 */
export const buildMapEmbedUrl = (query: string, zoom = 17) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`; 