/* eslint-disable @typescript-eslint/no-explicit-any */
// Uji integrasi tahap 2B (galeri), 2C (Kelola Konten / video TikTok), 2D publik (kamar). Memakai server tiruan yang
// meniru respons BE Laravel, jadi bisa dijalankan tanpa BE: npx tsx tests/api/tahap2b.test.ts
import http from "node:http";
import assert from "node:assert/strict";

type Call = { method: string; url: string; auth: string | undefined; type: string | undefined; raw: string };
const calls: Call[] = [];
const lastWrite = () => calls.filter((c) => c.method !== "GET").at(-1)!;

// APP_URL BE sengaja "salah" (localhost, tanpa port) untuk menguji resolveAssetUrl.
const galeri: any[] = [
  { id: 3, foto_url: "http://localhost/storage/galeri/c.jpg", kategori: "Suasana", width: 1600, height: 900 },
  { id: 2, foto_url: "http://localhost/storage/galeri/b.jpg", kategori: "Gambar Kamar", width: null, height: null },
  { id: 1, foto_url: null, kategori: "entah", width: 1000, height: 1300 },
];
const kamar: any[] = [
  {
    id: 1, nama_kamar: "Kamar Arjuna 213", slug: "kamar-arjuna-213", jenis_kasur: "Single Bed", status: "available",
    kapasitas: 2, harga_harian: 75000, harga_mingguan: 245000, harga_bulanan: 2100000,
    link_traveloka: "https://www.traveloka.com/x", link_agoda: "javascript:alert(1)", link_tiketcom: "",
    gambar_url: "http://localhost/storage/kamar/cover.jpg",
    gambar_kamar: [
      { id: 12, url: "http://localhost/storage/kamar/2.jpg", is_cover: false, urutan: 1 },
      { id: 13, url: "http://localhost/storage/kamar/3.jpg", is_cover: true, urutan: 2 },
      { id: 11, url: "http://localhost/storage/kamar/1.jpg", is_cover: false, urutan: 0 },
    ],
    fasilitas: [
      { id: 1, nama_fasilitas: "AC", slug: "ac", kategori: "Kamar" },
      { id: 2, nama_fasilitas: "Mushola", slug: "mushola", kategori: "Umum" },
    ],
  },
  { id: 2, nama_kamar: "Tanpa Slug", slug: null, jenis_kasur: null, status: "not_available", kapasitas: 1, harga_harian: 1, harga_mingguan: 1, harga_bulanan: 1, link_traveloka: null, link_agoda: null, link_tiketcom: null, gambar_url: null, gambar_kamar: [], fasilitas: [] },
];

let profile: Record<string, any> = {
  id: 1, nama_brand: "Bale Hong", no_telp: "0882236361771", alamat: "Jl. X", maps_url: null,
  instagram: null, tiktok: "https://www.tiktok.com/@balehong.stay",
  video_1: "https://www.tiktok.com/@balehong.stay/video/7123456789012345678",
  video_2: "https://vm.tiktok.com/ZMabc123/", // tautan pendek: tidak berisi ID
  video_3: null,
  // sengaja salah: BE mengembalikan teks mentah bila tidak ada ID. FE tidak boleh memakainya.
  tiktok_video_ids: ["7123456789012345678", "https://vm.tiktok.com/ZMabc123/"],
};

const server = http.createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const url = req.url ?? ""; const m = req.method ?? "";
    calls.push({ method: m, url, auth: req.headers.authorization, type: req.headers["content-type"], raw: Buffer.concat(chunks).toString("latin1") });
    const send = (code: number, json: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(json)); };
    if (url.startsWith("/api/admin/") && req.headers.authorization !== "Bearer T") return send(401, { message: "Unauthenticated." });

    if (url === "/api/profil-brand") return send(200, { status: "success", data: profile });
    if (url === "/api/admin/profil-brand" && m === "PUT") { profile = { ...profile, ...JSON.parse(Buffer.concat(chunks).toString()) }; return send(200, { status: "success", data: profile }); }
    if (url === "/api/galeri") return send(200, { status: "success", data: galeri });
    if (url === "/api/admin/galeri" && m === "POST") return send(201, { status: "success", data: { id: 9, foto_url: "http://localhost/storage/galeri/new.jpg", kategori: "Kamar", width: 800, height: 600 } });
    const g = url.match(/^\/api\/admin\/galeri\/(\d+)$/);
    if (g) {
      const row = galeri.find((x) => x.id === Number(g[1]));
      if (!row) return send(404, { status: "error", message: "Foto galeri tidak ditemukan" });
      if (m === "GET") return send(200, { status: "success", data: row });
      if (m === "POST") return send(200, { status: "success", data: { ...row, kategori: "Fasilitas" } });
      if (m === "DELETE") return send(200, { status: "success" });
    }
    if (url === "/api/kamar") return send(200, { status: "success", data: kamar });
    const k = url.match(/^\/api\/kamar\/slug\/(.+)$/);
    if (k) {
      const row = kamar.find((x) => x.slug === decodeURIComponent(k[1]));
      return row ? send(200, { status: "success", data: row }) : send(404, { status: "error", message: "Kamar tidak ditemukan" });
    }
    send(404, { message: "not found" });
  });
});

