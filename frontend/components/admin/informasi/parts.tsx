"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import Icon from "@/components/admin/ui/Icon";

// Small building blocks shared by every tab of Kelola Informasi.

const actionClass =
  "flex size-[43px] shrink-0 items-center justify-center rounded-[6px] border border-forest text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2";

export function EditLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} title={label} className={actionClass}>
      <Icon name="edit" className="size-7" />
    </Link>
  );
}

export function DeleteButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-haspopup="dialog"
      className={actionClass}
    >
      <Icon name="trash" className="size-7" />
    </button>
  );
}

export function FieldLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={`mb-0.5 text-[18px] leading-6 font-medium text-[#4F7060] ${className}`}>
      {children}
    </p>
  );
}

// Keterangan kecil di bawah sebuah kolom (format yang diterima, contoh, di mana nilainya tampil).
// Gayanya sama dengan keterangan di Kelola Konten.
export function FieldHint({
  children,
  id,
  className = "",
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <p id={id} className={`mt-1 text-[14px] leading-5 font-light text-forest/70 ${className}`}>
      {children}
    </p>
  );
}

// A read-only value. Plain text only (React escapes it); it grows with long
// text instead of cutting it off.
export function ValueBox({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`min-h-[43px] rounded-[6px] border border-forest px-4 py-[9px] text-[18px] leading-6 font-light break-words text-[#222222] ${className}`}
    >
      {children}
    </div>
  );
}