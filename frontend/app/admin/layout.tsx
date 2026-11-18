import type { ReactNode } from "react";
import AdminAuthGuard from "@/components/admin/auth/AdminAuthGuard";

// Membungkus SEMUA halaman /admin/* (panel, form layar penuh, dan login).
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <AdminAuthGuard>{children}</AdminAuthGuard>;
} 