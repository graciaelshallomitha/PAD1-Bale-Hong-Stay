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
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Image src="/images/logo-balehong-white.png" alt="Bale Hong" width={130} height={60} />
            <p className="mt-4 max-w-[420px] font-body text-sm leading-relaxed text-white/70">{contact.address}</p>
          </div>

          {/* Mobile: Explore & Find Us berdampingan (2 kolom). Desktop: jadi kolom tengah & kanan */}
          <div className="grid grid-cols-2 gap-6 lg:col-span-2 lg:grid-cols-[1fr_1fr]">
            <div>
              <h3 className="font-body text-sm text-gold">Explore</h3>
              <ul className="mt-4 grid grid-flow-col grid-cols-2 grid-rows-3 gap-x-6 gap-y-3 font-body text-sm">
                {NAV_LINKS.map((l) => (<li key={l.href}><Link href={l.href} className="text-white/80 hover:text-gold">{l.label}</Link></li>))}
              </ul>
            </div>
            <div>
              <h3 className="font-body text-sm text-gold">Find Us</h3>
              <ul className="mt-4 space-y-3 font-body text-sm">
                {socials.map((s) => (
                  <li key={s.alt}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 hover:text-gold">
                      <Image src={s.icon} alt={s.alt} width={20} height={20} />
                      <span className="hidden sm:inline">{s.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <p className="mt-10 text-center font-body text-xs text-white/60">© 2026 Bale Hong Stay &amp; Kost Eksklusif</p>
      </Container>
    </footer>
  );
} 