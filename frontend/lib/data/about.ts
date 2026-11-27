// DUMMY DATA — nanti diganti dari API (Kelola Informasi: Section Website, Kontak, Lokasi).
// Nama field belum final, sesuaikan dengan kontrak API backend.

export const aboutData = {
  story: {
    eyebrow: "The Story Behind",
    titleLines: ["Bale Hong", "Stay & Kost Eksklusif"],
    description:
      "Kata “bale” merujuk pada tempat singgah dalam tradisi Jawa, sementara “hong” membawa suasana tenang dan teduh. Perpaduan keduanya menjadi dasar Bale Hong dalam menghadirkan hunian yang memadukan kehangatan nuansa Jawa dengan kenyamanan modern.",
    image: "/images/hero-balehong.jpg",  
    imageAlt: "Tampak depan Bale Hong Stay & Kost Eksklusif saat senja",
  },
  vision: {
    eyebrow: "Our Vision",
    quote: "“Menjadi tempat pulang yang tenang bagi setiap perjalanan.”",
  },
  contact: {
    title: "Contact & Lokasi",
    items: [
      {
        id: "whatsapp",
        label: "0882236361771",
        href: "https://wa.me/62882236361771",
        icon: "/icons/publicpage/whatsapp.png", // versi hijau
        alt: "WhatsApp",
      },
      {
        id: "instagram",
        label: "@balehong.stay",
        href: "https://www.instagram.com/balehong.stay",
        icon: "/icons/publicpage/instagram.png",
        alt: "Instagram",
      },
      {
        id: "tiktok",
        label: "@balehong.stay",
        href: "https://www.tiktok.com/@balehong.stay",
        icon: "/icons/publicpage/tiktok.png",
        alt: "TikTok",
      },
    ],
    mapsLink:
      "https://www.google.com/maps/search/?api=1&query=Bale+Hong+Stay+%26+Kost+Eksklusif+Banguntapan",
    // z=19 = zoom dekat sampai pin terlihat. Untuk hasil paling akurat, ganti dengan
    // src dari Google Maps → Share → Embed a map.
    mapsEmbed:
      "https://www.google.com/maps?q=Bale+Hong+Stay+%26+Kost+Eksklusif+Banguntapan&z=19&output=embed",
  },
};

// Nomor cadangan: hanya dipakai bila profil brand dari backend belum memiliki nomor telepon.
export const BOOKING_WHATSAPP_NUMBER = "62882236361771";