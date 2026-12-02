"use client";

import { useEffect, useRef, useState } from "react";

import InlineEditField from "@/components/admin/informasi/InlineEditField";
import { DeleteButton, FieldHint, FieldLabel } from "@/components/admin/informasi/parts";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import FloatingAddButton from "@/components/admin/ui/FloatingAddButton";
import Icon from "@/components/admin/ui/Icon";
import { locationInfo, nearbyPlaces } from "@/lib/admin/informasi";
import type { NearbyPlace } from "@/lib/admin/informasi";
import { isHttpUrl } from "@/lib/admin/informasiForms";

// Our assumptions, not in the design. Laravel must validate again.
const MAX_ADDRESS = 255;
const MAX_URL = 500;
const MAX_NAME = 100;
const MAX_DISTANCE = 30;

type DraftPlace = NearbyPlace & { isNew?: boolean };
type Draft = { address: string; mapsUrl: string; places: DraftPlace[] };

type DialogState = { type: "delete"; id: string } | { type: "save" } | null;
type Feedback = { kind: "success" | "error"; text: string } | null;

// Wording is a draft: not in the design.
const DIALOG_COPY = {
  delete: {
    title: "Hapus Fasilitas Setempat?",
    description:
      "Anda yakin ingin menghapus data ini? Data yang dihapus tidak dapat ditampilkan kembali.",
    confirmLabel: "Hapus",
  },
  save: {
    title: "Simpan Perubahan?",
    description: "Anda yakin ingin menyimpan perubahan ini?",
    confirmLabel: "Simpan",
  },
} as const;

// Error keys: "address", "mapsUrl", and "<placeId>:name" / "<placeId>:distance".
function validate(draft: Draft): Record<string, string> {
  const found: Record<string, string> = {};

  if (!draft.address.trim()) found.address = "Lokasi wajib diisi.";

  const maps = draft.mapsUrl.trim();
  if (!maps) found.mapsUrl = "Link maps wajib diisi.";
  else if (!isHttpUrl(maps)) found.mapsUrl = "Link harus diawali http:// atau https://.";

  for (const place of draft.places) {
    if (!place.name.trim()) found[`${place.id}:name`] = "Nama fasilitas setempat wajib diisi.";
    if (!place.distance.trim()) found[`${place.id}:distance`] = "Jarak wajib diisi.";
  }

  return found;
}

const boxBase =
  "min-h-[43px] rounded-[6px] border transition focus-within:ring-2";
const boxColor = (hasError: boolean) =>
  hasError
    ? "border-red-500 focus-within:ring-red-500/20"
    : "border-forest focus-within:ring-forest/20";

// Name and distance stay on ONE line, also on phones. The pencil is a separate
// button next to the delete button and switches the whole row (both fields) to edit mode.
function PlaceRow({
  place,
  nameError,
  distanceError,
  onChange,
  onRemove,
}: {
  place: DraftPlace;
  nameError?: string;
  distanceError?: string;
  onChange: (field: "name" | "distance", value: string) => void;
  onRemove: () => void;
}) {
  const nameRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(Boolean(place.isNew));
  const startedAsNew = useRef(Boolean(place.isNew));

  // A row that was just added: bring it into view (it may be far down the list).
  useEffect(() => {
    if (startedAsNew.current) {
      nameRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, []);

  const editBg = isEditing ? "bg-white" : "bg-transparent";
  const label = place.name || "baru";

  return (
    <div>
      <div className="flex items-start gap-2 sm:gap-[11px]">
        <div className={`flex min-w-0 flex-1 items-center ${boxBase} ${boxColor(Boolean(nameError))} ${editBg}`}>
          <input
            ref={nameRef}
            type="text"
            value={place.name}
            readOnly={!isEditing}
            autoFocus={place.isNew}
            maxLength={MAX_NAME}
            autoComplete="off"
            placeholder="mis. Ambarrukmo Plaza"
            aria-label="Fasilitas setempat"
            aria-invalid={Boolean(nameError)}
            onChange={(event) => onChange("name", event.target.value)}
            className="h-[41px] w-full min-w-0 bg-transparent px-3 text-[18px] font-light text-[#222222] outline-none sm:px-4"
          />
        </div>

        <div className={`w-[88px] shrink-0 sm:w-[140px] ${boxBase} ${boxColor(Boolean(distanceError))} ${editBg}`}>
          <input
            type="text"
            value={place.distance}
            readOnly={!isEditing}
            maxLength={MAX_DISTANCE}
            autoComplete="off"
            placeholder="2,5 km"
            aria-label="Jarak"
            aria-invalid={Boolean(distanceError)}
            onChange={(event) => onChange("distance", event.target.value)}
            className="h-[41px] w-full bg-transparent px-3 text-[18px] font-light text-[#222222] outline-none sm:px-4"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setIsEditing(true);
            nameRef.current?.focus();
          }}
          aria-label={`Ubah fasilitas setempat ${label}`}
          title="Ubah"
          className="flex size-[43px] shrink-0 items-center justify-center rounded-[6px] border border-forest text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
        >
          <Icon name="edit" className="size-7" />
        </button>

        <DeleteButton onClick={onRemove} label={`Hapus fasilitas setempat ${label}`} />
      </div>

      {(nameError || distanceError) && (
        <p role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
          * {[nameError, distanceError].filter(Boolean).join(" ")}
        </p>
      )}
    </div>
  );
}

