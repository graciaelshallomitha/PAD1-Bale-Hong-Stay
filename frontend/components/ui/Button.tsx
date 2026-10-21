import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  brand: "bg-brand text-white hover:bg-brand/90",
  gold: "bg-gold text-espresso hover:bg-gold/90",
  outline: "border border-brand/60 text-brand hover:bg-brand/5",
} as const;

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof variants };

// ⚠️ Ukuran (h-[46px], px-8, text-[15px]) estimasi dari desain, sesuaikan dengan Figma.
export default function Button({ variant = "brand", className = "", ...props }: Props) {
  return (
    <Link
      {...props}
      className={`inline-flex h-[46px] items-center justify-center rounded-full px-8 font-body text-[15px] font-medium transition-colors ${variants[variant]} ${className}`}
    />
  );
} 