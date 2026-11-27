"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/api/token";

const LOGIN_PATH = "/admin/login";

// "unknown" = belum bisa membaca localStorage (render di server / hidrasi pertama).
// Penjaga TIDAK boleh mengambil keputusan saat "unknown"; kalau tidak, muat ulang halaman
// selalu terlempar ke login walau token tersimpan (snapshot server dibaca sebagai "tanpa token").
type AuthState = "unknown" | "authed" | "anon";

// Token berubah di tab lain (mis. logout di tab kedua) memicu event "storage".
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

/**
 * Penjaga semua halaman /admin/* (kecuali halaman login).
 * Tanpa token tersimpan, pengunjung diarahkan ke login dan isi halaman admin
 * TIDAK dirender sama sekali.
 *
 * Ini penjaga untuk kenyamanan dan kerapian, BUKAN pengaman data: data tetap
 * dilindungi oleh backend, yang menolak (401) setiap permintaan admin tanpa
 * token yang sah. Keabsahan token diperiksa satu kali ke /admin/me saat panel dibuka. Penjaga di sisi server (middleware/proxy) bisa ditambahkan
 * nanti; versi ini bekerja di semua versi Next.js.
 */
export default function AdminAuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === LOGIN_PATH;

  // Snapshot server = "unknown": halaman terlindungi tidak pernah dirender di server.
  const authState = useSyncExternalStore<AuthState>(
    subscribe,
    () => (getToken() !== null ? "authed" : "anon"),
    () => "unknown",
  );

  // Hanya "anon" (sudah terbaca di browser dan memang tanpa token) yang diarahkan ke login.
  useEffect(() => {
    if (!isLoginPage && authState === "anon") router.replace(LOGIN_PATH);
  }, [isLoginPage, authState, router]);

  // Token yang tersimpan belum tentu masih sah (dicabut / kedaluwarsa di server).
  // Satu pemeriksaan ke /admin/me per kunjungan: bila 401, apiFetch menghapus token dan
  // mengarahkan ke login. Kegagalan lain (mis. jaringan putus) diabaikan agar panel tetap terbuka.
  useEffect(() => {
    if (isLoginPage || authState !== "authed") return;
    apiFetch<unknown>("/admin/me", { auth: true }).catch(() => undefined);
  }, [isLoginPage, authState]);

  if (!isLoginPage && authState !== "authed") return null;

  return <>{children}</>;
}