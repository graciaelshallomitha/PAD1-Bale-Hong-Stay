"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import Icon from "@/components/admin/ui/Icon";
import { isApiError } from "@/lib/api/errors";
import {
  GALLERY_CATEGORIES,
  addGalleryImage,
  getGalleryImage,
  updateGalleryImage,
} from "@/lib/admin/gallery";
import type { GalleryCategory, GalleryImage } from "@/lib/admin/gallery";
import {
  ACCEPTED_IMAGE_TYPES,
  IMAGE_HINT,
  readImageSize,
  validateImageFile,
} from "@/lib/admin/imageUpload";

type GalleryImageFormProps = { mode: "add" } | { mode: "edit"; imageId: string };

type LoadState = "loading" | "ready" | "not-found" | "error";
type FormErrors = { file?: string; category?: string };

// One form for both "Tambah Gambar" and "Edit Gambar": the design is the
// same card, only the title, the button label and the layout of the upload
// button differ.
export default function GalleryImageForm(props: GalleryImageFormProps) {
  const router = useRouter();
  const isEdit = props.mode === "edit";
  const imageId = props.mode === "edit" ? props.imageId : null;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loadState, setLoadState] = useState<LoadState>(isEdit ? "loading" : "ready");
  const [existing, setExisting] = useState<GalleryImage | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [newPreviewUrl, setNewPreviewUrl] = useState<string | null>(null);
  const [category, setCategory] = useState<GalleryCategory | "">("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit mode: load the image being edited.
  // (Data diambil dari API lewat token di browser, jadi ini harus berjalan di klien.)
  useEffect(() => {
    if (!imageId) return;
    let ignore = false;

    getGalleryImage(imageId)
      .then((found) => {
        if (ignore) return;
        if (!found) {
          setLoadState("not-found");
          return;
        }
        setExisting(found);
        setCategory(found.category ?? ""); // null = kategori di BE tidak dikenal: admin memilih ulang
        setLoadState("ready");
      })
      .catch(() => {
        if (!ignore) setLoadState("error");
      });

    return () => {
      ignore = true;
    };
  }, [imageId]);

  // Free the preview URL we created when it is replaced or the page closes.
  // (Only OUR preview URL: `existing.url` belongs to the stored image.)
  useEffect(() => {
    return () => {
      if (newPreviewUrl) URL.revokeObjectURL(newPreviewUrl);
    };
  }, [newPreviewUrl]);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = ""; // lets the user pick the same file again
    if (!picked) return;

    const problem = validateImageFile(picked);
    if (problem) {
      setErrors((current) => ({ ...current, file: problem }));
      return;
    }

    try {
      const size = await readImageSize(picked);
      setFile(picked);
      setDimensions(size);
      setNewPreviewUrl(URL.createObjectURL(picked));
      setErrors((current) => ({ ...current, file: undefined }));
    } catch {
      setErrors((current) => ({ ...current, file: "File tidak dapat dibaca sebagai gambar." }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const found: FormErrors = {};
    if (!isEdit && !file) found.file = "Gambar wajib dipilih.";
    if (!category) found.category = "Kategori gambar wajib dipilih.";

    setErrors(found);
    setSubmitError("");
    if (Object.keys(found).length > 0 || !category) return;

    setIsSubmitting(true);

    try {
      if (imageId) {
        await updateGalleryImage(imageId, {
          category,
          ...(file && dimensions ? { file, ...dimensions } : {}),
        });
      } else if (file && dimensions) {
        await addGalleryImage({ file, category, ...dimensions });
      }

      router.push("/admin/gallery");
    } catch (error) {
      // Pesan dari server (mis. "ukuran gambar maksimal 10 MB") lebih berguna daripada pesan umum.
      setSubmitError(isApiError(error) ? error.message : "Gagal menyimpan gambar. Silakan coba lagi.");
      setIsSubmitting(false);
    }
  }

  const title = isEdit ? "Edit Gambar" : "Tambah Gambar";
  const previewUrl = newPreviewUrl ?? existing?.url ?? null;
  // Design: the upload button sits INSIDE the box on "Tambah" (while empty),
  // and BELOW the box on "Edit" (and once a preview exists).
  const buttonBelow = isEdit || previewUrl !== null;

  const uploadButton = (
    <button
      type="button"
      onClick={() => fileInputRef.current?.click()}
      aria-describedby="gallery-file-hint"
      className={`inline-flex items-center gap-3 rounded-full border border-[#4F7060]/70 text-[#4F7060]/90 transition hover:bg-[#4F7060]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 ${
        buttonBelow ? "h-8 px-4 text-[16px]" : "h-14 px-7 text-[20px]"
      }`}
    >
      <Icon name="upload" className={buttonBelow ? "size-5" : "size-6"} />
      Upload Gambar
    </button>
  );

  return (
    <main className="min-h-dvh bg-cream px-6 py-6 sm:px-8 sm:py-8">
      <div className="flex min-h-[calc(100dvh-3rem)] items-center justify-center sm:min-h-[calc(100dvh-4rem)]">
        <section className="w-full max-w-[1032px] rounded-[24px] bg-white px-6 py-9 shadow-[0_4px_14px_rgba(0,0,0,0.30)] sm:px-10 sm:py-11 md:px-[70px] md:py-[56px]">
          <h1 className="mb-6 font-heading text-[32px] leading-[1.1] font-normal tracking-normal text-forest sm:mb-8 sm:text-[40px]">
            {title}
          </h1>

          {loadState === "loading" && (
            <p role="status" className="text-[16px] font-light text-[#222222]">
              Memuat gambar...
            </p>
          )}

          {(loadState === "not-found" || loadState === "error") && (
            <div className="space-y-3">
              <p role="alert" className="text-[16px] font-light text-red-500">
                * {loadState === "not-found" ? "Gambar tidak ditemukan." : "Gagal memuat gambar."}
              </p>
              <Link href="/admin/gallery" className="text-[16px] font-medium text-[#4F7060] hover:underline">
                Kembali ke Kelola Gallery
              </Link>
            </div>
          )}

          {loadState === "ready" && (
            <form onSubmit={handleSubmit} noValidate>
              <div className="relative flex h-[164px] items-center justify-center overflow-hidden rounded-[7px] border border-forest bg-white">
                {previewUrl && (
                  <Image
                    src={previewUrl}
                    alt="Pratinjau gambar"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                )}
                {!buttonBelow && uploadButton}
              </div>

              {buttonBelow && <div className="mt-4">{uploadButton}</div>}

              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES.join(",")}
                onChange={handleFileChange}
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
              />

              <p id="gallery-file-hint" className="mt-2 text-[14px] leading-5 font-light text-forest/70">
                {IMAGE_HINT}
              </p>

              {errors.file && (
                <p role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
                  * {errors.file}
                </p>
              )}

              <div className="relative mt-5">
                {/* The design has no visible label: the placeholder acts as one,
                    so we keep a screen-reader-only <label>. */}
                <label htmlFor="gallery-category" className="sr-only">
                  Kategori Gambar
                </label>

                <select
                  id="gallery-category"
                  name="category"
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value as GalleryCategory);
                    setErrors((current) => ({ ...current, category: undefined }));
                  }}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "gallery-category-error" : undefined}
                  className={`h-[58px] w-full appearance-none rounded-[7px] border bg-white px-4 pr-12 text-[18px] leading-[30px] font-light text-[#222222] outline-none transition focus:ring-2 ${
                    errors.category
                      ? "border-red-500 focus:ring-red-500/20"
                      : "border-forest focus:ring-forest/20"
                  }`}
                >
                  <option value="" disabled>
                    Kategori Gambar
                  </option>
                  {GALLERY_CATEGORIES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-4 size-6 -translate-y-1/2 text-forest"
                >
                  <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {errors.category && (
                <p id="gallery-category-error" role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
                  * {errors.category}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-9 h-[50px] w-full rounded-full bg-[#4F7060] px-4 text-[18px] leading-[30px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus:ring-2 focus:ring-[#4F7060]/30 focus:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Menyimpan..." : isEdit ? "Edit Gambar" : "Tambahkan Gambar"}
              </button>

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