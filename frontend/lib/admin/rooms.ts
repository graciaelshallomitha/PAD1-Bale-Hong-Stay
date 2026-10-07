// ============================================================================
// DUMMY DATA + FAKE API.
// No Laravel API contract exists yet: field names, the two functions and the
// "everything is a string" form values are placeholders. When the contract is
// ready, convert strings <-> numbers here (the API boundary) and replace the
// fake functions; the components should not need to change.
// ============================================================================

export type RoomStatus = "available" | "unavailable";

export type Facility = { id: string; label: string };

// `file` exists only for images picked in this session (not uploaded yet).
export type RoomImage = { id: string; url: string | null; file?: File };

export type Room = {
  id: string;
  isNew?: boolean; // true until the first successful save
  name: string;
  bedType: string;
  capacity: string;
  pricePerDay: string;
  pricePerWeek: string;
  pricePerMonth: string;
  status: RoomStatus;
  facilities: Facility[];
  images: RoomImage[];
};

export type FieldKey =
  | "name"
  | "bedType"
  | "capacity"
  | "pricePerDay"
  | "pricePerWeek"
  | "pricePerMonth";

export type FieldErrors = Partial<Record<FieldKey, string>>;

const DEFAULT_FACILITIES = [
  "Lemari",
  "Meja Belajar",
  "Closet Duduk",
  "Shower",
  "Alat Kebersihan",
  "Cermin",
];

function makeRoom(n: number, bedType: string, capacity: string, day: string): Room {
  return {
    id: `room-${n}`,
    name: `Rooms ${n}`,
    bedType,
    capacity,
    pricePerDay: day,
    pricePerWeek: String(Number(day) * 6),
    pricePerMonth: String(Number(day) * 20),
    status: "available",
    facilities: DEFAULT_FACILITIES.map((label, i) => ({ id: `room-${n}-f${i}`, label })),
    images: [0, 1, 2].map((i) => ({ id: `room-${n}-img${i}`, url: null })),
  };
}

let rooms: Room[] = [
  makeRoom(1, "Queen Bed", "2", "150000"),
  makeRoom(2, "Single Bed", "1", "100000"),
  makeRoom(3, "King Bed", "3", "250000"),
];

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getRooms(): Promise<Room[]> {
  await delay();
  return structuredClone(rooms);
}

export async function saveRoom(room: Room): Promise<Room> {
  await delay();

  // TODO(API): new rooms will get their real id from Laravel; images with a
  // `file` must be uploaded (multipart/form-data) and replaced by server URLs.
  const saved: Room = { ...room, isNew: false };
  const exists = rooms.some((r) => r.id === saved.id);

  rooms = exists
    ? rooms.map((r) => (r.id === saved.id ? saved : r))
    : [...rooms, saved];

  return saved;
}

export function createEmptyRoom(): Room {
  return {
    id: `new-${crypto.randomUUID()}`,
    isNew: true,
    name: "",
    bedType: "",
    capacity: "",
    pricePerDay: "",
    pricePerWeek: "",
    pricePerMonth: "",
    status: "available",
    facilities: [],
    images: [],
  };
}

// Client-side validation is only for UX; Laravel must validate again.
export function validateRoom(room: Room): FieldErrors {
  const errors: FieldErrors = {};

  if (!room.name.trim()) errors.name = "Nama kamar wajib diisi.";
  if (!room.bedType.trim()) errors.bedType = "Jenis kasur wajib diisi.";
  if (!room.capacity || Number(room.capacity) < 1) {
    errors.capacity = "Kapasitas minimal 1 orang.";
  }

  for (const key of ["pricePerDay", "pricePerWeek", "pricePerMonth"] as const) {
    if (!room[key] || Number(room[key]) <= 0) {
      errors[key] = "Harga harus lebih dari 0.";
    }
  }

  return errors;
}