async function main() {
  await new Promise<void>((r) => server.listen(0, r));
  const port = (server.address() as any).port;
  process.env.NEXT_PUBLIC_API_URL = `http://127.0.0.1:${port}/api`;
  (globalThis as any).window = { localStorage: { getItem: () => "T", setItem() {}, removeItem() {} }, location: { pathname: "/admin", assign() {} } };
  const origin = `http://127.0.0.1:${port}`;

  const A = await import("@/lib/api/assets");
  const G = await import("@/lib/api/gallery");
  const admin = await import("@/lib/admin/gallery");
  const pub = await import("@/lib/data/gallery");
  const R = await import("@/lib/data/rooms");
  const S = await import("@/lib/data/siteProfile");
  const K = await import("@/lib/admin/konten");
  const P = await import("@/lib/data/profile");
  let w: Call;
  let n = 0; const ok = (name: string) => console.log(`  ok ${++n}. ${name}`);

  // ---------- fungsi murni ----------
  assert.equal(A.resolveAssetUrl("http://localhost/storage/galeri/a.jpg"), `${origin}/storage/galeri/a.jpg`);
  assert.equal(A.resolveAssetUrl("/storage/kamar/a%20b.jpg"), `${origin}/storage/kamar/a%20b.jpg`);
  assert.equal(A.resolveAssetUrl("https://cdn.example.com/x.jpg"), "https://cdn.example.com/x.jpg");
  assert.equal(A.resolveAssetUrl("javascript:alert(1)"), null); assert.equal(A.resolveAssetUrl(null), null); assert.equal(A.resolveAssetUrl(""), null);
  ok("resolveAssetUrl: /storage diarahkan ke API_ORIGIN, URL lain apa adanya, skema aneh / kosong -> null");
  assert.equal(A.safeHttpUrl("https://traveloka.com/x"), "https://traveloka.com/x");
  assert.equal(A.safeHttpUrl("javascript:alert(1)"), undefined); assert.equal(A.safeHttpUrl("  "), undefined);
  assert.equal(A.safeHttpUrl(null), undefined); assert.equal(A.safeHttpUrl("traveloka.com/x"), undefined);
  ok("safeHttpUrl: hanya http/https, kosong dan tanpa skema -> undefined");
  for (const [raw, key] of [["Kamar", "room"], ["rooms", "room"], ["Gambar Kamar", "room"], [" FASILITAS ", "facility"], ["views", "ambience"], ["Suasana", "ambience"], ["Pengunjung", "visitor"], ["entah", null], [null, null]] as const) assert.equal(G.parseGalleryKey(raw), key);
  for (const key of Object.keys(G.GALLERY_API_VALUE) as (keyof typeof G.GALLERY_API_VALUE)[]) assert.equal(G.parseGalleryKey(G.GALLERY_API_VALUE[key]), key);
  ok("parseGalleryKey: semua sinonim BE dikenali, dan nilai yang kita simpan selalu terbaca balik");
  assert.equal(S.tiktokHandle("https://www.tiktok.com/@balehong.stay"), "balehong.stay");
  assert.equal(S.tiktokHandle("https://tiktok.com/@balehong.stay/video/123?x=1"), "balehong.stay");
  for (const bad of ["https://vm.tiktok.com/ZMabc/", "https://evil.com/@x.y", "https://www.tiktok.com/@a", 'https://www.tiktok.com/@"><img src=x>', "bukan url", "", null, undefined]) assert.equal(S.tiktokHandle(bad as any), null);
  ok("tiktokHandle: profil valid -> username; tautan pendek, domain lain, username aneh / berisi HTML -> null");

  assert.equal(S.tiktokVideoId("https://www.tiktok.com/@a.b/video/7123456789012345678"), "7123456789012345678");
  assert.equal(S.tiktokVideoId("https://tiktok.com/@a.b/video/7123456789012345678/?is_from_webapp=1"), "7123456789012345678");
  assert.equal(S.tiktokVideoId("https://m.tiktok.com/@a.b/video/7123456789012345678"), "7123456789012345678");
  for (const bad of ["https://vm.tiktok.com/ZMabc123/", "https://www.tiktok.com/@a.b", "https://www.tiktok.com/@a.b/video/123",
    "https://evil.com/@a/video/7123456789012345678", "https://nottiktok.com/@a/video/7123456789012345678",
    "https://www.tiktok.com/@a/video/7123456789012345678abc", "javascript:alert(1)", "", null, undefined]) assert.equal(S.tiktokVideoId(bad as any), null);
  ok("tiktokVideoId: tautan video lengkap -> ID; tautan pendek, domain lain / mirip, ID pendek, skema aneh -> null");
  assert.equal(K.contentLinkError(""), null); assert.equal(K.contentLinkError("   "), null);
  assert.equal(K.contentLinkError("https://www.tiktok.com/@a/video/7123456789012345678"), null);
  assert.match(K.contentLinkError("tiktok.com/@a/video/7123456789012345678")!, /http/);
  assert.match(K.contentLinkError("https://vm.tiktok.com/ZMabc123/")!, /lengkap/);
  assert.match(K.contentLinkError("https://example.com/video")!, /lengkap/);
  ok("contentLinkError: kosong boleh, tanpa skema / tautan pendek / bukan TikTok ditolak dengan pesan jelas");

  // ---------- 2C: Kelola Konten ----------
  const slots = await K.contentLinks.list();
  assert.deepEqual(slots.map((x) => [x.id, x.label]), [["video_1", "Konten 1"], ["video_2", "Konten 2"], ["video_3", "Konten 3"]]);
  assert.equal(slots[0].url, "https://www.tiktok.com/@balehong.stay/video/7123456789012345678"); assert.equal(slots[2].url, "");
  ok("konten admin: tiga slot dari video_1..3, null -> string kosong");
  const saved = await K.contentLinks.saveAll([
    { id: "video_1", label: "Konten 1", url: "  https://www.tiktok.com/@x/video/7000000000000000001  " },
    { id: "video_2", label: "Konten 2", url: "" },
    { id: "video_3", label: "Konten 3", url: "https://www.tiktok.com/@x/video/7000000000000000003" },
  ]);
  w = lastWrite();
  assert.equal(w.method, "PUT"); assert.equal(w.url, "/api/admin/profil-brand"); assert.equal(w.auth, "Bearer T");
  assert.deepEqual(JSON.parse(w.raw), { video_1: "https://www.tiktok.com/@x/video/7000000000000000001", video_2: "", video_3: "https://www.tiktok.com/@x/video/7000000000000000003" });
  assert.equal(saved[1].url, ""); ok("konten admin.simpan: ketiga kolom selalu dikirim (slot kosong ikut menghapus), spasi dipangkas");

  // ---------- 2C: sisi publik ----------
  profile = { ...profile, video_1: "https://www.tiktok.com/@balehong.stay/video/7123456789012345678", video_2: "https://vm.tiktok.com/ZMabc123/", video_3: "https://www.tiktok.com/@balehong.stay/video/7123456789012345678" };
  let tk = await P.getTikTokContent();
  assert.deepEqual(tk.videoIds, ["7123456789012345678"]); assert.equal(tk.profileUrl, "https://www.tiktok.com/@balehong.stay");
  ok("konten publik: ID dari link video sendiri (bukan tiktok_video_ids BE), tautan pendek dibuang, duplikat digabung");
  profile = { ...profile, video_1: "x", video_2: "https://www.tiktok.com/@a/video/7000000000000000002", video_3: "https://www.tiktok.com/@a/video/7000000000000000003", tiktok: null };
  tk = await P.getTikTokContent(); assert.deepEqual(tk.videoIds, ["7000000000000000002", "7000000000000000003"]); assert.equal(tk.profileUrl, null);
  ok("konten publik: urutan slot dipertahankan, link rusak dilewati, tanpa link profil admin -> profileUrl null (tanpa akun palsu)");

  // ---------- 2B: galeri publik ----------
  const pubImgs = await pub.getGalleryImages();
  assert.deepEqual(pubImgs.map((i) => [i.id, i.category, i.width, i.height]), [[3, "views", 1600, 900], [2, "rooms", 0, 0], [1, null, 1000, 1300]]);
  assert.equal(pubImgs[0].src, `${origin}/storage/galeri/c.jpg`); assert.equal(pubImgs[2].src, null);
  ok("galeri publik: kategori BE -> kategori FE, width/height null -> 0, kategori asing -> null, URL diarahkan ke BE");

  // ---------- 2B: galeri admin ----------
  const list = await admin.getGalleryImages();
  assert.deepEqual(list.map((i) => [i.id, i.category]), [["3", "ambience"], ["2", "room"], ["1", null]]); ok("galeri admin: id string, kategori dipetakan");
  assert.equal((await admin.getGalleryImage("2"))!.category, "room"); assert.equal(await admin.getGalleryImage("999"), null); ok("getGalleryImage: 404 -> null");
  const file = new File([new Uint8Array([1, 2, 3])], "foto.jpg", { type: "image/jpeg" });
  const added = await admin.addGalleryImage({ file, category: "room", width: 1, height: 1 });
  w = lastWrite();
  assert.equal(w.method, "POST"); assert.equal(w.url, "/api/admin/galeri"); assert.equal(w.auth, "Bearer T"); assert.match(w.type!, /^multipart\/form-data/);
  assert.match(w.raw, /name="foto"; filename="foto.jpg"/); assert.match(w.raw, /name="kategori"\r\n\r\nKamar/);
  assert.doesNotMatch(w.raw, /name="width"|name="height"/); assert.equal(added.id, "9"); ok("tambah foto: multipart foto+kategori, tanpa width/height dari klien");
  const upd = await admin.updateGalleryImage("2", { category: "facility" });
  w = lastWrite();
  assert.equal(w.method, "POST"); assert.equal(w.url, "/api/admin/galeri/2"); assert.match(w.raw, /name="_method"\r\n\r\nPUT/); assert.match(w.raw, /name="kategori"\r\n\r\nFasilitas/);
  assert.doesNotMatch(w.raw, /name="foto"/); assert.equal(upd.category, "facility"); ok("ubah kategori: PUT lewat method spoofing, tanpa file bila tidak diganti");
  await admin.updateGalleryImage("2", { category: "room", file }); assert.match(lastWrite().raw, /name="foto"; filename="foto.jpg"/); ok("ganti file: foto ikut dikirim");
  await admin.deleteGalleryImage("2"); w = lastWrite(); assert.equal(w.method, "DELETE"); assert.equal(w.url, "/api/admin/galeri/2"); ok("hapus foto");

  // ---------- 2D publik: kamar ----------
  const rooms = await R.getRooms();
  assert.deepEqual(rooms.map((r) => r.slug), ["kamar-arjuna-213"]); ok("daftar kamar: kamar tanpa slug dilewati");
  assert.deepEqual({ ...rooms[0] }, { slug: "kamar-arjuna-213", name: "Kamar Arjuna 213", bedType: "Single Bed", capacity: 2, available: true, image: `${origin}/storage/kamar/3.jpg` });
  ok("ringkasan: sampul (is_cover) dipakai sebagai gambar kartu, URL diarahkan ke BE");
  const d = (await R.getRoomBySlug("kamar-arjuna-213"))!;
  assert.deepEqual(d.images, [3, 1, 2].map((i) => `${origin}/storage/kamar/${i}.jpg`)); ok("galeri detail: sampul dulu, sisanya sesuai urutan unggah");
  assert.deepEqual(d.prices, { daily: 75000, weekly: 245000, monthly: 2100000 }); assert.deepEqual(d.facilities, ["AC"]); ok("harga dan fasilitas: hanya kategori Kamar");
  const DL = (await import("@/lib/constants/booking-platforms")).DEFAULT_BOOKING_LINKS;
  assert.deepEqual(d.bookingLinks, { traveloka: DL.traveloka, agoda: DL.agoda, tiketcom: DL.tiketcom, tripcom: DL.tripcom, booking: DL.booking });
  ok("link booking: selalu link bawaan yang sama untuk semua kamar; field link per kamar dari API (https, javascript:, kosong) diabaikan");
  assert.equal(await R.getRoomBySlug("tidak-ada"), null); ok("slug tidak ada (404) -> null");
  const spare = R.toRoomDetail({ ...kamar[0], gambar_kamar: [], gambar_url: null, status: "not_available" })!;
  assert.deepEqual([spare.images, spare.image, spare.available], [[], "/images/room-1.jpg", false]); ok("tanpa gambar: images kosong, kartu memakai gambar cadangan");
  const legacy = R.toRoomDetail({ ...kamar[0], gambar_kamar: [] })!; assert.deepEqual(legacy.images, [`${origin}/storage/kamar/cover.jpg`]); ok("tanpa tabel gambar tetapi ada sampul lama: sampul dipakai");

  // kegagalan server: daftar kosong (halaman tetap tampil), detail dilempar (bukan 404 palsu)
  server.close(); server.closeAllConnections?.();
  const origError = console.error; console.error = () => {};
  assert.deepEqual(await R.getRooms(), []); assert.deepEqual(await pub.getGalleryImages(), []);
  await assert.rejects(R.getRoomBySlug("kamar-arjuna-213"), /terhubung/);
  console.error = origError; ok("server mati: daftar kamar dan galeri kosong, detail kamar melempar error");

  console.log(`\nSemua ${n} pemeriksaan lulus.`);
}

main().catch((e) => { console.error(e); process.exit(1); });