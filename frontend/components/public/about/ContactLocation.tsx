import Image from "next/image";
import { MapPin } from "lucide-react";
import { getAboutData } from "@/lib/data/profile";
import { getMapInfo } from "@/lib/data/info";

export default async function ContactLocation() {
  // Kontak dari admin (Kelola Informasi, Kontak); data statis sebagai cadangan.
  const { title, items, mapsLink: fallbackMapsLink, mapsEmbed: fallbackMapsEmbed } = (await getAboutData()).contact;

  // Peta dan link maps dari admin (Kelola Informasi, Lokasi); data statis sebagai cadangan.
  const map = await getMapInfo();
  const mapsEmbed = map.embedUrl ?? fallbackMapsEmbed;
  const mapsLink = map.mapsUrl ?? fallbackMapsLink;

  return (
    <section className="bg-cream py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1140px] px-6 sm:px-8">
        {/* H3: Crimson Pro 36px light italic */}
        <h2 className="font-heading text-[32px] font-light italic tracking-[0.03em] text-brand sm:text-[36px]">
          {title}
        </h2>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Kiri: kontak */}
          <ul className="flex flex-col gap-8">
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-6"
                >
                  <span
                    role="img"
                    aria-label={item.alt}
                    className="inline-block size-8 shrink-0 bg-brand"
                    style={{
                      WebkitMaskImage: `url(${item.icon})`,
                      maskImage: `url(${item.icon})`,
                      WebkitMaskRepeat: "no-repeat",
                      maskRepeat: "no-repeat",
                      WebkitMaskPosition: "center",
                      maskPosition: "center",
                      WebkitMaskSize: "contain",
                      maskSize: "contain",
                    }}
                  />
                  <span className="text-[20px] font-medium tracking-[0.03em] text-brand transition-opacity group-hover:opacity-70 sm:text-[24px]">
                    {item.label}
                  </span>
                </a>
              </li>
            ))}

            {/* Tombol Google Maps */}
            <li className="flex items-center gap-6">
              <MapPin aria-hidden className="size-8 shrink-0 text-brand" strokeWidth={1.5} />
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-[44px] items-center justify-center rounded-full bg-gold px-10 text-[18px] font-medium tracking-[0.03em] text-white transition-shadow hover:shadow-lg"
              >
                Buka Google Maps
              </a>
            </li>
          </ul>

          {/* Kanan: peta */}
          <div className="overflow-hidden rounded-xl shadow-md">
            <iframe
              title="Lokasi Bale Hong Stay & Kost Eksklusif di Google Maps"
              src={mapsEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="block h-[300px] w-full border-0 sm:h-[360px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
} 