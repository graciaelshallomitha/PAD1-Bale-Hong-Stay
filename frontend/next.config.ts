import type { NextConfig } from "next";

// Gambar dari BE (galeri dan kamar) dibuka lewat next/image, dan Next hanya mau memuat
// gambar dari host yang didaftarkan. Hostnya diambil dari NEXT_PUBLIC_API_URL yang sama
// dengan lib/api/config.ts, jadi tidak perlu diubah saat pindah ke server produksi.
const apiUrl = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://127.0.0.1:8000/api").replace(/\/+$/, "");
const api = new URL(apiUrl.replace(/\/api$/, ""));

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: api.protocol === "https:" ? "https" : "http",
        hostname: api.hostname,
        port: api.port, // "" bila port bawaan (80 / 443)
        pathname: "/storage/**",
      },
    ],
    // Hanya bila saat uji lokal muncul error "resolved to private ip" (Next versi baru memblokir
    // IP lokal untuk optimasi gambar), tambahkan baris ini KHUSUS development:
    // dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
};

export default nextConfig;