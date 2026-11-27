"use client";

import { useEffect, useState } from "react";

import { PageContent, PageHeader } from "@/components/admin/layout/PageHeader";
import RoomForm from "@/components/admin/rooms/RoomForm";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { Pill, PillRow } from "@/components/admin/ui/Pill";
import { isApiError } from "@/lib/api/errors";
import { createEmptyRoom, getRooms, saveRoom, validateRoom } from "@/lib/admin/rooms";
import type { Facility, FieldErrors, FieldKey, Room, RoomImage, RoomStatus } from "@/lib/admin/rooms";

type DialogState =
  | { type: "delete-facility"; facilityId: string }
  | { type: "delete-image"; imageId: string }
  | { type: "save" }
  | { type: "discard"; proceed: () => void }
  | null;

type Feedback = { kind: "success" | "error"; text: string } | null;

// Wording for "delete-*" comes from the design. "save" and "discard" are ours.
const DIALOG_COPY = {
  "delete-facility": {
    title: "Hapus Fasilitas?",
    description:
      "Anda yakin ingin menghapus fasilitas ini? Fasilitas yang dihapus tidak dapat ditampilkan kembali.",
    confirmLabel: "Hapus",
  },
  "delete-image": {
    title: "Hapus Gambar?",
    description:
      "Anda yakin ingin menghapus gambar ini? Gambar yang dihapus tidak dapat ditampilkan kembali.",
    confirmLabel: "Hapus",
  },
  save: {
    title: "Simpan Perubahan?",
    description: "Anda yakin ingin menyimpan perubahan ini?",
    confirmLabel: "Simpan",
  },
  discard: {
    title: "Perubahan Belum Disimpan",
    description:
      "Perubahan yang belum disimpan akan hilang jika Anda berpindah. Lanjutkan?",
    confirmLabel: "Lanjutkan",
  },
} as const;

