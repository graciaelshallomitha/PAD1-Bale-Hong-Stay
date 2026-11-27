// ============================================================================
// Kelola Rooms, terhubung ke Laravel:
//   GET    /api/kamar                        -> daftar kamar (publik)
//   GET    /api/kamar/{id}                   -> satu kamar (dibaca ulang setelah simpan)
//   POST   /api/admin/kamar                  -> kamar baru (multipart: field + gambar[])
//   PUT    /api/admin/kamar/{id}             -> ubah field + fasilitas (JSON)
//   POST   /api/admin/kamar/{id}/gambar      -> tambah gambar (multipart)
//   DELETE /api/admin/kamar/{id}/gambar/{g}  -> hapus satu gambar
//   GET    /api/fasilitas, POST /api/admin/fasilitas -> fasilitas per kamar (kategori "Kamar")
//
// Catatan kontrak BE yang memengaruhi urutan langkah di sini:
//   - PUT /admin/kamar/{id} yang menyertakan `gambar` MENGGANTI SEMUA gambar kamar, jadi
//     gambar tidak pernah dikirim lewat PUT; gambar dikelola lewat endpoint /gambar.
//   - Menghapus gambar TERAKHIR kamar membuat BE gagal (kolom kamar.gambar NOT NULL), jadi
//     gambar baru diunggah lebih dulu baru yang lama dihapus, dan form mewajibkan minimal
//     satu gambar.
// Form memakai string untuk semua nilai; konversi ke angka hanya terjadi di sini.
// ============================================================================
import { apiFetch } from "@/lib/api/client";
import { resolveAssetUrl, safeHttpUrl } from "@/lib/api/assets";
import { ROOM_FACILITY_CATEGORY } from "@/lib/api/dto";
import type { ApiEnvelope, FasilitasDto, KamarDto } from "@/lib/api/dto";
import { ApiError } from "@/lib/api/errors";

export type RoomStatus = "available" | "unavailable";

// id numerik = sudah ada di server; id lain (UUID) = baru dibuat di form.
export type Facility = { id: string; label: string };

// `file` hanya ada untuk gambar yang dipilih di sesi ini (belum diunggah).
export type RoomImage = { id: string; url: string | null; file?: File };

export type Room = {
  id: string;
  isNew?: boolean; // true sampai simpan pertama berhasil
  name: string;
  bedType: string;
  capacity: string;
  pricePerDay: string;
  pricePerWeek: string;
  pricePerMonth: string;
  linkTraveloka: string;
  linkAgoda: string;
  linkTiketcom: string;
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
  | "pricePerMonth"
  | "linkTraveloka"
  | "linkAgoda"
  | "linkTiketcom";

export type FieldErrors = Partial<Record<FieldKey | "images", string>>;

const LEGACY_COVER_ID = "legacy-cover"; // sampul lama (kolom kamar.gambar) tanpa baris gambar_kamar

const isNumericId = (id: string) => /^\d+$/.test(id);
const normalize = (value: string) => value.trim().toLowerCase();

const numberText = (value: unknown): string => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? String(parsed) : "";
};

/** Bentuk BE -> bentuk form. Fungsi murni. */
export function toRoom(dto: KamarDto): Room {
  // Sampul tampil lebih dulu; sisanya mengikuti urutan unggah.
  const gallery = [...(dto.gambar_kamar ?? [])].sort(
    (a, b) => Number(b.is_cover) - Number(a.is_cover) || a.urutan - b.urutan,
  );
  const images: RoomImage[] = gallery.map((image) => ({
    id: String(image.id),
    url: resolveAssetUrl(image.url),
  }));

  const cover = resolveAssetUrl(dto.gambar_url);
  if (images.length === 0 && cover) images.push({ id: LEGACY_COVER_ID, url: cover });

  return {
    id: String(dto.id),
    name: dto.nama_kamar,
    bedType: dto.jenis_kasur ?? "",
    capacity: numberText(dto.kapasitas),
    pricePerDay: numberText(dto.harga_harian),
    pricePerWeek: numberText(dto.harga_mingguan),
    pricePerMonth: numberText(dto.harga_bulanan),
    linkTraveloka: dto.link_traveloka ?? "",
    linkAgoda: dto.link_agoda ?? "",
    linkTiketcom: dto.link_tiketcom ?? "",
    status: dto.status === "available" ? "available" : "unavailable",
    facilities: (dto.fasilitas ?? []).map((facility) => ({
      id: String(facility.id),
      label: facility.nama_fasilitas,
    })),
    images,
  };
}

const kamarPath = (id: string) => `/admin/kamar/${encodeURIComponent(id)}`;

export async function getRooms(): Promise<Room[]> {
  const response = await apiFetch<ApiEnvelope<KamarDto[]>>("/kamar");
  return response.data.map(toRoom);
}

async function getRoom(id: string): Promise<Room> {
  const response = await apiFetch<ApiEnvelope<KamarDto>>(`/kamar/${encodeURIComponent(id)}`);
  return toRoom(response.data);
}

/**
 * Fasilitas yang diketik admin hanya punya nama. BE menyimpan relasi lewat id, jadi nama
 * dicocokkan dengan fasilitas kategori "Kamar" yang sudah ada, dan dibuat bila belum ada.
 * Dilakukan di sini (bukan lewat alias `facilities` di BE) agar semuanya divalidasi lebih dulu.
 */
