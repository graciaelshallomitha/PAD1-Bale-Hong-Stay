// components/public/FacilityIcon.tsx
import { getFacilityIcon } from "@/lib/constants/facility-icons";

/**
 * Icon fasilitas yang WARNANYA MENGIKUTI TEKS (currentColor).
 * Trik: PNG dipakai sebagai "cetakan" (CSS mask) dan diisi warna teks. Hanya bentuk (alpha) PNG yang dipakai,
 * jadi icon kuning/putih/apa pun otomatis berwarna sama dengan teks di sebelahnya.
 * Syarat: PNG harus berlatar transparan. Jika icon tampil sebagai kotak penuh, ekspor ulang dengan latar transparan.
 */
export default function FacilityIcon({ name, className = "h-8 w-8" }: { name: string; className?: string }) {
  const mask = `url("${getFacilityIcon(name)}")`;
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        maskImage: mask,
        WebkitMaskImage: mask,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }}
    />
  );
} 