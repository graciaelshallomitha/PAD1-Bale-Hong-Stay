type Props = { label: string; title: string; light?: boolean };

// Pola "—— Label" + judul italic, dipakai di semua section
export default function SectionHeading({ label, title, light = false }: Props) {
  return (
    <div>
      <p className={`flex items-center gap-3 font-body text-sm ${light ? "text-gold" : "text-gold-text"}`}>
        <span className="h-px w-8 bg-gold" /> {label}
      </p>
      <h2 className={`mt-2 font-heading text-[32px] italic md:text-[40px] ${light ? "text-white" : "text-brand"}`}>{title}</h2>
    </div>
  );
} 