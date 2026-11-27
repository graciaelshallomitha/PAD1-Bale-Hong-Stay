/* eslint-disable @typescript-eslint/no-explicit-any */
// Uji perbaikan hasil audit yang tidak butuh server: strategi error ISR, sanitasi link, deteksi gambar lokal.
// Jalankan: npx tsx tests/api/audit-fixes.test.ts
import assert from "node:assert/strict";

let n = 0; const ok = (name: string) => console.log(`  ok ${++n}. ${name}`);

async function main() {
  process.env.NEXT_PUBLIC_API_URL = "http://127.0.0.1:9/api";
  const env = process.env as Record<string, string | undefined>;
  const silence = console.error; console.error = () => {};

  const { loadOrFallback, shouldFailLoudly } = await import("@/lib/data/safe");
  const boom = () => Promise.reject(new Error("BE mati"));

  // pengembangan / uji: cadangan dipakai
  env.NODE_ENV = "development"; delete env.NEXT_PHASE;
  assert.deepEqual(await loadOrFallback("x", boom, []), []); ok("pengembangan: API gagal -> cadangan (halaman tetap tampil)");

  // build produksi: cadangan dipakai (build tidak boleh gagal karena BE mati)
  env.NODE_ENV = "production"; env.NEXT_PHASE = "phase-production-build";
  assert.equal(shouldFailLoudly(), false);
  assert.deepEqual(await loadOrFallback("x", boom, []), []); ok("next build: API gagal -> cadangan (build tetap lolos)");

  // produksi saat melayani / revalidasi: error dilempar supaya cache ISR lama dipakai
  env.NEXT_PHASE = "phase-production-server";
  assert.equal(shouldFailLoudly(), true);
  await assert.rejects(loadOrFallback("x", boom, []), /BE mati/); ok("produksi: API gagal -> error dilempar (halaman bagus terakhir tidak ditimpa halaman kosong)");
  assert.deepEqual(await loadOrFallback("x", async () => [1], []), [1]); ok("produksi: API sehat -> data normal");
  env.NODE_ENV = "development"; delete env.NEXT_PHASE; console.error = silence;

  const { isLocalImageUrl } = await import("@/lib/api/assets");
  for (const u of ["http://127.0.0.1:8000/storage/a.jpg", "http://localhost/storage/a.jpg", "http://192.168.1.5/x.jpg", "http://10.0.0.2/x.jpg", "http://172.20.0.3/x.jpg", "http://host.docker.internal/x.jpg", "http://[::1]:8000/x.jpg"]) {
    assert.equal(isLocalImageUrl(u), true, u);
  }
  for (const u of ["https://balehong.com/storage/a.jpg", "https://8.8.8.8/x.jpg", "http://172.32.0.1/x.jpg", "/images/room-1.jpg", "", null, undefined]) {
    assert.equal(isLocalImageUrl(u as string | null | undefined), false, String(u));
  }
  ok("isLocalImageUrl: alamat lokal / privat true; domain publik dan path relatif false");

  const { buildContact, buildAboutData } = await import("@/lib/data/siteProfile");
  const { contact } = await import("@/lib/data/public");
  const { aboutData } = await import("@/lib/data/about");
  const profile: any = { id: 1, nama_brand: "B", no_telp: "0882236361771", alamat: "Jl X", maps_url: null, instagram: "javascript:alert(1)", tiktok: "https://www.tiktok.com/@balehong.stay", hero_title: null, hero_description: null, cerita_title: null, cerita_description: null, visi: null, misi: null };
  const c = buildContact(contact, profile);
  assert.equal(c.instagram.href, contact.instagram.href); assert.equal(c.tiktok.href, "https://www.tiktok.com/@balehong.stay");
  ok("footer: Instagram \"javascript:\" ditolak (cadangan dipakai), TikTok https tetap dipakai apa adanya");
  const a = buildAboutData(aboutData, profile);
  assert.equal(a.contact.items.find((i) => i.id === "instagram")!.href, aboutData.contact.items.find((i) => i.id === "instagram")!.href);
  ok("About: link Instagram \"javascript:\" ditolak");

  console.log(`\nSemua ${n} pemeriksaan lulus.`);
}

main().catch((e) => { console.error(e); process.exit(1); });