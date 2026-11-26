/* eslint-disable @typescript-eslint/no-explicit-any */
// Skrip uji integrasi tahap 2 (bukan bagian aplikasi). Memakai server tiruan yang meniru
// respons backend Laravel, jadi bisa dijalankan tanpa BE: npx tsx tests/api/tahap2.test.ts
import http from "node:http";
import assert from "node:assert/strict";

type Call = { method: string; url: string; auth: string | undefined; body: any };
const calls: Call[] = [];
const lastWrite = () => calls.filter((c) => c.method !== "GET").at(-1)!;

let profile: Record<string, any> = {
  id: 1, nama_brand: "Bale Hong Homestay", no_telp: "0882236361771", alamat: "Jl. Tegalsari Raya No.86",
  maps_url: null, instagram: null, tiktok: null, hero_title: null, hero_description: null,
  cerita_title: null, cerita_description: null, visi: null, misi: null,
};
let fasilitas = [
  { id: 1, nama_fasilitas: "Mushola", slug: "mushola", kategori: "Umum" },
  { id: 2, nama_fasilitas: "AC", slug: "ac", kategori: "Kamar" },
  { id: 3, nama_fasilitas: "Lobby", slug: "lobby", kategori: "Umum" },
];
let peraturan: any[] = [{ id: 1, judul: null, deskripsi: "Tanpa judul lama" }, { id: 2, judul: "Check-in", deskripsi: "Mulai 13.00" }];
let nextId = 50;

const server = http.createServer((req, res) => {
  let raw = ""; req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const body = raw ? JSON.parse(raw) : null; const url = req.url ?? ""; const m = req.method ?? "";
    calls.push({ method: m, url, auth: req.headers.authorization, body });
    const send = (code: number, json: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(json)); };
    if (url.startsWith("/api/admin/") && req.headers.authorization !== "Bearer T") return send(401, { message: "Unauthenticated." });

    if (url === "/api/profil-brand") return send(200, { status: "success", data: profile });
    if (url === "/api/admin/profil-brand" && m === "PUT") { profile = { ...profile, ...body }; return send(200, { status: "success", data: profile }); }

    if (url === "/api/fasilitas") return send(200, { status: "success", data: fasilitas });
    if (url === "/api/admin/fasilitas" && m === "POST") { const row = { id: nextId++, nama_fasilitas: body.nama_fasilitas, slug: "x", kategori: body.kategori }; fasilitas.push(row); return send(201, { status: "success", data: row }); }
    if (url === "/api/admin/fasilitas/bulk") {
      const keep: number[] = []; const saved: any[] = [];
      for (const item of body.facilities) {
        const existing = item.id ? fasilitas.find((f) => f.id === item.id) : null;
        if (existing) { existing.nama_fasilitas = item.nama_fasilitas; keep.push(existing.id); saved.push(existing); }
        else { const row = { id: nextId++, nama_fasilitas: item.nama_fasilitas, slug: "x", kategori: item.kategori }; fasilitas.push(row); keep.push(row.id); saved.push(row); }
      }
      if (keep.length) fasilitas = fasilitas.filter((f) => f.kategori !== "Umum" || keep.includes(f.id));
      return send(200, { status: "success", data: saved });
    }
    let mm = url.match(/^\/api\/admin\/fasilitas\/(\d+)$/);
    if (mm && m === "DELETE") { fasilitas = fasilitas.filter((f) => f.id !== Number(mm![1])); return send(200, { status: "success" }); }

    if (url === "/api/peraturan") return send(200, { status: "success", data: peraturan });
    if (url === "/api/admin/peraturan" && m === "POST") { const row = { id: nextId++, judul: body.judul ?? null, deskripsi: body.deskripsi }; peraturan.push(row); return send(201, { status: "success", data: row }); }
    mm = url.match(/^\/api\/admin\/peraturan\/(\d+)$/);
    if (mm) {
      const row = peraturan.find((p) => p.id === Number(mm![1]));
      if (!row) return send(404, { status: "error", message: "Peraturan tidak ditemukan" });
      if (m === "GET") return send(200, { status: "success", data: row });
      if (m === "PUT") { Object.assign(row, body); return send(200, { status: "success", data: row }); }
      if (m === "DELETE") { peraturan = peraturan.filter((p) => p !== row); return send(200, { status: "success" }); }
    }
    send(404, { message: "not found" });
  });
});

