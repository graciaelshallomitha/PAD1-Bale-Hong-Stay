"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import ConfirmDialog from "@/components/admin/ui/ConfirmDialog";
import FloatingAddButton from "@/components/admin/ui/FloatingAddButton";

type ManagedListProps<T extends { id: string }> = {
  // Pass STABLE functions (defined outside any component, e.g. `facilities.list`):
  // a new function on every render would make the effect below reload forever.
  load: () => Promise<T[]>;
  remove?: (id: string) => Promise<void>; // without it, rows cannot be deleted
  confirm?: { title: string; description: string };
  renderItem: (item: T, requestDelete: () => void) => ReactNode;
  emptyText: string;
  loadingText: string;
  add?: { href: string; label: string }; // shows the floating round "+" button
  header?: ReactNode; // e.g. column titles, shown above a non-empty list
  className?: string; // width / spacing of the <ul>
};

// Loading, error, empty state, delete confirmation and the floating "+"
// button: the same for every list of Kelola Informasi, so it lives here once.
export default function ManagedList<T extends { id: string }>({
  load,
  remove,
  confirm,
  renderItem,
  emptyText,
  loadingText,
  add,
  header,
  className = "max-w-[640px] space-y-2.5",
}: ManagedListProps<T>) {
  const [items, setItems] = useState<T[] | null>(null); // null = loading
  const [pending, setPending] = useState<T | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    load()
      .then((data) => {
        if (!ignore) setItems(data);
      })
      .catch(() => {
        if (!ignore) setError("Gagal memuat data. Silakan muat ulang halaman.");
      });

    return () => {
      ignore = true;
    };
  }, [load]);

  async function handleConfirmDelete() {
    if (!pending || !remove) return;

    const target = pending;
    setIsDeleting(true);
    setError("");

    try {
      await remove(target.id);
      setItems((current) => current?.filter((item) => item.id !== target.id) ?? current);
    } catch {
      setError("Gagal menghapus data. Silakan coba lagi.");
    } finally {
      setIsDeleting(false);
      setPending(null);
    }
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-4 text-[16px] leading-6 font-light text-red-500">
          * {error}
        </p>
      )}

      {items === null ? (
        !error && (
          <p role="status" className="text-[16px] font-light text-[#222222]">
            {loadingText}
          </p>
        )
      ) : items.length === 0 ? (
        <p className="text-[16px] font-light text-[#222222]">{emptyText}</p>
      ) : (
        <>
          {header}
          <ul className={className}>
            {items.map((item) => (
              <li key={item.id}>{renderItem(item, () => setPending(item))}</li>
            ))}
          </ul>
        </>
      )}

      {items !== null && add && <FloatingAddButton href={add.href} label={add.label} />}

      {remove && (
        <ConfirmDialog
          open={pending !== null}
          title={confirm?.title ?? "Hapus Data?"}
          description={confirm?.description ?? "Data yang dihapus tidak dapat ditampilkan kembali."}
          confirmLabel="Hapus"
          isLoading={isDeleting}
          onClose={() => setPending(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </>
  );
}