async function resolveFacilityIds(facilities: Facility[]): Promise<number[]> {
  const ids = new Set<number>();
  const pending: Facility[] = [];

  for (const facility of facilities) {
    if (isNumericId(facility.id)) ids.add(Number(facility.id));
    else pending.push(facility);
  }
  if (pending.length === 0) return [...ids];

  const existing = await apiFetch<ApiEnvelope<FasilitasDto[]>>("/fasilitas");
  const idByName = new Map<string, number>();
  for (const dto of existing.data) {
    if (normalize(dto.kategori ?? ROOM_FACILITY_CATEGORY) === normalize(ROOM_FACILITY_CATEGORY)) {
      idByName.set(normalize(dto.nama_fasilitas), dto.id);
    }
  }

  for (const facility of pending) {
    const key = normalize(facility.label);
    let id = idByName.get(key);
    if (id === undefined) {
      const created = await apiFetch<ApiEnvelope<FasilitasDto>>("/admin/fasilitas", {
        method: "POST",
        auth: true,
        body: { nama_fasilitas: facility.label.trim(), kategori: ROOM_FACILITY_CATEGORY },
      });
      id = created.data.id;
      idByName.set(key, id);
    }
    ids.add(id);
  }

  return [...ids];
}

const scalarFields = (room: Room) => ({
  nama_kamar: room.name.trim(),
  jenis_kasur: room.bedType.trim(),
  status: room.status === "available" ? "available" : "not_available",
  kapasitas: Number(room.capacity),
  harga_harian: Number(room.pricePerDay),
  harga_mingguan: Number(room.pricePerWeek),
  harga_bulanan: Number(room.pricePerMonth),
});

const LINK_FIELDS = [
  { api: "link_traveloka", key: "linkTraveloka" },
  { api: "link_agoda", key: "linkAgoda" },
  { api: "link_tiketcom", key: "linkTiketcom" },
] as const;

function withPartialNotice(error: unknown): unknown {
  if (error instanceof ApiError) {
    return new ApiError(
      `${error.message} Sebagian perubahan mungkin sudah tersimpan; muat ulang halaman untuk melihat data terbaru.`,
      error.status,
      error.fieldErrors,
    );
  }
  return error;
}

/**
 * Menyimpan kamar. `previous` = versi terakhir yang tersimpan di server (null untuk kamar baru);
 * dipakai untuk mengetahui gambar mana yang dihapus admin. Mengembalikan data terbaru dari server.
 */
export async function saveRoom(room: Room, previous: Room | null): Promise<Room> {
  const facilityIds = await resolveFacilityIds(room.facilities);

  if (room.isNew || !previous) {
    const body = new FormData();
    for (const [name, value] of Object.entries(scalarFields(room))) body.append(name, String(value));
    for (const { api, key } of LINK_FIELDS) {
      const value = room[key].trim();
      if (value) body.append(api, value);
    }
    for (const id of facilityIds) body.append("fasilitas_ids[]", String(id));
    for (const image of room.images) {
      if (image.file) body.append("gambar[]", image.file);
    }
    body.append("cover_index", "0");

    const response = await apiFetch<ApiEnvelope<KamarDto>>("/admin/kamar", {
      method: "POST",
      auth: true,
      body,
    });
    return toRoom(response.data);
  }

  // 1) field dan fasilitas (JSON; tanpa `gambar` supaya gambar lama tidak terhapus semua)
  await apiFetch<unknown>(kamarPath(room.id), {
    method: "PUT",
    auth: true,
    body: {
      ...scalarFields(room),
      ...Object.fromEntries(LINK_FIELDS.map(({ api, key }) => [api, room[key].trim() || null])),
      fasilitas_ids: facilityIds,
    },
  });

  try {
    // 2) gambar baru diunggah DULU, supaya kamar tidak pernah kehabisan gambar
    const newFiles = room.images.flatMap((image) => (image.file ? [image.file] : []));
    if (newFiles.length > 0) {
      const body = new FormData();
      for (const file of newFiles) body.append("gambar[]", file);
      await apiFetch<unknown>(`${kamarPath(room.id)}/gambar`, { method: "POST", auth: true, body });
    }

    // 3) baru kemudian gambar yang dihapus admin
    const kept = new Set(room.images.filter((image) => !image.file).map((image) => image.id));
    for (const old of previous.images) {
      if (isNumericId(old.id) && !kept.has(old.id)) {
        await apiFetch<unknown>(`${kamarPath(room.id)}/gambar/${encodeURIComponent(old.id)}`, {
          method: "DELETE",
          auth: true,
        });
      }
    }

    // 4) baca ulang dari server: id gambar baru, sampul, dan fasilitas resmi
    return await getRoom(room.id);
  } catch (error) {
    throw withPartialNotice(error);
  }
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
    linkTraveloka: "",
    linkAgoda: "",
    linkTiketcom: "",
    status: "available",
    facilities: [],
    images: [],
  };
}

// Validasi di klien hanya untuk UX; Laravel memvalidasi ulang.
export function validateRoom(room: Room): FieldErrors {
  const errors: FieldErrors = {};

  if (!room.name.trim()) errors.name = "Nama kamar wajib diisi.";
  if (!room.bedType.trim()) errors.bedType = "Jenis kasur wajib diisi.";
  if (!/^\d+$/.test(room.capacity) || Number(room.capacity) < 1) {
    errors.capacity = "Kapasitas minimal 1 orang.";
  }

  for (const key of ["pricePerDay", "pricePerWeek", "pricePerMonth"] as const) {
    if (!room[key] || Number(room[key]) <= 0) {
      errors[key] = "Harga harus lebih dari 0.";
    }
  }

  for (const key of ["linkTraveloka", "linkAgoda", "linkTiketcom"] as const) {
    const value = room[key].trim();
    if (value && !safeHttpUrl(value)) errors[key] = "Link harus diawali http:// atau https://.";
  }

  if (room.images.length === 0) errors.images = "Tambahkan minimal 1 gambar kamar.";

  return errors;
}