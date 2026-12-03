"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { FieldHint } from "@/components/admin/informasi/parts";
import Icon from "@/components/admin/ui/Icon";
import { isApiError } from "@/lib/api/errors";
import type { SectionImage } from "@/lib/admin/informasi";
import { ENTRY_FORMS, isHttpUrl } from "@/lib/admin/informasiForms";
import type { FormDef, EntryKind, Values } from "@/lib/admin/informasiForms";
import { infoTabHref } from "@/lib/admin/informasiTabs";
import { ACCEPTED_IMAGE_TYPES, IMAGE_HINT, validateImageFile } from "@/lib/admin/imageUpload";

type InfoEntryFormProps = {
  kind: EntryKind;
  id?: string; // with an id = edit; without = add
};

type LoadState = "loading" | "ready" | "not-found" | "error";

const fieldBase =
  "w-full rounded-[7px] border bg-white px-4 text-[18px] leading-[30px] font-light text-[#222222] outline-none transition focus:ring-2";

function emptyValues(def: FormDef): Values {
  return Object.fromEntries(def.fields.map((field) => [field.key, ""]));
}

// ONE form for every "Edit / Tambah" page of Kelola Informasi.
// What differs (title, fields, API calls) comes from ENTRY_FORMS.
export default function InfoEntryForm({ kind, id }: InfoEntryFormProps) {
  const router = useRouter();
  const def: FormDef = ENTRY_FORMS[kind];
  const isEdit = id !== undefined;
  const canAdd = Boolean(def.create && def.titleAdd);

  const [loadState, setLoadState] = useState<LoadState>(
    isEdit ? "loading" : canAdd ? "ready" : "not-found",
  );
  const [values, setValues] = useState<Values>(() => emptyValues(def));
  const [errors, setErrors] = useState<Values>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Gambar opsional (hanya form edit dengan id yang terdaftar di def.image, mis. Section Home dan About).
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentImage, setCurrentImage] = useState<SectionImage | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [newPreviewUrl, setNewPreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState("");
  const hasImageField = id !== undefined && Boolean(def.image?.ids.includes(id));
  // Kolom yang tampil dan divalidasi (sebagian kolom disembunyikan untuk id tertentu, mis. Our Vision).
  const visibleFields = def.fields.filter((field) => !field.hiddenFor?.(id));

  const backHref = infoTabHref(def.tab);

  useEffect(() => {
    if (id === undefined) return;
    let ignore = false;

    Promise.all([
      def.load(id),
      def.image?.ids.includes(id) && def.loadImage ? def.loadImage(id) : Promise.resolve(null),
    ])
      .then(([loaded, image]) => {
        if (ignore) return;
        if (!loaded) {
          setLoadState("not-found");
          return;
        }
        setValues({ ...emptyValues(def), ...loaded });
        setCurrentImage(image);
        setLoadState("ready");
      })
      .catch(() => {
        if (!ignore) setLoadState("error");
      });

    return () => {
      ignore = true;
    };
  }, [def, id]);

  // Bebaskan URL pratinjau yang kita buat saat diganti atau halaman ditutup.
  // (Hanya URL pratinjau KITA: currentImage.url milik gambar yang tersimpan.)
  useEffect(() => {
    return () => {
      if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    };
  }, [newPreviewUrl]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = ""; // supaya berkas yang sama bisa dipilih lagi
    if (!picked) return;

    // Validasi ini hanya untuk UX; Laravel memvalidasi ulang jenis dan ukuran berkas.
    const problem = validateImageFile(picked);
    if (problem) {
      setImageError(problem);
      return;
    }

    setImageFile(picked);
    setNewPreviewUrl(URL.createObjectURL(picked));
    setImageError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed: Values = Object.fromEntries(
      def.fields.map((field) => [field.key, (values[field.key] ?? "").trim()]),
    );

    // Client-side validation is for UX only; Laravel must validate again.
    const found: Values = {};
    for (const field of visibleFields) {
      if (field.readOnly) continue;
      const value = trimmed[field.key];
      if (!value) found[field.key] = `${field.label} wajib diisi.`;
      else if (field.url && !isHttpUrl(value)) {
        found[field.key] = `${field.label} harus berupa tautan yang diawali http:// atau https://.`;
      }
    }

    setErrors(found);
    setSubmitError("");
    if (Object.keys(found).length > 0) return;

    setIsSubmitting(true);

    try {
      if (id !== undefined) await def.update(id, trimmed, { image: imageFile });
      else await def.create?.(trimmed);

      router.push(backHref);
    } catch (error) {
      // Berkas ditolak server (422 = format/isi tidak valid, 413 = melebihi batas unggah server).
      const imageRejected = imageFile !== null && isApiError(error) && (error.status === 422 || error.status === 413);
      setSubmitError(
        imageRejected
          ? "Gambar gagal diunggah. Pastikan formatnya JPG, PNG, atau WebP dan ukurannya maksimal 10 MB."
          : "Gagal menyimpan data. Silakan coba lagi.",
      );
      setIsSubmitting(false);
    }
  }

  const title = isEdit ? def.titleEdit : (def.titleAdd ?? def.titleEdit);
  const previewUrl = newPreviewUrl ?? currentImage?.url ?? null;

  return (
    <main className="min-h-dvh bg-cream px-6 py-6 sm:px-8 sm:py-8">
      <div className="flex min-h-[calc(100dvh-3rem)] items-center justify-center sm:min-h-[calc(100dvh-4rem)]">
        <section className="w-full max-w-[1032px] rounded-[24px] bg-white px-6 py-9 shadow-[0_4px_14px_rgba(0,0,0,0.30)] sm:px-10 sm:py-11 md:px-[70px] md:py-[56px]">
          <h1 className="mb-6 font-heading text-[32px] leading-[1.1] font-normal tracking-normal text-forest sm:mb-8 sm:text-[40px]">
            {title}
          </h1>

          {loadState === "loading" && (
            <p role="status" className="text-[16px] font-light text-[#222222]">
              Memuat data...
            </p>
          )}

          {(loadState === "not-found" || loadState === "error") && (
            <div className="space-y-3">
              <p role="alert" className="text-[16px] font-light text-red-500">
                * {loadState === "not-found" ? "Data tidak ditemukan." : "Gagal memuat data."}
              </p>
              <Link href={backHref} className="text-[16px] font-medium text-[#4F7060] hover:underline">
                Kembali ke Kelola Informasi
              </Link>
            </div>
          )}

          {loadState === "ready" && (
            <form onSubmit={handleSubmit} noValidate>
              <div className="space-y-4">
                {visibleFields.map((field) => {
                  const fieldId = `info-${field.key}`;
                  const error = errors[field.key];
                  const hintText = typeof field.hint === "function" ? field.hint(id) : field.hint;
                  const describedBy =
                    [hintText ? `${fieldId}-hint` : null, error ? `${fieldId}-error` : null].filter(Boolean).join(" ") ||
                    undefined;
                  const className = `${fieldBase} ${field.readOnly ? "cursor-not-allowed opacity-70" : ""} ${
                    error ? "border-red-500 focus:ring-red-500/20" : "border-forest focus:ring-forest/20"
                  }`;

                  const shared = {
                    id: fieldId,
                    name: field.key,
                    value: values[field.key] ?? "",
                    maxLength: field.maxLength,
                    readOnly: field.readOnly,
                    "aria-invalid": Boolean(error),
                    "aria-describedby": describedBy,
                  };

                  const onChange = (value: string) => {
                    setValues((current) => ({ ...current, [field.key]: value }));
                    setErrors((current) => ({ ...current, [field.key]: "" }));
                  };

                  return (
                    <div key={field.key}>
                      <label htmlFor={fieldId} className="mb-2 block text-[18px] leading-[30px] font-light text-forest">
                        {field.label}
                      </label>

                      {field.multiline ? (
                        <textarea
                          {...shared}
                          onChange={(event) => onChange(event.target.value)}
                          className={`min-h-[107px] resize-y py-3 ${className}`}
                        />
                      ) : (
                        <input
                          {...shared}
                          type="text"
                          inputMode={field.url ? "url" : undefined}
                          autoComplete="off"
                          onChange={(event) => onChange(event.target.value)}
                          className={`h-[58px] ${className}`}
                        />
                      )}

                      {hintText && <FieldHint id={`${fieldId}-hint`}>{hintText}</FieldHint>}

                      {error && (
                        <p id={`${fieldId}-error`} role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
                          * {error}
                        </p>
                      )}
                    </div>
                  );
                })}

                {hasImageField && def.image && (
                  <div>
                    <p className="mb-2 block text-[18px] leading-[30px] font-light text-forest">{def.image.label}</p>

                    <div className="relative aspect-[4/3] w-full max-w-[420px] overflow-hidden rounded-[7px] border border-forest bg-cream">
                      {previewUrl && (
                        <Image
                          src={previewUrl}
                          alt="Pratinjau gambar section"
                          fill
                          unoptimized
                          sizes="420px"
                          className="object-cover"
                        />
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        aria-describedby="info-image-hint"
                        className="inline-flex h-8 items-center gap-3 rounded-full border border-[#4F7060]/70 px-4 text-[16px] text-[#4F7060]/90 transition hover:bg-[#4F7060]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2"
                      >
                        <Icon name="upload" className="size-5" />
                        {imageFile ? "Pilih Gambar Lain" : "Upload Gambar"}
                      </button>
                      {imageFile && (
                        <span className="text-[14px] leading-5 font-light break-all text-forest/70">{imageFile.name}</span>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={ACCEPTED_IMAGE_TYPES.join(",")}
                      onChange={handleImageChange}
                      className="sr-only"
                      tabIndex={-1}
                      aria-hidden="true"
                    />

                    <FieldHint id="info-image-hint">
                      {IMAGE_HINT} Disarankan foto landscape (mis. 1600 × 1200 px); bagian yang berlebih dipotong otomatis
                      agar pas dengan tampilan di website.
                    </FieldHint>

                    {imageFile ? (
                      <FieldHint className="text-[#4F7060]">
                        Gambar baru belum tersimpan. Tekan “Simpan Perubahan” untuk menerapkannya.
                      </FieldHint>
                    ) : (
                      currentImage &&
                      !currentImage.isCustom && <FieldHint>Saat ini memakai gambar bawaan Bale Hong.</FieldHint>
                    )}

                    {imageError && (
                      <p role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
                        * {imageError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-[26px]">
                <Link
                  href={backHref}
                  className="flex h-[50px] items-center justify-center rounded-full border border-[#4F7060] bg-white px-4 text-[18px] leading-[30px] font-medium text-[#4F7060] transition hover:bg-[#4F7060]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2"
                >
                  Batalkan Perubahan
                </Link>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-[50px] rounded-full bg-[#4F7060] px-4 text-[18px] leading-[30px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>

              {submitError && (
                <p role="alert" className="mt-3 text-center text-[16px] leading-6 font-light text-red-500">
                  * {submitError}
                </p>
              )}
            </form>
          )}
        </section>
      </div>
    </main>
  );
}