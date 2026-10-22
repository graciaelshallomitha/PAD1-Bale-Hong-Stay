// components/public/rooms/RoomLocation.tsx
import { MapPin } from "lucide-react";
import Container from "@/components/ui/Container";
import type { Location } from "@/types/room";

// Tanpa padding vertikal sendiri: jarak antar-section diatur oleh halaman (--section-gap).
export default function RoomLocation({ location }: { location: Location }) {
  return (
    <section>
      <Container>
        <h2 className="font-heading text-3xl italic text-brand lg:text-4xl">Lokasi</h2>
        <div className="mt-8 grid gap-8 lg:grid-cols-[3fr_2fr] lg:items-start lg:gap-16">
          <div className="aspect-[16/9] overflow-hidden rounded-2xl shadow-md">
            <iframe
              src={location.mapEmbedUrl}
              title="Peta lokasi Bale Hong Stay"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full border-0"
            />
          </div>
          <ul className="space-y-6">
            {location.nearby.map((p) => (
              <li key={p.id} className="flex items-start gap-4">
                <MapPin aria-hidden strokeWidth={1.25} className="mt-1 size-6 shrink-0 text-forest" />
                <div>
                  <p className="font-heading text-xl text-forest">{p.name}</p>
                  <p className="text-sm text-gold-text">{p.distance}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
} 