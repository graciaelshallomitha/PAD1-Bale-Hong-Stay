"use client";

import { useRef, useState } from "react";

import Icon from "@/components/admin/ui/Icon";

type EditableFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  numeric?: boolean;
  error?: string;
};

// Spec from the design: input 458 x 43, radius 6, edit button 43 x 43.
// The input is read-only until the edit button is pressed.
export default function EditableField({
  id,
  label,
  value,
  onChange,
  numeric = false,
  error,
}: EditableFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="mb-0.5 block text-[18px] leading-6 text-forest">
        {label}
      </label>

      <div className="flex max-w-[520px] items-center gap-[19px]">
        <input
          ref={inputRef}
          id={id}
          name={id}
          type="text"
          value={value}
          readOnly={!isEditing}
          inputMode={numeric ? "numeric" : undefined}
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) =>
            onChange(numeric ? event.target.value.replace(/\D/g, "") : event.target.value)
          }
          className={`h-[43px] min-w-0 flex-1 rounded-[6px] border px-4 text-[18px] font-light text-[#222222] outline-none transition focus:ring-2 ${
            isEditing ? "bg-white" : "bg-transparent"
          } ${
            error
              ? "border-red-500 focus:ring-red-500/20"
              : "border-forest focus:ring-forest/20"
          }`}
        />

        <button
          type="button"
          onClick={() => {
            setIsEditing(true);
            inputRef.current?.focus();
          }}
          aria-label={`Ubah ${label}`}
          className="flex size-[43px] shrink-0 items-center justify-center rounded-[6px] border border-forest text-forest transition hover:bg-forest/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
        >
          <Icon name="edit" className="size-7" /> 
        </button>
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1 text-[16px] leading-6 font-light text-red-500">
          * {error}
        </p>
      )}
    </div>
  );
}