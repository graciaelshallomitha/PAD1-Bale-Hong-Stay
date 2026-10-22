"use client";

import { useState } from "react";
import { Star } from "lucide-react";

type Props = {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  className?: string;
};

const STAR = "#FFC800"; // kuning bintang di desain (beda dengan token gold)

export default function StarRating({ value, onChange, size = 20, className = "" }: Props) {
  const [hover, setHover] = useState(0);
  const interactive = typeof onChange === "function";
  const active = interactive && hover ? hover : value;

  return (
    <div
      className={`flex items-center justify-center gap-2 ${className}`}
      role={interactive ? "radiogroup" : "img"}
      aria-label={interactive ? "Pilih jumlah bintang" : `${value} dari 5 bintang`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const star = (
          <Star
            size={size}
            color={STAR}
            fill={n <= active ? STAR : "transparent"}
            strokeWidth={1.5}
          />
        );

        if (!interactive) return <span key={n}>{star}</span>;

        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={n === value}
            aria-label={`${n} bintang`}
            onClick={() => onChange(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {star}
          </button>
        );
      })}
    </div>
  );
} 