// lib/data/rooms.ts
// ⚠️ DUMMY DATA. Nanti diganti fetch ke Laravel API (endpoint & field BELUM fix).
// PENTING: file ini TIDAK boleh meng-import "@/lib/data/public" (hindari circular import).
import type { RoomDetail, RoomSummary } from "@/lib/types/room";
import { ROOM_FACILITIES } from "@/lib/data/facilities";

const PHOTOS = ["/images/room-1.jpg", "/images/room-2.jpg", "/images/room-3.jpg"];
// 5 foto dummy dimulai dari foto ke-"first" (diputar) supaya tiap kamar tampak berbeda
const gallery = (first: number) =>
  Array.from({ length: 5 }, (_, i) => PHOTOS[(first + i) % PHOTOS.length]);

export const roomDetails: RoomDetail[] = [
  {
    slug: "standard-room",
    name: "Standard Room",
    bedType: "Queen Bed",
    capacity: 2,
    available: true,
    image: "/images/room-1.jpg",
    images: gallery(0),
    prices: { daily: 300000, weekly: 1800000, monthly: 6000000 },
    facilities: [...ROOM_FACILITIES],
    bookingLinks: {
      traveloka: "https://www.traveloka.com/",
      agoda: "https://www.agoda.com/",
      airbnb: "https://www.airbnb.com/",
    },
  },
  {
    slug: "twin-room",
    name: "Twin Room",
    bedType: "Double Single Bed",
    capacity: 2,
    available: true,
    image: "/images/room-2.jpg",
    images: gallery(1),
    prices: { daily: 275000, weekly: 1600000, monthly: 5500000 },
    facilities: [...ROOM_FACILITIES],
    bookingLinks: {
      traveloka: "https://www.traveloka.com/",
      agoda: "https://www.agoda.com/",
      airbnb: "https://www.airbnb.com/",
    },
  },
  {
    slug: "single-room",
    name: "Single Room",
    bedType: "Single Bed",
    capacity: 1,
    available: false,
    image: "/images/room-3.jpg",
    images: gallery(2),
    prices: { daily: 200000, weekly: 1200000, monthly: 4000000 },
    facilities: [...ROOM_FACILITIES],
    bookingLinks: {
      traveloka: "https://www.traveloka.com/",
      agoda: "https://www.agoda.com/",
      airbnb: "https://www.airbnb.com/",
    }, 
  },
];

export const toSummary = ({ slug, name, bedType, capacity, available, image }: RoomDetail): RoomSummary => ({
  slug, name, bedType, capacity, available, image,
});

// Sengaja async: saat diganti fetch(), pemanggil tidak perlu diubah
export async function getRooms(): Promise<RoomSummary[]> {
  return roomDetails.map(toSummary);
}

export async function getRoomBySlug(slug: string): Promise<RoomDetail | null> {
  return roomDetails.find((r) => r.slug === slug) ?? null;
} 