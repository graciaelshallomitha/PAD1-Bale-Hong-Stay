"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Container from "@/components/ui/Container";
import SectionHeading from "@/components/ui/SectionHeading";

// ⚠️ Protokol postMessage TikTok Embed Player (command "play"/"mute", event onStateChange value 0 = selesai)
// ditulis dari pemahaman saya. VERIFIKASI di dokumentasi resmi TikTok sebelum dipakai produksi.
const src = (id: string) => `https://www.tiktok.com/player/v1/${id}?music_info=0&description=0&rel=0`;

export default function SocialMediaSection({ videoIds }: { videoIds: string[] }) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const frames = useRef<(HTMLIFrameElement | null)[]>([]);

  const send = (i: number, type: string) =>
    frames.current[i]?.contentWindow?.postMessage({ "x-tiktok-player": true, type }, "*");

  // Hanya video aktif yang play (dan muted, karena browser memblokir autoplay bersuara)
  const sync = useCallback(() => {
    frames.current.forEach((_, i) => {
      if (i === active && inView) { send(i, "mute"); send(i, "play"); } else send(i, "pause");
    });
  }, [active, inView]);

  useEffect(sync, [sync]);

  // Mulai putar ketika section masuk layar
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Video selesai -> lanjut ke berikutnya, setelah yang terakhir kembali ke pertama
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== "https://www.tiktok.com") return;
      if (e.data?.["x-tiktok-player"] && e.data.type === "onStateChange" && e.data.value === 0
          && e.source === frames.current[active]?.contentWindow) {
        setActive((a) => (a + 1) % videoIds.length);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [active, videoIds.length]);

  const step = (d: number) => setActive((a) => (a + d + videoIds.length) % videoIds.length);

  return (
    <section ref={sectionRef} className="py-16">
      <Container>
        <SectionHeading label="Content" title="Social Media" />
        <div className="relative mt-8">
          {/* Desktop: 3 video sejajar. Mobile: hanya yang aktif tampil */}
          <div className="grid gap-6 md:grid-cols-3">
            {videoIds.map((id, i) => (
              <div key={id} className={`${i === active ? "block" : "hidden md:block"} mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-xl bg-black md:max-w-none`}>
                <iframe
                  ref={(el) => { frames.current[i] = el; }}
                  src={src(id)} title={`TikTok Bale Hong ${i + 1}`} loading="lazy" onLoad={sync}
                  allow="autoplay; fullscreen" className="size-full border-0"
                />
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-center gap-4 md:hidden">
            <button onClick={() => step(-1)} aria-label="Video sebelumnya" className="rounded-full bg-brand p-2 text-white"><ChevronLeft /></button>
            <button onClick={() => step(1)} aria-label="Video berikutnya" className="rounded-full bg-brand p-2 text-white"><ChevronRight /></button>
          </div>
        </div>
      </Container>
    </section>
  );
} 