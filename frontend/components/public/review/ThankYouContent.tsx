"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const FLAG_KEY = "review_submitted";

// sessionStorage tidak punya event untuk perubahan di tab yang sama,
// dan flag ini hanya ditulis oleh form sebelum navigasi, jadi tidak perlu subscribe.
const subscribe = () => () => {};
const getSnapshot = () => sessionStorage.getItem(FLAG_KEY) === "1";
const getServerSnapshot = () => false; // di server sessionStorage tidak ada

export default function ThankYouContent() {
  const router = useRouter();
  const allowed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    // Baca langsung dari storage, bukan dari `allowed`: saat hydration,
    // render pertama memakai getServerSnapshot (false) sehingga bisa salah redirect.
    if (sessionStorage.getItem(FLAG_KEY) !== "1") {
      router.replace("/review");
    }
  }, [router]);

  if (!allowed) return null;

  return (
    <section className="bg-cream px-6 py-16 sm:px-8 lg:px-[60px] lg:py-20">
      <div className="mx-auto w-full max-w-[524px] rounded-[2rem] bg-white px-6 py-10 text-center shadow-[0_4px_16px_rgba(0,0,0,0.12)] sm:px-10">
        <h1 className="text-h1 text-gold">Thank You!</h1>
        <p className="text-b2 mt-8 text-forest">
          Terima kasih telah meluangkan waktu untuk berbagi pengalaman selama berada di Bale Hong.
          Ulasan Anda sangat berarti bagi kami dan menjadi motivasi untuk terus memberikan pelayanan
          terbaik.
        </p>
        <p className="text-b2 mt-8 text-forest">
          Kami berharap dapat menyambut Anda kembali di Bale Hong pada kesempatan berikutnya.
        </p>
        <Link
          href="/review"
          onClick={() => sessionStorage.removeItem(FLAG_KEY)}
          className="mt-8 inline-flex h-[38px] w-full items-center justify-center rounded-full bg-brand font-sans text-lg font-medium text-white transition-shadow hover:shadow-md"
        >
          Kembali
        </Link>
      </div>
    </section>
  );
} 