type Props = {
  children: string;
  /** true = garis di kiri dan kanan (layout center). false = garis di kiri saja. */
  centered?: boolean;
  className?: string;
};

export default function SectionEyebrow({ children, centered = false, className = "" }: Props) {
  return (
    <div
      className={`flex items-center gap-3 text-[18px] font-light text-gold ${
        centered ? "justify-center" : ""
      } ${className}`}
    >
      <span aria-hidden className="h-px w-10 bg-gold" />
      <span>{children}</span>
      {centered && <span aria-hidden className="h-px w-10 bg-gold" />}
    </div>
  );
} 