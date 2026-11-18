"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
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
 * token yang sah. Penjaga di sisi server (middleware/proxy) bisa ditambahkan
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

  if (!isLoginPage && !hasToken) return null;

  return <>{children}</>;
}