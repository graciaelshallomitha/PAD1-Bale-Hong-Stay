"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { getToken } from "@/lib/api/token";

const LOGIN_PATH = "/admin/login";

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

  // Snapshot server = false: halaman terlindungi tidak pernah dirender di server.
  const hasToken = useSyncExternalStore(
    subscribe,
    () => getToken() !== null,
    () => false,
  );

  useEffect(() => {
    if (!isLoginPage && !hasToken) router.replace(LOGIN_PATH);
  }, [isLoginPage, hasToken, router]);

  // Token yang tersimpan belum tentu masih sah (dicabut / kedaluwarsa di server).
  // Satu pemeriksaan ke /admin/me per kunjungan: bila 401, apiFetch menghapus token dan
  // mengarahkan ke login. Kegagalan lain (mis. jaringan putus) diabaikan agar panel tetap terbuka.
  useEffect(() => {
    if (isLoginPage || !hasToken) return;
    apiFetch<unknown>("/admin/me", { auth: true }).catch(() => undefined);
  }, [isLoginPage, hasToken]);

  if (!isLoginPage && !hasToken) return null;

  return <>{children}</>;
}