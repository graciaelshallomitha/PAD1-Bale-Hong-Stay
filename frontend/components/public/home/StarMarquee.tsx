// components/public/home/StarMarquee.tsx
// star-ornament.png = 1 strip penuh (bintang tersusun beragam), jadi strip-nya yang diulang, bukan 1 bintang.
// Track = 2 "setengah", masing-masing berisi 2 strip. Animasi menggeser -50% → 0, jadi setengah pertama
// bergeser tepat ke posisi setengah kedua dan loop tidak terlihat melompat.
export default function StarMarquee() {
  return (
    <div aria-hidden className="overflow-hidden py-8">
      <div className="animate-marquee-right flex w-max">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {[0, 1].map((copy) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={copy}
                src="/icons/publicpage/star-ornament.webp"      
                alt=""
                className="h-auto w-auto max-w-none shrink-0"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
} 