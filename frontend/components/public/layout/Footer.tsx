import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { NAV_LINKS } from "@/lib/constants/navigation";
import { contact } from "@/lib/data/public";

const socials = [
  { ...contact.instagram, icon: "/icons/publicpage/instagram.png", alt: "Instagram" },
  { ...contact.tiktok, icon: "/icons/publicpage/tiktok.png", alt: "TikTok" },
  { ...contact.whatsapp, icon: "/icons/publicpage/whatsapp.png", alt: "WhatsApp" },
];

export default function Footer() {
  return (
    <footer className="bg-forest pb-6 pt-12 text-white">
      <Container>
        {/* Mobile: 1 kolom (logo+alamat, lalu baris Explore | Find Us).
            Desktop: wrapper "lg:contents" dilebur sehingga Explore & Find Us jadi kolom tengah & kanan. */}
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Image src="/images/logo-balehong-white.png" alt="Bale Hong" width={130} height={60} />
            <p className="mt-6 font-body text-base font-light leading-relaxed text-white/80 lg:max-w-[420px]">{contact.address}</p>
          </div>

          <div className="flex justify-between gap-6 lg:contents">
            <div>
              <h3 className="font-body text-base text-gold">Explore</h3>
              {/* grid-flow-col + 3 baris: Home/Rooms/Review di kolom 1, Gallery/About/FAQ di kolom 2 */}
              <ul className="mt-5 grid grid-flow-col grid-rows-3 gap-x-10 gap-y-4 font-body text-base font-light">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}><Link href={l.href} className="text-white hover:text-gold">{l.label}</Link></li>
                ))}
              </ul>
            </div>

            {/* Mobile: hanya ikon, rata tengah di bawah judul. Desktop: ikon + teks, rata kiri */}
            <div className="flex flex-col items-center lg:items-start">
              <h3 className="font-body text-base text-gold">Find Us</h3>
              <ul className="mt-5 flex flex-col items-center gap-4 lg:items-start">
                {socials.map((s) => (
                  <li key={s.alt}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.alt}
                      className="flex items-center gap-3 font-body text-base font-light text-white hover:text-gold">
                      <Image src={s.icon} alt="" width={26} height={26} />
                      <span className="hidden lg:inline">{s.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-14 text-center font-body text-sm font-light text-white/80">© 2026 Bale Hong Stay &amp; Kost Eksklusif</p>
      </Container>
    </footer>
  );
}