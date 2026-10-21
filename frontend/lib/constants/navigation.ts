// Dipakai Navbar & Footer supaya link tidak ditulis dua kali (DRY)
export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Rooms", href: "/rooms" },
  { label: "Review", href: "/review" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "FAQ", href: "/faq" },
] as const;

export const ROUTES = {
  booking: "/booking",
  rooms: "/rooms",
  addReview: "/review/tambah",
} as const; 