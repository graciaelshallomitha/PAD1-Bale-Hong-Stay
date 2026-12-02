"use client";

import { useRef, useState } from "react";
import type { ReactNode } from "react";

import Icon from "@/components/admin/ui/Icon";

type InlineEditFieldProps = {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string; // accessible name of the input
  editLabel: string; // accessible name of the pencil button
  errorId: string;
  maxLength: number;
  error?: string;
  inputMode?: "url" | "text";
  placeholder?: string; // contoh isian, tampil saat kolom kosong
  trailing?: ReactNode; // buttons OUTSIDE the box, on the right (e.g. delete)
};

// A text value with the edit icon INSIDE the same bordered box (design).
// The input is read-only until the pencil is pressed.
export default function InlineEditField({
  value,
  onChange,
  ariaLabel,
  editLabel,
  errorId,
  maxLength,
  error,
  inputMode,
  placeholder,
  trailing,
}: InlineEditFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);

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
            value={value}
            readOnly={!isEditing}
            maxLength={maxLength}
            inputMode={inputMode}
            placeholder={placeholder}
            autoComplete="off"
            aria-label={ariaLabel}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => onChange(event.target.value)}
            className="h-[41px] min-w-0 flex-1 bg-transparent px-4 text-[18px] font-light text-[#222222] outline-none"
          />

          <button
            type="button"
            onClick={() => {
              setIsEditing(true);
              inputRef.current?.focus();
            }}
            aria-label={editLabel}
            title="Ubah"
            className="mr-1.5 flex size-[34px] shrink-0 items-center justify-center rounded-[4px] text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          >
            <Icon name="edit" className="size-7" />
          </button>
        </div>

        {trailing}
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
          * {error}
        </p>
      )}
    </div>
  );
}