export default function RoomsManager() {
  const [rooms, setRooms] = useState<Room[] | null>(null); // saved data (null = loading)
  const [draft, setDraft] = useState<Room | null>(null); // working copy of the selected room
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [dialog, setDialog] = useState<DialogState>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    let ignore = false;

    getRooms()
      .then((data) => {
        if (ignore) return;
        setRooms(data);
        setDraft(data[0] ? structuredClone(data[0]) : createEmptyRoom());
      })
      .catch((error: unknown) => {
        if (!ignore) {
          setFeedback({
            kind: "error",
            text: isApiError(error) ? error.message : "Gagal memuat data kamar. Silakan muat ulang halaman.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Warn on refresh / tab close while there are unsaved changes.
  // (Clicking a sidebar link is NOT covered: the App Router has no built-in guard.)
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  // Every edit goes through here. NOTE: `change` runs inside a state updater
  // (React may call it twice in dev), so it must stay pure: create ids and
  // object URLs BEFORE calling updateDraft, never inside `change`.
  function updateDraft(change: (room: Room) => Room) {
    setDraft((current) => (current ? change(current) : current));
    setIsDirty(true);
    setFeedback(null);
  }

  function handleFieldChange(key: FieldKey, value: string) {
    updateDraft((room) => ({ ...room, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleStatusChange(status: RoomStatus) {
    updateDraft((room) => ({ ...room, status }));
  }

  function handleAddFacility(label: string) {
    const facility: Facility = { id: crypto.randomUUID(), label };
    updateDraft((room) => ({ ...room, facilities: [...room.facilities, facility] }));
  }

  function handleAddImages(files: File[]) {
    // Pratinjau memakai object URL; file diunggah saat "Simpan Perubahan" dikonfirmasi,
    // lalu draft diganti dengan data dari server. (URL pratinjau dilepas oleh browser saat halaman ditutup.)
    const added: RoomImage[] = files.map((file) => ({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
      file,
    }));
    updateDraft((room) => ({ ...room, images: [...room.images, ...added] }));
    setErrors((current) => ({ ...current, images: undefined }));
  }

  // --- switching rooms with a guard against losing unsaved edits ---
  function runGuarded(action: () => void) {
    if (isDirty) setDialog({ type: "discard", proceed: action });
    else action();
  }

  function loadDraft(room: Room) {
    setDraft(structuredClone(room));
    setIsDirty(false);
    setErrors({});
    setFeedback(null);
  }

  function handleSelectRoom(id: string) {
    if (!rooms || id === draft?.id) return;
    const target = rooms.find((room) => room.id === id);
    if (target) runGuarded(() => loadDraft(target));
  }

  function handleAddRoom() {
    runGuarded(() => loadDraft(createEmptyRoom()));
  }

  // --- saving ---
  function handleSaveClick() {
    if (!draft) return;

    const found = validateRoom(draft);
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
      const previous = rooms?.find((room) => room.id === draft.id) ?? null;
      const saved = await saveRoom(draft, previous);

      setRooms((current) => {
        if (!current) return [saved];
        return current.some((room) => room.id === saved.id)
          ? current.map((room) => (room.id === saved.id ? saved : room))
          : [...current, saved];
      });
      setDraft(structuredClone(saved));
      setIsDirty(false);
      setFeedback({ kind: "success", text: "Perubahan berhasil disimpan." });
    } catch (error) {
      setFeedback({
        kind: "error",
        text: isApiError(error) ? error.message : "Gagal menyimpan perubahan. Silakan coba lagi.",
      });
    } finally {
      setIsSaving(false);
      setDialog(null);
    }
  }

  function handleConfirm() {
    if (!dialog) return;

    switch (dialog.type) {
      case "delete-facility":
        // Removes from the draft only; it becomes permanent when "Simpan Perubahan" is confirmed.
        updateDraft((room) => ({
          ...room,
          facilities: room.facilities.filter((f) => f.id !== dialog.facilityId),
        }));
        setDialog(null);
        break;
      case "delete-image":
        updateDraft((room) => ({
          ...room,
          images: room.images.filter((image) => image.id !== dialog.imageId),
        }));
        setDialog(null);
        break;
      case "save":
        void confirmSave();
        break;
      case "discard": {
        const { proceed } = dialog;
        setDialog(null);
        proceed();
        break;
      }
    }
  }

  const copy = dialog ? DIALOG_COPY[dialog.type] : DIALOG_COPY.save;

  const tabs =
    draft && rooms
      ? [
          ...rooms.map((room) => ({
            id: room.id,
            // the selected tab shows the live (unsaved) name
            label: (room.id === draft.id ? draft.name : room.name).trim() || "Tanpa nama",
          })),
          ...(draft.isNew ? [{ id: draft.id, label: draft.name.trim() || "Kamar baru" }] : []),
        ]
      : [];

  return (
    <>
      <PageHeader title="Kelola Rooms">
        {draft && (
          <PillRow label="Pilih jenis kamar">
            {tabs.map((tab) => (
              <Pill key={tab.id} active={tab.id === draft.id} onClick={() => handleSelectRoom(tab.id)}>
                {tab.label}
              </Pill>
            ))}
            <Pill toggle={false} onClick={handleAddRoom}>
              + Tambah Kamar
            </Pill>
          </PillRow>
        )}
      </PageHeader>

      <PageContent>
        {!draft ? (
          feedback ? (
            <p role="alert" className="text-[16px] font-light text-red-500">* {feedback.text}</p>
          ) : (
            <p role="status" className="text-[16px] font-light text-[#222222]">Memuat data kamar...</p>
          )
        ) : (
          <>
            {/* key = room id, so each room starts with fresh "editing" / "adding" UI state */}
            <RoomForm
              key={draft.id}
              room={draft}
              errors={errors}
              onFieldChange={handleFieldChange}
              onStatusChange={handleStatusChange}
              onAddFacility={handleAddFacility}
              onRemoveFacility={(facility) => setDialog({ type: "delete-facility", facilityId: facility.id })}
              onAddImages={handleAddImages}
              onRemoveImage={(image) => setDialog({ type: "delete-image", imageId: image.id })}
            />

            <div className="mt-14">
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
          </>
        )}
      </PageContent>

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