async function main() {
  await new Promise<void>((r) => server.listen(0, r));
  process.env.NEXT_PUBLIC_API_URL = `http://127.0.0.1:${(server.address() as any).port}/api`;
  (globalThis as any).window = { localStorage: { getItem: () => "T", setItem() {}, removeItem() {} }, location: { pathname: "/admin", assign() {} } };

  const S = await import("@/lib/data/siteProfile");
  const { sections, contacts, facilities, rules } = await import("@/lib/admin/informasi");
  const { getRules, getCommonFacilities } = await import("@/lib/data/info");
  const P = await import("@/lib/data/profile");
  const { hero, contact } = await import("@/lib/data/public");
  const { aboutData } = await import("@/lib/data/about");
  let n = 0; const ok = (name: string) => console.log(`  ok ${++n}. ${name}`);

  // ---------- fungsi murni ----------
  assert.equal(S.normalizePhone("0882236361771"), "62882236361771");
  assert.equal(S.normalizePhone("+62 882-2363-61771"), "62882236361771");
  assert.equal(S.normalizePhone(null), ""); ok("normalizePhone: 0 -> 62, buang simbol, null aman");
  assert.equal(S.whatsappUrl("0882236361771"), "https://wa.me/62882236361771"); assert.equal(S.whatsappUrl(""), "");
  assert.equal(S.phoneLabel("62882236361771"), "0882236361771"); ok("whatsappUrl dan phoneLabel");
  assert.equal(S.extractWhatsAppNumber("https://wa.me/62882236361771"), "62882236361771");
  assert.equal(S.extractWhatsAppNumber("https://wa.me/0882236361771?text=halo"), "62882236361771");
  assert.equal(S.extractWhatsAppNumber("https://api.whatsapp.com/send?phone=62882236361771"), "62882236361771");
  assert.equal(S.extractWhatsAppNumber("https://example.com/62882236361771"), null);
  assert.equal(S.extractWhatsAppNumber("https://wa.me/12"), null); assert.equal(S.extractWhatsAppNumber("bukan url"), null);
  ok("extractWhatsAppNumber: wa.me, api.whatsapp.com, domain lain / terlalu pendek / bukan URL -> null");
  assert.equal(S.handleFromUrl("https://www.instagram.com/balehong.stay/"), "@balehong.stay");
  assert.equal(S.handleFromUrl("https://www.tiktok.com/@balehong.stay"), "@balehong.stay"); ok("handleFromUrl");
  const emptyProfile: any = { ...profile, hero_title: " ", hero_description: null, instagram: "", tiktok: null };
  assert.deepEqual(S.mergeHero(hero, emptyProfile), hero);
  assert.equal(S.mergeHero(hero, { ...emptyProfile, hero_title: "Judul Baru" }).title, "Judul Baru");
  assert.deepEqual(S.buildContact(contact, emptyProfile).instagram, contact.instagram); ok("fallback ke data statis saat kolom kosong / null");
  const about = S.buildAboutData(aboutData, { ...emptyProfile, cerita_title: "Stay Baru", cerita_description: "Cerita baru", visi: "“Tenang”", instagram: "https://instagram.com/x.y" });
  assert.deepEqual(about.story.titleLines, [aboutData.story.titleLines[0], "Stay Baru"]); assert.equal(about.story.description, "Cerita baru");
  assert.equal(about.vision.quote, "“Tenang”"); assert.equal(about.contact.items.find((i) => i.id === "instagram")!.label, "@x.y");
  assert.equal(about.contact.items.find((i) => i.id === "whatsapp")!.href, "https://wa.me/62882236361771"); ok("buildAboutData: judul 2 baris, kutipan visi tanpa kutip ganda, kontak");

  // ---------- Section ----------
  const secs = await sections.list();
  assert.deepEqual(secs.map((s) => [s.id, s.name]), [["home", "Home"], ["about", "About Bale Hong"], ["vision", "Our Vision"]]);
  assert.equal(secs[0].title, ""); ok("section: 3 bagian tetap dari kolom profil, kosong = string kosong");
  const upd = await sections.update("vision", { title: "Tenang", description: "Misi kami" });
  assert.deepEqual(lastWrite().body, { visi: "Tenang", misi: "Misi kami" }); assert.deepEqual(upd, { id: "vision", name: "Our Vision", title: "Tenang", description: "Misi kami" });
  await sections.update("home", { title: "Halo" }); assert.deepEqual(lastWrite().body, { hero_title: "Halo" });
  await sections.update("about", { description: "Cerita" }); assert.deepEqual(lastWrite().body, { cerita_description: "Cerita" }); ok("section.update: vision->visi/misi, home->hero_*, hanya kolom yang berubah dikirim");
  await assert.rejects(sections.update("nope", { title: "x" }), /tidak ditemukan/); await assert.rejects(sections.add({ name: "x", title: "x", description: "x" }), /tidak dapat/); ok("section: id asing dan tambah ditolak");

  // ---------- Kontak ----------
  profile.no_telp = "0882236361771";
  let cs = await contacts.list();
  assert.deepEqual(cs, [{ id: "whatsapp", name: "WhatsApp", url: "https://wa.me/62882236361771" }, { id: "instagram", name: "Instagram", url: "" }, { id: "tiktok", name: "TikTok", url: "" }]); ok("kontak: WA dari no_telp (0 -> 62), kosong tidak diisi URL palsu");
  const before = calls.length;
  await assert.rejects(contacts.saveAll([{ id: "whatsapp", name: "WhatsApp", url: "https://example.com/x" }]), /wa\.me/);
  assert.equal(calls.length, before); ok("kontak: link WA tidak valid ditolak SEBELUM request");
  cs = await contacts.saveAll([{ id: "whatsapp", name: "WhatsApp", url: "https://wa.me/62811000111" }, { id: "instagram", name: "Instagram", url: "https://instagram.com/bh" }, { id: "tiktok", name: "TikTok", url: "https://tiktok.com/@bh" }]);
  assert.deepEqual(lastWrite().body, { no_telp: "62811000111", instagram: "https://instagram.com/bh", tiktok: "https://tiktok.com/@bh" });
  assert.equal(cs[0].url, "https://wa.me/62811000111"); ok("kontak.saveAll: WA -> no_telp, IG dan TikTok apa adanya");

  // ---------- Fasilitas umum ----------
  assert.deepEqual(await facilities.list(), [{ id: "1", name: "Mushola" }, { id: "3", name: "Lobby" }]); ok("fasilitas: hanya kategori Umum (yang Kamar disembunyikan)");
  const saved = await facilities.saveAll([{ id: "1", name: "Mushola Baru" }, { id: "new-abc-123", name: "Parkir" }]);
  assert.deepEqual(lastWrite().body, { facilities: [{ id: 1, nama_fasilitas: "Mushola Baru", kategori: "Umum" }, { nama_fasilitas: "Parkir", kategori: "Umum" }] });
  assert.deepEqual(saved.map((f) => f.name), ["Mushola Baru", "Parkir"]); assert.ok(/^\d+$/.test(saved[1].id));
  assert.deepEqual((await facilities.list()).map((f) => f.name), ["Mushola Baru", "Parkir"]); assert.equal(fasilitas.some((f) => f.kategori === "Kamar"), true); ok("fasilitas.saveAll: id sementara tidak dikirim, yang tidak ada dihapus BE, fasilitas Kamar utuh");
  calls.length = 0;
  assert.deepEqual(await facilities.saveAll([]), []);
  assert.deepEqual(calls.filter((c) => c.method === "DELETE").length, 2); assert.deepEqual(await facilities.list(), []);
  assert.equal(calls.some((c) => c.url.endsWith("/bulk")), false); ok("fasilitas.saveAll([]): dihapus satu per satu (BE bulk tidak menghapus bila kosong)");
  const added = await facilities.add({ name: "Dapur" }); assert.equal(lastWrite().body.kategori, "Umum"); assert.equal(added.name, "Dapur"); ok("fasilitas.add: kategori Umum");

  // ---------- Peraturan ----------
  assert.deepEqual(await rules.list(), [{ id: "1", title: "", description: "Tanpa judul lama" }, { id: "2", title: "Check-in", description: "Mulai 13.00" }]); ok("peraturan: judul null -> string kosong");
  const r = await rules.add({ title: "Tamu", description: "Maks 22.00" }); assert.deepEqual(lastWrite().body, { judul: "Tamu", deskripsi: "Maks 22.00" }); assert.equal(r.title, "Tamu");
  await rules.update("2", { description: "Mulai 14.00" }); assert.deepEqual(lastWrite().body, { deskripsi: "Mulai 14.00" });
  assert.equal(await rules.get("999"), null); assert.equal((await rules.get("2"))!.description, "Mulai 14.00");
  await rules.remove(r.id); assert.equal((await rules.list()).length, 2); ok("peraturan: tambah/ubah sebagian/get 404 -> null/hapus");

  // ---------- Sisi publik ----------
  assert.deepEqual(await getRules(), [{ id: 1, title: "", description: "Tanpa judul lama" }, { id: 2, title: "Check-in", description: "Mulai 14.00" }]);
  fasilitas = [{ id: 1, nama_fasilitas: "Mushola", slug: "m", kategori: "Umum" }, { id: 2, nama_fasilitas: "AC", slug: "a", kategori: "Kamar" }];
  assert.deepEqual(await getCommonFacilities(), ["Mushola"]); ok("publik: peraturan dan fasilitas bersama (hanya Umum)");
  profile = { ...profile, hero_title: "Judul Hero", cerita_title: "Stay Eksklusif", visi: "Tenang", no_telp: "0899000111", instagram: "https://instagram.com/bh", tiktok: null };
  assert.equal((await P.getHero()).title, "Judul Hero"); assert.equal((await P.getHero()).image, hero.image);
  assert.equal((await P.getContact()).whatsapp.href, "https://wa.me/62899000111"); assert.equal((await P.getContact()).instagram.label, "@bh");
  assert.equal((await P.getContact()).tiktok.href, contact.tiktok.href);
  assert.equal((await P.getAboutData()).vision.quote, "“Tenang”"); assert.equal(await P.getBookingWhatsapp(), "62899000111"); ok("publik: hero, footer, about, nomor booking dari profil (kolom kosong = cadangan statis)");

  // ---------- API mati ----------
  server.close();
  const silent = console.error; console.error = () => {};
  assert.deepEqual(await P.getHero(), hero); assert.deepEqual(await P.getContact(), contact); assert.equal(await P.getBookingWhatsapp(), "62882236361771");
  assert.deepEqual(await getRules(), []); assert.deepEqual(await getCommonFacilities(), []);
  console.error = silent; ok("API mati: halaman publik memakai data statis / daftar kosong, tidak melempar error");
  console.log(`\nSEMUA ${n} PENGUJIAN LULUS`);
}
main().catch((e) => { console.error("GAGAL:", e); process.exit(1); });