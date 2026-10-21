import Image from "next/image";

// Satu "set" bintang diduplikasi 2x. Animasi menggeser -50% -> 0 sehingga loop tanpa lompatan.
export default function StarMarquee() {
  const set = Array.from({ length: 24 });
  return (
    <div aria-hidden className="overflow-hidden py-8">
      <div className="animate-marquee-right flex w-max">
        {[0, 1].map((n) => (
          <div key={n} className="flex shrink-0 gap-12 pr-12">
            {set.map((_, i) => (<Image key={i} src="/icons/publicpage/star-ornament.png" alt="" width={22} height={22} />))}
          </div>
        ))}
      </div>
    </div>
  );
} 