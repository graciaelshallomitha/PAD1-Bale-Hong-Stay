"use client";

import { useEffect, useState } from "react";

import InlineEditField from "@/components/admin/informasi/InlineEditField";
import { FieldLabel } from "@/components/admin/informasi/parts";
import { PageContent, PageHeader } from "@/components/admin/layout/PageHeader";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { MAX_CONTENT_URL_LENGTH, contentLinkError, contentLinks } from "@/lib/admin/konten";
import type { ContentSlot } from "@/lib/admin/konten";

type Feedback = { kind: "success" | "error"; text: string } | null;

// Slot yang tidak diedit tetap dikirim apa adanya. Kolom boleh kosong (slot tidak dipakai),
// tetapi yang diisi harus link video TikTok lengkap.
function validate(list: ContentSlot[]): Record<string, string> {
  const found: Record<string, string> = {};
  for (const slot of list) {
    const message = contentLinkError(slot.url);
    if (message) found[slot.id] = message;
  }
  return found;
}

export default function KontenManager() {
  const [items, setItems] = useState<ContentSlot[] | null>(null); // working copy (null = loading)
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let ignore = false;

    contentLinks
      .list()
      .then((data) => {
        if (!ignore) setItems(data);
      })
      .catch(() => {
        if (!ignore) setLoadError("Gagal memuat konten. Silakan muat ulang halaman.");
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Warn on refresh / tab close with unsaved changes.
  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  function handleChangeUrl(id: string, url: string) {
    setItems((current) => current?.map((slot) => (slot.id === id ? { ...slot, url } : slot)) ?? current);
    setErrors((current) => ({ ...current, [id]: "" }));
    setIsDirty(true);
    setFeedback(null);
  }

  function handleSaveClick() {
    if (!items) return;

    const found = validate(items);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setFeedback({ kind: "error", text: "Periksa kembali kolom yang ditandai." });
      return;
    }

    setIsConfirmOpen(true);
  }

  async function confirmSave() {
    if (!items) return;

    setIsSaving(true);

    try {
      setItems(await contentLinks.saveAll(items));
      setIsDirty(false);
      setFeedback({ kind: "success", text: "Perubahan berhasil disimpan." });
    } catch (error) {
      setFeedback({
        kind: "error",
        text: error instanceof Error && error.message ? error.message : "Gagal menyimpan perubahan. Silakan coba lagi.",
      });
    } finally {
      setIsSaving(false);
      setIsConfirmOpen(false);
    }
  }

  return (
    <>
      <PageHeader title="Kelola Konten" />

      <PageContent>
        {items === null ? (
          loadError ? (
            <p role="alert" className="text-[16px] font-light text-red-500">
              * {loadError}
            </p>
          ) : (
            <p role="status" className="text-[16px] font-light text-[#222222]">
              Memuat konten...
            </p>
          )
        ) : (
          <>
            <ul className="max-w-[640px] space-y-3">
              {items.map((slot) => (
                <li key={slot.id}>
                  <FieldLabel>{slot.label}</FieldLabel>
                  <InlineEditField
                    value={slot.url}
                    onChange={(url) => handleChangeUrl(slot.id, url)}
                    ariaLabel={`Link video ${slot.label}`}
                    editLabel={`Ubah link ${slot.label}`}
                    errorId={`${slot.id}-error`}
                    maxLength={MAX_CONTENT_URL_LENGTH}
                    inputMode="url"
                    error={errors[slot.id] || undefined}
                  />
                </li>
              ))}
            </ul>

            <p className="mt-4 max-w-[640px] text-[14px] leading-5 font-light text-forest/70">
              Tempel link video TikTok lengkap dari bilah alamat browser (https://www.tiktok.com/@akun/video/...).
              Kolom yang dikosongkan tidak ditampilkan di Home.
            </p>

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
          </>
        )}
      </PageContent>

      <ConfirmDialog
        open={isConfirmOpen}
        title="Simpan Perubahan?"
        description="Anda yakin ingin menyimpan perubahan ini?"
        confirmLabel="Simpan"
        isLoading={isSaving}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => void confirmSave()}
      />
    </>
  );
}