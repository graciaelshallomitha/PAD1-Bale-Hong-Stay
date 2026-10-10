"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import AdminSidebar from "@/components/admin/layout/AdminSidebar";
import LogoutDialog from "@/components/admin/logout/LogoutDialog";
import { logout } from "@/lib/auth/auth";

export default function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function openLogoutDialog() {
    setIsOpen(false); // close the mobile drawer first, if it is open
    setIsLogoutOpen(true);
  }

  async function handleConfirmLogout() {
    setIsLoggingOut(true);

    try {
      await logout(); // TODO: real API call later; handle failure (show an error) then
      router.replace("/admin/login");
    } finally {
      setIsLoggingOut(false);
    }
  }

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
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-[var(--sidebar-width)] lg:block">
        <AdminSidebar onLogoutClick={openLogoutDialog} />
      </aside>

      {/* Mobile/tablet drawer (< lg) */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex justify-end lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="admin-drawer"
            className="relative h-full w-[280px] max-w-[85vw]"
          >
            <AdminSidebar
              onNavigate={() => setIsOpen(false)}
              onLogoutClick={openLogoutDialog}
            />
          </aside>
        </div>
      )}

      <div className="lg:pr-[var(--sidebar-width)]">
        {/* Mobile-only bar that holds the menu button. The page title now
            lives in each page's <PageHeader>. */}
        <div className="sticky top-0 z-20 flex h-14 items-center justify-end bg-cream px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Buka menu"
            aria-expanded={isOpen}
            aria-controls="admin-drawer"
            className="flex size-11 items-center justify-center rounded-lg text-forest hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <main>{children}</main>
      </div>

      <LogoutDialog
        open={isLogoutOpen}
        isLoading={isLoggingOut}
        onClose={() => setIsLogoutOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}