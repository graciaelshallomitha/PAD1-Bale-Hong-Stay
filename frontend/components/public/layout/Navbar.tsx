"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { NAV_LINKS, ROUTES } from "@/lib/constants/navigation";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Kunci scroll body saat sidebar mobile terbuka
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const linkClass = (href: string) =>
    `font-body text-[15px] transition-colors hover:text-brand ${pathname === href ? "font-medium text-brand" : "text-brand/70"}`;

  return (
    <>
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur">
      {/* 3 kolom: logo kiri | link tengah | CTA kanan. Di mobile: kosong | logo tengah | ikon kanan */}
      <Container className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center">
        <span className="lg:hidden" />
        <Link href="/" className="justify-self-center lg:col-start-1 lg:justify-self-start">
          <Image src="/images/logo-balehong.png" alt="Bale Hong" width={150} height={48} priority />
        </Link>

        <nav className="hidden items-center gap-9 lg:flex">
          {NAV_LINKS.map((l) => (<Link key={l.href} href={l.href} className={linkClass(l.href)}>{l.label}</Link>))}
        </nav>

        <div className="justify-self-end">
          <div className="hidden lg:block">
            <Button href={ROUTES.booking}>Booking</Button>
          </div>
          <button onClick={() => setOpen(true)} aria-label="Buka menu" className="p-2 text-brand lg:hidden"><Menu size={26} /></button>
        </div>
      </Container>
    </header>

      {/* Sidebar mobile, muncul dari kanan (sama seperti sidebar admin) */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-black/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
        <aside className={`absolute right-0 top-0 flex h-full w-[280px] flex-col bg-forest p-6 transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
          <button onClick={() => setOpen(false)} aria-label="Tutup menu" className="self-end p-1 text-white"><X size={26} /></button>
          <nav className="mt-6 flex flex-col gap-5">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                className={`font-body text-lg ${pathname === l.href ? "text-gold" : "text-white"}`}>{l.label}</Link>
            ))}
          </nav>
          <Button href={ROUTES.booking} variant="gold" onClick={() => setOpen(false)} className="mt-auto">Booking</Button>
        </aside>
      </div>
    </>
  );
} 