export default function LocationTab() {
  const [draft, setDraft] = useState<Draft | null>(null); // working copy (null = loading)
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dialog, setDialog] = useState<DialogState>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let ignore = false;

    Promise.all([locationInfo.get(), nearbyPlaces.list()])
      .then(([location, places]) => {
        if (!ignore) setDraft({ address: location.address, mapsUrl: location.mapsUrl, places });
      })
      .catch(() => {
        if (!ignore) setLoadError("Gagal memuat lokasi. Silakan muat ulang halaman.");
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Warn on refresh / tab close with unsaved changes.
  // (Clicking another tab or a sidebar link is NOT covered: the App Router has no built-in guard.)
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Every edit goes through here (keep `change` pure: no ids or side effects inside it).
  function change(update: (current: Draft) => Draft) {
    setDraft((current) => (current ? update(current) : current));
    setIsDirty(true);
    setFeedback(null);
  }

  function clearError(key: string) {
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  function handlePlaceChange(id: string, field: "name" | "distance", value: string) {
    change((d) => ({
      ...d,
      places: d.places.map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
    clearError(`${id}:${field}`);
  }

  function handleAdd() {
    const created: DraftPlace = {
      id: `new-${crypto.randomUUID()}`,
      name: "",
      distance: "",
      isNew: true,
    };
    change((d) => ({ ...d, places: [...d.places, created] }));
  }

  function handleRemoveRequest(place: DraftPlace) {
    // A brand-new row with nothing typed: just drop it, no popup needed.
    if (place.isNew && !place.name.trim() && !place.distance.trim()) {
      change((d) => ({ ...d, places: d.places.filter((p) => p.id !== place.id) }));
      return;
    }
    setDialog({ type: "delete", id: place.id });
  }

  function handleSaveClick() {
    if (!draft) return;

    const found = validate(draft);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setFeedback({ kind: "error", text: "Periksa kembali kolom yang ditandai." });
      return;
    }

    setDialog({ type: "save" });
  }

  async function confirmSave() {
    if (!draft) return;

    setIsSaving(true);

    try {
      const address = draft.address.trim();
      const mapsUrl = draft.mapsUrl.trim();
      const places = draft.places.map(({ id, name, distance }) => ({
        id,
        name: name.trim(),
        distance: distance.trim(),
      }));

      // Dua permintaan terpisah ke BE (profil brand dan tempat terdekat), jadi satu bisa
      // berhasil sementara yang lain gagal. Keduanya ditunggu sampai selesai, lalu kegagalan
      // sebagian dilaporkan jelas supaya admin tahu apa yang sudah tersimpan.
      const [locationResult, placesResult] = await Promise.allSettled([
        locationInfo.update({ address, mapsUrl }),
        nearbyPlaces.saveAll(places),
      ]);

      if (locationResult.status !== "fulfilled" || placesResult.status !== "fulfilled") {
        const reason: unknown =
          locationResult.status === "rejected"
            ? locationResult.reason
            : placesResult.status === "rejected"
              ? placesResult.reason
              : undefined;
        const detail =
          reason instanceof Error && reason.message ? reason.message : "Gagal menyimpan perubahan. Silakan coba lagi.";
        const savedPart =
          locationResult.status === "fulfilled"
            ? "alamat dan link maps"
            : placesResult.status === "fulfilled"
              ? "tempat terdekat"
              : null;
        throw new Error(
          savedPart ? `${detail} Namun ${savedPart} sudah tersimpan; simpan ulang untuk mencoba lagi.` : detail,
        );
      }

      const savedPlaces = placesResult.value;

      setDraft({ address, mapsUrl, places: savedPlaces });
      setIsDirty(false);
      setFeedback({ kind: "success", text: "Perubahan berhasil disimpan." });
    } catch (error) {
      setFeedback({
        kind: "error",
        text: error instanceof Error && error.message ? error.message : "Gagal menyimpan perubahan. Silakan coba lagi.",
      });
    } finally {
      setIsSaving(false);
      setDialog(null);
    }
  }

  function handleConfirm() {
    if (!dialog) return;

    if (dialog.type === "delete") {
      // Removed from the working copy only; permanent after "Simpan Perubahan".
      change((d) => ({ ...d, places: d.places.filter((p) => p.id !== dialog.id) }));
      setDialog(null);
    } else {
      void confirmSave();
    }
  }

  if (draft === null) {
    return loadError ? (
      <p role="alert" className="text-[16px] font-light text-red-500">
        * {loadError}
      </p>
    ) : (
      <p role="status" className="text-[16px] font-light text-[#222222]">
        Memuat lokasi...
      </p>
    );
  }

  const copy = dialog ? DIALOG_COPY[dialog.type] : DIALOG_COPY.save;

  return (
    <>
      <div className="max-w-[640px] space-y-3">
        <div>
          <FieldLabel>Lokasi</FieldLabel>
          <InlineEditField
            value={draft.address}
            onChange={(value) => {
              change((d) => ({ ...d, address: value }));
              clearError("address");
            }}
            ariaLabel="Lokasi"
            editLabel="Ubah lokasi"
            errorId="location-address-error"
            maxLength={MAX_ADDRESS}
            placeholder="Jl. ..., Kelurahan, Kecamatan, Kabupaten/Kota"
            error={errors.address || undefined}
          />
          <FieldHint>
            Tulis alamat selengkap mungkin (jalan, kelurahan, kecamatan, kota). Alamat ini dipakai untuk membuat peta yang
            tampil di halaman About dan detail kamar, serta ditampilkan di footer.
          </FieldHint>
        </div>

        <div>
          <FieldLabel>Maps</FieldLabel>
          <InlineEditField
            value={draft.mapsUrl}
            onChange={(value) => {
              change((d) => ({ ...d, mapsUrl: value }));
              clearError("mapsUrl");
            }}
            ariaLabel="Link maps"
            editLabel="Ubah link maps"
            errorId="location-maps-error"
            maxLength={MAX_URL}
            inputMode="url"
            placeholder="https://maps.app.goo.gl/..."
            error={errors.mapsUrl || undefined}
          />
          <FieldHint>
            Link untuk tombol “Buka Google Maps”. Buka Google Maps, cari lokasi Bale Hong, tekan Bagikan, lalu salin link
            (diawali https://maps.app.goo.gl/ atau https://www.google.com/maps/). Peta yang tampil dibuat dari alamat di
            atas, bukan dari link ini.
          </FieldHint>
        </div>
      </div>

      <div className="mt-6 max-w-[640px]">
        {draft.places.length === 0 ? (
          <p className="text-[16px] font-light text-[#222222]">
            Belum ada fasilitas setempat. Klik tombol + untuk menambah.
          </p>
        ) : (
          <>
            {/* Column titles: always visible, they line up with the two boxes below. */}
            <div aria-hidden="true" className="mb-0.5 flex items-end gap-2 sm:gap-[11px]">
              <span className="min-w-0 flex-1 text-[14px] leading-6 font-medium text-[#4F7060] sm:text-[18px]">
                Fasilitas Setempat
              </span>
              <span className="w-[88px] shrink-0 text-[14px] leading-6 font-medium text-[#4F7060] sm:w-[140px] sm:text-[18px]">
                Jarak
              </span>
              <span className="w-[94px] shrink-0 sm:w-[97px]" />
            </div>

            <FieldHint className="mb-2">
              Isi jarak atau waktu tempuh beserta satuannya, mis. 2,5 km atau 10 menit. Angka saja akan tampil tanpa
              satuan di website.
            </FieldHint>

            <ul className="space-y-2.5">
              {draft.places.map((place) => (
                <li key={place.id}>
                  <PlaceRow
                    place={place}
                    nameError={errors[`${place.id}:name`] || undefined}
                    distanceError={errors[`${place.id}:distance`] || undefined}
                    onChange={(field, value) => handlePlaceChange(place.id, field, value)}
                    onRemove={() => handleRemoveRequest(place)}
                  />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <div className="mt-10">
        <button
          type="button"
          onClick={handleSaveClick}
          disabled={!isDirty || isSaving}
          className="h-9 min-w-[219px] rounded-full bg-[#4F7060] px-6 text-[18px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Simpan Perubahan
        </button>

        {feedback && (
          <p
            role={feedback.kind === "error" ? "alert" : "status"}
            className={`mt-3 text-[16px] leading-6 font-light ${
              feedback.kind === "error" ? "text-red-500" : "text-[#4F7060]"
            }`}
          >
            {feedback.kind === "error" ? "* " : ""}
            {feedback.text}
          </p>
        )}
      </div>

      <FloatingAddButton onClick={handleAdd} label="Tambah fasilitas setempat" />

      <ConfirmDialog
        open={dialog !== null}
        title={copy.title}
        description={copy.description}
        confirmLabel={copy.confirmLabel}
        isLoading={isSaving}
        onClose={() => setDialog(null)}
        onConfirm={handleConfirm}
      />
    </>
  );
}