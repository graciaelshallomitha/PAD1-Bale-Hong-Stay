# Bale Hong Stay — Frontend (hasil perbaikan audit) 

Next.js (App Router) + Tailwind CSS v4. Terhubung ke backend Laravel lewat `lib/api/client.ts`.

## Menjalankan

```bash
npm install
cp .env.example .env.local      # isi NEXT_PUBLIC_API_URL (mis. http://127.0.0.1:8000/api)
npm run dev                     # http://localhost:3000
npm run typecheck               # tsc --noEmit
npm run lint                    # ESLint (eslint-config-next)
npm test                        # uji integrasi lapisan API (server tiruan, tanpa backend)
npm run build && npm start      # produksi (NEXT_PUBLIC_API_URL wajib diisi)
```

Pasang dengan `npm ci` bila ingin versi persis dari `package-lock.json` (mis. di Docker/CI).

### Uji end-to-end terhadap backend sungguhan (opsional)

`npm run test:e2e` menjalankan modul API frontend yang asli terhadap backend Laravel yang hidup
(kamar, galeri, FAQ, ulasan, kontak, fasilitas, peraturan, tempat terdekat, lokasi, konten TikTok;
22 skenario termasuk penolakan validasi server). Skrip ini **menulis data**, jadi hanya jalankan pada
database uji dan wajib dikonfirmasi eksplisit:

```bash
E2E_CONFIRM=yes E2E_USERNAME=admin_anda E2E_PASSWORD=... npm run test:e2e
# opsional: E2E_API_URL=http://127.0.0.1:8000/api
```

Skrip membersihkan semua data buatannya dan mengembalikan profil brand ke nilai awal.

Butuh Node.js 20.9 atau lebih baru.

## Perbaikan dari audit

| ID | Perbaikan |
|---|---|
| H-01 | Kelola Rooms kini tersimpan ke backend (`lib/admin/rooms.ts`): tambah/ubah kamar, fasilitas, gambar, status, dan harga. Dropdown "Tipe Kamar" di `/booking` mengikuti data kamar. |
| H-02 | Menghapus gambar terakhir tidak mungkin lagi dari FE: form mewajibkan minimal 1 gambar, dan gambar baru diunggah sebelum gambar lama dihapus. (Bug di backend tetap perlu diperbaiki, lihat bawah.) |
| H-03 | `next.config.mjs` dibuat (`images.remotePatterns` dari `NEXT_PUBLIC_API_URL`). Gambar dari alamat lokal/Docker dimuat langsung (`isLocalImageUrl`) karena pengoptimal Next menolak host privat. |
| M-01 | `lib/data/safe.ts`: di produksi, API gagal melempar error sehingga cache ISR lama tetap dipakai, bukan ditimpa halaman kosong. Saat `next build` dan di mode dev, cadangan tetap dipakai agar build/dev tidak gagal. |
| M-02 | `app/error.tsx`, `app/not-found.tsx`, `app/(public)/not-found.tsx`; `/rooms` punya pesan saat kosong. |
| N-01 | `app/(public)/loading.tsx` **dihapus**: dengan file itu halaman `/rooms/{slug-tidak-ada}` mengembalikan HTTP 200 (soft-404); tanpa file itu statusnya 404 yang benar. |
| M-05 | `AdminAuthGuard` memeriksa token ke `/admin/me` saat panel dibuka; token tidak sah dihapus dan diarahkan ke login. |
| M-08 | Link Instagram/TikTok/Maps hanya dipakai bila http/https. |
| L-01 | `default.png` untuk fasilitas tanpa ikon ditambahkan. |
| L-02–L-04 | Logo putih duplikat, `lib/data/facilities.ts`, `AddImageButton.tsx`, halaman nyasar `components/public/review/new/page.tsx`, folder `sidebar/` dan `types/` kosong dihapus; komentar basi diperbarui. |
| L-05 | `LocationTab` melaporkan jelas bila hanya sebagian yang tersimpan. |
| Link booking | Kartu "Cek Harga & Ketersediaan" di detail kamar berisi 4 platform (Traveloka, Agoda, Tiket.com, Booking.com). Link-nya **sama untuk semua kamar** dan ada di `lib/constants/booking-platforms.ts` (tidak ada field link per kamar di admin; untuk mengubah link, edit file itu). Kolom `link_*` di tabel `kamar` pada backend tidak dipakai lagi. |
| N-02 | `package-lock.json` ditambahkan (pakai `npm ci`). |
| N-03 | Export dummy yang tidak dipakai di `lib/data/public.ts` (`facilities`, `reviews`, `faqs`) dihapus; komentar basi diperbarui. `BOOKING_WHATSAPP_NUMBER` tetap ada sebagai nomor cadangan dan kini dijelaskan. |
| ESLint | `eslint.config.mjs` + script `lint`. Hasil awal 6 temuan: `<a>` internal di `not-found.tsx` diganti `Link`; import `Image` yang tak terpakai dihapus; sisanya adalah pengecualian yang disengaja (muat ulang penuh di `error.tsx` dan `redirectToLogin`) dan diberi alasan pada komentar. |
| Lain | `package.json`, `tsconfig.json`, `postcss.config.mjs`, `.env.example`, `.gitignore`, `.gitattributes`; semua file diseragamkan ke LF. Test baru: `rooms.test.ts` (16 pemeriksaan), `audit-fixes.test.ts` (7). |

