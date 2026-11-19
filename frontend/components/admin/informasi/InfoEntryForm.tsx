"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { ENTRY_FORMS, isHttpUrl } from "@/lib/admin/informasiForms";
import type { FormDef, EntryKind, Values } from "@/lib/admin/informasiForms";
import { infoTabHref } from "@/lib/admin/informasiTabs";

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

  const backHref = infoTabHref(def.tab);

  useEffect(() => {
    if (id === undefined) return;
    let ignore = false;

    def
      .load(id)
      .then((loaded) => {
        if (ignore) return;
        if (!loaded) {
          setLoadState("not-found");
          return;
        }
        setValues({ ...emptyValues(def), ...loaded });
        setLoadState("ready");
      })
      .catch(() => {
        if (!ignore) setLoadState("error");
      });

    return () => {
      ignore = true;
    };
  }, [def, id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed: Values = Object.fromEntries(
      def.fields.map((field) => [field.key, (values[field.key] ?? "").trim()]),
    );

    // Client-side validation is for UX only; Laravel must validate again.
    const found: Values = {};
    for (const field of def.fields) {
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
      if (id !== undefined) await def.update(id, trimmed);
      else await def.create?.(trimmed);

      router.push(backHref);
    } catch {
      setSubmitError("Gagal menyimpan data. Silakan coba lagi.");
      setIsSubmitting(false);
    }
  }

  const title = isEdit ? def.titleEdit : (def.titleAdd ?? def.titleEdit);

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
                {def.fields.map((field) => {
                  const fieldId = `info-${field.key}`;
                  const error = errors[field.key];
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
                    "aria-describedby": error ? `${fieldId}-error` : undefined,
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

                      {error && (
                        <p id={`${fieldId}-error`} role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
                          * {error}
                        </p>
                      )}
                    </div>
                  );
                })}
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