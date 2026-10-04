type IconProps = {
  name: string; // file name in public/icons/admin/<name>.png
  className?: string;
};

// Renders a single-colour PNG (transparent background) using CSS mask, so the
// icon takes the current text colour (text-white, text-forest, ...).
// Only the alpha channel of the PNG is used; its original colour is ignored.
// A plain <Image> cannot be recoloured with CSS, which we need for the
// active/inactive menu states. Export PNGs at 48px+ so they stay sharp on
// high-DPI screens (they are displayed at 24px).
export default function Icon({ name, className = "size-6" }: IconProps) {
  const url = `url(/icons/admin/${name}.png)`;

  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        maskImage: url,
        WebkitMaskImage: url,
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