## Perbaikan tambahan (hasil uji di browser)

Diuji di Chromium headless terhadap backend sungguhan (ukuran layar 390, 768, 1024, 1280, 1440, 1920).

| # | Masalah | Perbaikan |
|---|---|---|
| 1 | Form detail kamar di admin punya field Link Traveloka/Agoda/Tiket.com, padahal halaman publik sudah menampilkan keempat link. | Field dihapus dari form, payload simpan, validasi, dan pemetaan data publik. Link publik selalu dari `booking-platforms.ts`. |
| 2 | Muat ulang halaman admin (atau membukanya langsung) selalu kembali ke login walau token tersimpan. | `AdminAuthGuard` menganggap hasil render server ("belum tahu") sebagai "tanpa token". Kini ada tiga keadaan (`unknown`/`authed`/`anon`) dan hanya `anon` yang diarahkan ke login. Tanpa token atau dengan token palsu tetap ke login. |
| 3 | Kartu review ke-3, ke-6, dst. tertutup sidebar. | Variabel CSS `--sidebar-width` dipakai di `AdminShell` tetapi tidak pernah didefinisikan, sehingga padding konten nol. Kini didefinisikan di `app/globals.css` (16,5rem). |
| 4 | Ikon fasilitas default di halaman utama berwarna hitam; di detail kamar terlihat lebih tebal. | Halaman utama kini memakai `MaskIcon` (warna `#E1B45B` untuk semua ikon, termasuk `dapur.png` yang tadinya hijau tua dan hampir tak terlihat). `default.png` digambar ulang: warna emas dan tebal garis 5,0 px diturunkan menjadi 3,0 px, sama dengan ikon lain. |
| 5 | Tombol "+" bulat besar dan posisinya berbeda antar halaman. | Satu komponen `FloatingAddButton` dengan diameter 64 px (sebelumnya 80 px) di semua halaman. Posisi sebelumnya berbeda karena `--sidebar-width` kosong (lihat #3); kini identik di Gallery, FAQ, serta Fasilitas Umum, Peraturan Umum, dan Lokasi di Kelola Informasi. |

## Backend

Perbaikan sisi server (H-02, N-04, M-03 sampai M-07, masa berlaku token, `APP_DEBUG`) ada pada zip
backend terpisah. Dua hal yang memengaruhi frontend:

- Server kini menolak (422) nilai yang tidak valid: harga negatif, kapasitas di luar 1-100, link non-`http(s)`,
  kategori galeri di luar `Kamar|Fasilitas|Suasana|Pengunjung`, dan ulasan lebih dari 1000 karakter.
  Validasi di form frontend sudah selaras sehingga admin melihat pesan yang ramah.
- Token admin kini kedaluwarsa (default 8 jam). Frontend sudah menangani 401 dengan menghapus token
  dan mengarahkan ke `/admin/login`.
- Keputusan produk: link booking **sama untuk semua kamar**, disimpan di frontend (`lib/constants/booking-platforms.ts`).

## Belum diubah (sengaja)

- Duplikasi `justifiedLayout` (admin vs publik) dan `StarRating`/tipe `Review`: perilakunya berbeda sehingga menyatukannya berisiko mengubah tampilan; sebaiknya dilakukan sambil melihat hasil di browser.