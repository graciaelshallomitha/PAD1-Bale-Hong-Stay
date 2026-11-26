// Single source of truth for admin menus.
// `icon` = file name in public/icons/admin/<icon>.svg
// NOTE: href values are OUR naming, not fixed by the design. Pages other than
// /admin/dashboard do not exist yet, so they will 404 until you build them.

export type AdminNavItem = {
  label: string;
  href: string;
  icon: string;
};

export const ADMIN_NAV: readonly AdminNavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard" },
  { label: "Kelola Review", href: "/admin/review", icon: "review" },
  { label: "Kelola Konten", href: "/admin/konten", icon: "konten" },
  { label: "Kelola Rooms", href: "/admin/rooms", icon: "rooms" },
  { label: "Kelola Gallery", href: "/admin/gallery", icon: "gallery" },
  { label: "Kelola FAQ", href: "/admin/faq", icon: "faq" },
  { label: "Kelola Informasi", href: "/admin/informasi", icon: "informasi" },
];

// Appears on the dashboard only (not in the sidebar, per the design).
export const CHANGE_PASSWORD_ITEM: AdminNavItem = {
  label: "Ganti Password",
  href: "/admin/ganti-password",
  icon: "password",
}; 