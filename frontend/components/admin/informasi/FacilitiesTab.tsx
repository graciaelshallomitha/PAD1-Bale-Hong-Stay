"use client";

import { useEffect, useRef, useState } from "react";

import { DeleteButton } from "@/components/admin/informasi/parts";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import FloatingAddButton from "@/components/admin/ui/FloatingAddButton";
import Icon from "@/components/admin/ui/Icon";
import { facilities } from "@/lib/admin/informasi";
import type { GeneralFacility } from "@/lib/admin/informasi";

const MAX_NAME_LENGTH = 100; // our assumption, not in the design

type DraftFacility = GeneralFacility & { isNew?: boolean };
type DialogState = { type: "delete"; id: string } | { type: "save" } | null;
type Feedback = { kind: "success" | "error"; text: string } | null;

// Wording is a draft (copied from Kelola Rooms): not in the design.
const DIALOG_COPY = {
  delete: {
    title: "Hapus Fasilitas?",
    description:
      "Anda yakin ingin menghapus fasilitas ini? Fasilitas yang dihapus tidak dapat ditampilkan kembali.",
    confirmLabel: "Hapus",
  },
  save: {
    title: "Simpan Perubahan?",
    description: "Anda yakin ingin menyimpan perubahan ini?",
    confirmLabel: "Simpan",
  },
} as const;

// Client-side validation is for UX only; Laravel must validate again.
function validate(list: DraftFacility[]): Record<string, string> {
  const found: Record<string, string> = {};
  const seen = new Set<string>();

  for (const facility of list) {
    const name = facility.name.trim();

    if (!name) {
      found[facility.id] = "Nama fasilitas wajib diisi.";
      continue;
    }

    const key = name.toLowerCase();
    if (seen.has(key)) found[facility.id] = "Nama fasilitas sudah ada.";
    else seen.add(key);
  }

  return found;
}

type FacilityRowProps = {
  facility: DraftFacility;
  error?: string;
  onRename: (name: string) => void;
  onRemove: () => void;
};

// The edit icon lives INSIDE the same bordered box as the name (design);
// the delete button stays outside, on the right.
function FacilityRow({ facility, error, onRename, onRemove }: FacilityRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(Boolean(facility.isNew));
  const startedAsNew = useRef(Boolean(facility.isNew));
  const errorId = `${facility.id}-error`;

  // A row that was just added: bring it into view (it may be far down the list).
  useEffect(() => {
    if (startedAsNew.current) {
      inputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, []);

  return (
    <div>
      <div className="flex items-start gap-[11px]">
        <div
          className={`flex min-h-[43px] flex-1 items-center rounded-[6px] border transition focus-within:ring-2 ${
            error
              ? "border-red-500 focus-within:ring-red-500/20"
              : "border-forest focus-within:ring-forest/20"
          } ${isEditing ? "bg-white" : "bg-transparent"}`}
        >
          <input
            ref={inputRef}
            type="text"
            value={facility.name}
            readOnly={!isEditing}
            autoFocus={facility.isNew}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            aria-label="Nama fasilitas"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => onRename(event.target.value)}
            className="h-[41px] min-w-0 flex-1 bg-transparent px-4 text-[18px] font-light text-[#222222] outline-none"
          />

          <button
            type="button"
            onClick={() => {
              setIsEditing(true);
              inputRef.current?.focus();
            }}
            aria-label={`Ubah fasilitas ${facility.name || "baru"}`}
            title="Ubah"
            className="mr-1.5 flex size-[34px] shrink-0 items-center justify-center rounded-[4px] text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          >
            <Icon name="edit" className="size-7" />
          </button>
        </div>

        <DeleteButton onClick={onRemove} label={`Hapus fasilitas ${facility.name || "baru"}`} />
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
          * {error}
        </p>
      )}
    </div>
  );
}

export default function FacilitiesTab() {
  const [items, setItems] = useState<DraftFacility[] | null>(null); // working copy (null = loading)
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dialog, setDialog] = useState<DialogState>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let ignore = false;

    facilities
      .list()
      .then((data) => {
        if (!ignore) setItems(data);
      })
      .catch(() => {
        if (!ignore) setLoadError("Gagal memuat fasilitas. Silakan muat ulang halaman.");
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

  // Every edit goes through here (kept pure: no ids or side effects inside `change`).
  function change(update: (current: DraftFacility[]) => DraftFacility[]) {
    setItems((current) => (current ? update(current) : current));
    setIsDirty(true);
    setFeedback(null);
  }

  function handleRename(id: string, name: string) {
    change((current) => current.map((f) => (f.id === id ? { ...f, name } : f)));
    setErrors((current) => ({ ...current, [id]: "" }));
  }

  function handleAdd() {
    const created: DraftFacility = { id: `new-${crypto.randomUUID()}`, name: "", isNew: true };
    change((current) => [...current, created]);
  }

  function handleRemoveRequest(facility: DraftFacility) {
    // A brand-new row with nothing typed: just drop it, no popup needed.
    if (facility.isNew && !facility.name.trim()) {
      change((current) => current.filter((f) => f.id !== facility.id));
      return;
    }
    setDialog({ type: "delete", id: facility.id });
  }

  function handleSaveClick() {
    if (!items) return;

    const found = validate(items);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setFeedback({ kind: "error", text: "Periksa kembali kolom yang ditandai." });
      return;
    }

    setDialog({ type: "save" });
  }

  async function confirmSave() {
    if (!items) return;

    setIsSaving(true);

    try {
      const cleaned = items.map(({ id, name }) => ({ id, name: name.trim() }));
      const saved = await facilities.saveAll(cleaned);

      setItems(saved);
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
      change((current) => current.filter((f) => f.id !== dialog.id));
      setDialog(null);
    } else {
      void confirmSave();
    }
  }

  if (items === null) {
    return loadError ? (
      <p role="alert" className="text-[16px] font-light text-red-500">
        * {loadError}
      </p>
    ) : (
      <p role="status" className="text-[16px] font-light text-[#222222]">
        Memuat fasilitas...
      </p>
    );
  }

  const copy = dialog ? DIALOG_COPY[dialog.type] : DIALOG_COPY.save;

  return (
    <>
      {items.length === 0 ? (
        <p className="text-[16px] font-light text-[#222222]">
          Belum ada fasilitas. Klik tombol + untuk menambah.
        </p>
      ) : (
        <>
          <p className="mb-3 max-w-[640px] text-[14px] leading-5 font-light text-forest/70">
            Hanya 12 fasilitas pertama yang tampil di Home. Nama yang sama persis dengan daftar ikon (mis. AC, Wifi,
            CCTV) mendapat ikon sendiri; nama lain memakai ikon umum.
          </p>
          <ul className="max-w-[640px] space-y-2.5">
            {items.map((facility) => (
              <li key={facility.id}>
                <FacilityRow
                  facility={facility}
                  error={errors[facility.id] || undefined}
                  onRename={(name) => handleRename(facility.id, name)}
                  onRemove={() => handleRemoveRequest(facility)}
                />
              </li>
            ))}
          </ul>
        </>
      )}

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

      <FloatingAddButton onClick={handleAdd} label="Tambah fasilitas" />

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