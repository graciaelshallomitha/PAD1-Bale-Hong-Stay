"use client";

import { useEffect, useState } from "react";

import InlineEditField from "@/components/admin/informasi/InlineEditField";
import { FieldHint, FieldLabel } from "@/components/admin/informasi/parts";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import { contacts } from "@/lib/admin/informasi";
import type { Contact } from "@/lib/admin/informasi";
import { isHttpUrl } from "@/lib/admin/informasiForms";
import { extractWhatsAppNumber } from "@/lib/data/siteProfile";

const MAX_URL_LENGTH = 300; // our assumption, not in the design

// Keterangan format tiap platform: contoh isian dan di mana tautannya dipakai di website.
const CONTACT_GUIDE: Record<string, { placeholder: string; hint: string }> = {
  whatsapp: {
    placeholder: "https://wa.me/6281234567890",
    hint: "Diawali https://wa.me/62 lalu nomor tanpa angka 0 di depan, tanpa spasi atau tanda +. Contoh: https://wa.me/6281234567890. Nomor ini juga dipakai untuk tombol WhatsApp dan formulir Booking.",
  },
  instagram: {
    placeholder: "https://www.instagram.com/akun",
    hint: "Diawali https://www.instagram.com/ lalu nama akun. Contoh: https://www.instagram.com/balehong.stay. Tampil di footer dan halaman About.",
  },
  tiktok: {
    placeholder: "https://www.tiktok.com/@akun",
    hint: "Diawali https://www.tiktok.com/ lalu @nama akun. Contoh: https://www.tiktok.com/@balehong.stay. Tampil di footer, halaman About, dan tautan profil pada bagian media sosial di Home.",
  },
};

type Feedback = { kind: "success" | "error"; text: string } | null;

// Client-side validation is for UX only; Laravel must validate again.
// Only http(s) links: these end up in href attributes on the public site.
function validate(list: Contact[]): Record<string, string> {
  const found: Record<string, string> = {};

  for (const contact of list) {
    const url = contact.url.trim();

    if (!url) found[contact.id] = `Link ${contact.name} wajib diisi.`;
    else if (!isHttpUrl(url)) {
      found[contact.id] = "Link harus diawali http:// atau https://.";
    } else if (contact.id === "whatsapp" && !extractWhatsAppNumber(url)) {
      // BE menyimpan nomor, bukan tautan: nomor diambil dari link wa.me.
      found[contact.id] = "Link WhatsApp harus berformat https://wa.me/62xxxxxxxxxx.";
    }
  }

  return found;
}

// The platforms are fixed: contacts can only be EDITED here
// (no "+" button and no delete button, per the design).
export default function ContactsTab() {
  const [items, setItems] = useState<Contact[] | null>(null); // working copy (null = loading)
  const [isDirty, setIsDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let ignore = false;

    contacts
      .list()
      .then((data) => {
        if (!ignore) setItems(data);
      })
      .catch(() => {
        if (!ignore) setLoadError("Gagal memuat kontak. Silakan muat ulang halaman.");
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

  function handleChangeUrl(id: string, url: string) {
    setItems((current) => current?.map((c) => (c.id === id ? { ...c, url } : c)) ?? current);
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
      const cleaned = items.map((c) => ({ ...c, url: c.url.trim() }));
      const saved = await contacts.saveAll(cleaned);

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
      setIsConfirmOpen(false);
    }
  }

  if (items === null) {
    return loadError ? (
      <p role="alert" className="text-[16px] font-light text-red-500">
        * {loadError}
      </p>
    ) : (
      <p role="status" className="text-[16px] font-light text-[#222222]">
        Memuat kontak...
      </p>
    );
  }

  return (
    <>
      {items.length === 0 ? (
        <p className="text-[16px] font-light text-[#222222]">Belum ada kontak.</p>
      ) : (
        <ul className="max-w-[640px] space-y-3">
          {items.map((contact) => (
            <li key={contact.id}>
              <FieldLabel>{contact.name}</FieldLabel>
              <InlineEditField
                value={contact.url}
                onChange={(url) => handleChangeUrl(contact.id, url)}
                ariaLabel={`Link ${contact.name}`}
                editLabel={`Ubah link ${contact.name}`}
                errorId={`${contact.id}-error`}
                maxLength={MAX_URL_LENGTH}
                inputMode="url"
                placeholder={CONTACT_GUIDE[contact.id]?.placeholder}
                error={errors[contact.id] || undefined}
              />
              {CONTACT_GUIDE[contact.id] && <FieldHint>{CONTACT_GUIDE[contact.id].hint}</FieldHint>}
            </li>
          ))}
        </ul>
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