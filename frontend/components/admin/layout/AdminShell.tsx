"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import AdminSidebar from "@/components/admin/layout/AdminSidebar";
import { ADMIN_NAV } from "@/lib/admin/navigation";

function getTitle(pathname: string) {
  if (pathname === "/admin/dashboard") return "Dashboard Admin";
  return ADMIN_NAV.find((item) => pathname.startsWith(item.href))?.label ?? "Admin";
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Close the mobile drawer with the Escape key.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <div className="min-h-dvh bg-cream">
      {/* Desktop sidebar (>= lg) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[275px] lg:block">
        <AdminSidebar />
      </aside>

      {/* Mobile/tablet drawer (< lg) */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="admin-drawer"
            className="relative h-full w-[280px] max-w-[85vw]"
          >
            <AdminSidebar onNavigate={() => setIsOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-[275px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center gap-3 border-b-2 border-[#BDBDBD] bg-cream px-4 sm:px-8 lg:px-[60px]">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Buka menu"
            aria-expanded={isOpen}
            aria-controls="admin-drawer"
            className="flex size-11 items-center justify-center rounded-lg text-forest hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest lg:hidden"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>

          <p className="truncate font-heading text-[28px] italic text-gold-text sm:text-[36px]">
            {getTitle(pathname)}
          </p>
        </header>

        <main className="px-4 py-8 sm:px-8 lg:px-[60px]">{children}</main>
      </div>
    </div>
  );
} 