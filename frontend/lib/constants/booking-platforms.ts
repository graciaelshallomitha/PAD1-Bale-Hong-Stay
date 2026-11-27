// Link halaman Bale Hong di platform booking. Dipakai di kartu "Cek Harga & Ketersediaan"
// pada detail kamar. Link per kamar dari admin (Kelola Rooms), bila diisi, menggantikan
// link bawaan ini untuk kamar tersebut. Booking.com hanya memakai link bawaan.
export const DEFAULT_BOOKING_LINKS = {
  traveloka: "https://www.traveloka.com/id-id/hotel/indonesia/bale-hong-living-9000008611387",
  agoda: "https://www.agoda.com/bale-hong-living/hotel/yogyakarta-id.html?cid=1844104&ds=hkL820YoknnalrKZ",
  tiketcom: "https://www.tiket.com/id-id/hotel/indonesia/bale-hong-living-syariah-911001794208703658",
  booking: "https://www.booking.com/hotel/id/bale-hong-living.id.html",
} as const;