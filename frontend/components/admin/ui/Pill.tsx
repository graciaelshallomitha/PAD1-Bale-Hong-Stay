"use client";

import Link from "next/link";
import type { ReactNode } from "react";

// One single-line, horizontally scrollable row of pill buttons.
// The negative margin / padding lets the row bleed to the screen edge on
// mobile, so a cut-off pill hints that there is more to scroll.
export function PillRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-6 -my-1 flex gap-2 overflow-x-auto px-6 py-1 [scrollbar-width:none] sm:mx-0 sm:gap-4 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      {children}
    </div>
  );
}

type PillProps = {
  children: ReactNode;
  onClick?: () => void;
  // With `href` the pill is a real link (navigates to another page).
  href?: string;
  active?: boolean;
  // true  -> a selectable option (announces pressed state)
  // false -> a plain action / link such as "+ Tambah Kamar"
  toggle?: boolean;
};

export function Pill({
  children,
  onClick,
  href,
  active = false,
  toggle = true,
}: PillProps) {
  const className = `inline-flex h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-[#4F7060] px-4 text-[15px] font-medium tracking-wide transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F7060]/40 focus-visible:ring-offset-2 ${
    active
      ? "bg-[#4F7060] text-white"
      : "bg-transparent text-[#4F7060] hover:bg-[#4F7060]/10"
  }`;

  if (href) {
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={className}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={toggle ? active : undefined}
      onClick={(event) => {
        onClick?.();
        event.currentTarget.scrollIntoView({
          behavior: "smooth",
          inline: "nearest",
          block: "nearest",
        });
      }}
      className={className}
    >
      {children}
    </button>
  );
}