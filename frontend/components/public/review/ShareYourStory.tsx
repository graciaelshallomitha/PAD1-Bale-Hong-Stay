import Link from "next/link";

export default function ShareYourStory() {
  return (
    <section className="bg-espresso px-6 py-20 text-center sm:px-8 lg:px-[60px] lg:py-28">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-h1 text-gold">Share your story</h2>
        <p className="text-b1 mt-6 text-white">
          Kami ingin mendengar pengalamanmu. Bagikan ulasan dan kesanmu selama menginap di Bale Hong.
        </p>
        <Link
          href="/review/new"
          className="mt-10 inline-flex h-[42px] items-center justify-center rounded-full bg-gold px-8 font-sans text-lg font-medium text-white shadow-md transition-colors hover:bg-gold-text"
        >
          Tambah Review
        </Link>
      </div>
    </section>
  );
} 