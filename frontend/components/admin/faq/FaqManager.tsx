"use client";

import { useEffect, useState } from "react";

import FaqCard from "@/components/admin/faq/FaqCard";
import { PageContent, PageHeader } from "@/components/admin/layout/PageHeader";
import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import FloatingAddButton from "@/components/admin/ui/FloatingAddButton";
import { deleteFaq, getFaqs } from "@/lib/admin/faq";
import type { Faq } from "@/lib/admin/faq";

export default function FaqManager() {
  const [faqs, setFaqs] = useState<Faq[] | null>(null); // null = loading
  const [pending, setPending] = useState<Faq | null>(null); // awaiting delete confirmation
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    getFaqs()
      .then((data) => {
        if (!ignore) setFaqs(data);
      })
      .catch(() => {
        if (!ignore) setError("Gagal memuat FAQ. Silakan muat ulang halaman.");
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function handleConfirmDelete() {
    if (!pending) return;

    const target = pending;
    setIsDeleting(true);
    setError("");

    try {
      await deleteFaq(target.id);
      setFaqs((current) => current?.filter((faq) => faq.id !== target.id) ?? current);
    } catch {
      setError("Gagal menghapus FAQ. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
      setPending(null);
    }
  }

  return (
    <>
      <PageHeader title="Kelola FAQ" />

      <PageContent>
        {error && (
          <p role="alert" className="mb-4 text-[16px] leading-6 font-light text-red-500">
            * {error}
          </p>
        )}

        {faqs === null ? (
          !error && (
            <p role="status" className="text-[16px] font-light text-[#222222]">
              Memuat FAQ...
            </p>
          )
        ) : faqs.length === 0 ? (
          <p className="text-[16px] font-light text-[#222222]">Belum ada FAQ.</p>
        ) : (
          // The right padding keeps a free lane for the floating "+" button on
          // narrow screens, so it never covers the edit/delete buttons.
          <ul className="max-w-[814px] space-y-5 pr-14 sm:pr-16 xl:pr-0">
            {faqs.map((faq) => (
              <li key={faq.id}>
                <FaqCard faq={faq} onDelete={setPending} />
              </li>
            ))}
          </ul>
        )}
      </PageContent>

      {faqs !== null && <FloatingAddButton href="/admin/faq/tambah" label="Tambah FAQ" />}

      <ConfirmDialog
        open={pending !== null}
        title="Hapus FAQ?"
        description="FAQ yang dihapus tidak dapat ditampilkan kembali."
        confirmLabel="Hapus"
        isLoading={isDeleting}
        onClose={() => setPending(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}