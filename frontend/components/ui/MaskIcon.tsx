// components/ui/MaskIcon.tsx
/**
 * Icon PNG yang WARNANYA MENGIKUTI TEKS (currentColor).
 * PNG dipakai sebagai "cetakan" (CSS mask) lalu diisi warna teks, jadi icon kuning/putih/hitam
 * otomatis berwarna sama dengan teks di sekitarnya (atur lewat text-forest, text-brand, dst. di induknya).
 * Syarat: PNG berlatar transparan. Jika tampil sebagai kotak penuh, ekspor ulang dengan latar transparan.
 */
export default function MaskIcon({ src, className = "h-6 w-6" }: { src: string; className?: string }) {
  const mask = `url("${src}")`;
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