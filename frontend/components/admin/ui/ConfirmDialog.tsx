"use client";

import { useEffect, useId, useRef } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  loadingLabel?: string;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

// Generic two-choice confirmation popup, built on the native <dialog> element.
// showModal() gives us: focus trap, Escape to close, inert page behind it,
// top-layer rendering (no z-index fights) and correct accessibility semantics.
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Kembali",
  loadingLabel = "Memproses...",
  isLoading,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Sync React state (open) -> imperative browser API (showModal / close).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={onClose} // also fires after Escape, keeping React state in sync
      onCancel={(event) => {
        // Do not allow Escape while a request is running.
        if (isLoading) event.preventDefault();
      }}
      onClick={(event) => {
        // A click on the dimmed backdrop targets the <dialog> itself.
        if (event.target === event.currentTarget && !isLoading) onClose();
      }}
      // m-auto is required: Tailwind's reset sets margin: 0, which would pin
      // the dialog to the top-left instead of centering it.
      className="m-auto w-[calc(100%-3rem)] max-w-[752px] rounded-[24px] bg-white p-0 text-forest shadow-[0_4px_14px_rgba(0,0,0,0.30)] backdrop:bg-black/50 sm:w-[calc(100%-4rem)]"
    >
      <div className="px-6 pb-9 pt-12 text-center sm:px-10 md:px-[64px] md:pb-[44px] md:pt-[64px]">
        <h2
          id={titleId}
          className="font-heading text-[32px] leading-[1.1] font-normal tracking-normal sm:text-[40px]"
        >
          {title}
        </h2>

        <p
          id={descriptionId}
          className="mt-6 text-[18px] leading-[28px] font-light text-[#222222] italic sm:text-[20px]"
        >
          {description}
        </p>

        <div className="mx-auto mt-10 grid max-w-[586px] grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-[26px]">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="h-[50px] rounded-full border border-[#4F7060] bg-white px-4 text-[18px] leading-[30px] font-medium text-[#4F7060] transition hover:bg-[#4F7060]/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="h-[50px] rounded-full bg-[#4F7060] px-4 text-[18px] leading-[30px] font-medium text-white transition hover:bg-[#405C4E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? loadingLabel : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
} 