/* eslint-disable @typescript-eslint/no-explicit-any */
// Uji integrasi Kelola Rooms (lib/admin/rooms.ts) terhadap server tiruan yang meniru kontrak
// KamarController / FasilitasController. Bisa dijalankan tanpa BE: npx tsx tests/api/rooms.test.ts
import http from "node:http";
import assert from "node:assert/strict";

type Call = { method: string; url: string; auth: string | undefined; type: string | undefined; raw: string };
let calls: Call[] = [];
const writes = () => calls.filter((c) => c.method !== "GET");
const count = (raw: string, needle: string) => raw.split(needle).length - 1;

let origin = "";
let failDelete = false;

const fasilitas: any[] = [
  { id: 1, nama_fasilitas: "Mushola", slug: "mushola", kategori: "Umum" },
  { id: 2, nama_fasilitas: "AC", slug: "ac", kategori: "Kamar" },
  { id: 3, nama_fasilitas: "Wifi", slug: "wifi", kategori: "Umum" },
];
let nextFasilitasId = 10;
let nextGambarId = 100;

const img = (id: number, cover: boolean, urutan: number) => ({ id, path: `kamar/${id}.jpg`, url: `http://localhost/storage/kamar/${id}.jpg`, is_cover: cover, urutan });
const kamar: any[] = [
  {
    id: 7, nama_kamar: "Kamar Arjuna", slug: "kamar-arjuna", jenis_kasur: "Queen Bed", status: "available",
    kapasitas: 2, harga_harian: 150000, harga_mingguan: 900000, harga_bulanan: 3000000,
    link_traveloka: "https://www.traveloka.com/x", link_agoda: null, link_tiketcom: null,
    gambar_url: "http://localhost/storage/kamar/2.jpg",
    gambar_kamar: [img(1, false, 0), img(2, true, 1), img(3, false, 2)],
    fasilitas: [fasilitas[1]],
  },
];

const server = http.createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    const url = req.url ?? ""; const m = req.method ?? "";
    const raw = Buffer.concat(chunks).toString("latin1");
    calls.push({ method: m, url, auth: req.headers.authorization, type: req.headers["content-type"], raw });
    const send = (code: number, json: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify(json)); };
    if (url.startsWith("/api/admin/") && req.headers.authorization !== "Bearer T") return send(401, { message: "Unauthenticated." });

    if (url === "/api/kamar" && m === "GET") return send(200, { status: "success", data: kamar });
    if (url === "/api/fasilitas" && m === "GET") return send(200, { status: "success", data: fasilitas });
    if (url === "/api/admin/fasilitas" && m === "POST") {
      const body = JSON.parse(raw);
      const row = { id: nextFasilitasId++, nama_fasilitas: body.nama_fasilitas, slug: null, kategori: body.kategori };
      fasilitas.push(row);
      return send(201, { status: "success", data: row });
    }

    if (url === "/api/admin/kamar" && m === "POST") {
      const files = count(raw, 'name="gambar[]"');
      const row = {
        id: 8, nama_kamar: "Kamar Baru", slug: "kamar-baru", jenis_kasur: "Single Bed", status: "available",
        kapasitas: 1, harga_harian: 100000, harga_mingguan: 600000, harga_bulanan: 2000000,
        link_traveloka: null, link_agoda: null, link_tiketcom: null,
        gambar_url: "http://localhost/storage/kamar/new0.jpg",
        gambar_kamar: Array.from({ length: files }, (_, i) => img(200 + i, i === 0, i)),
        fasilitas: [fasilitas[1]],
      };
      kamar.push(row);
      return send(201, { status: "success", data: row });
    }

    const k = url.match(/^\/api\/(?:admin\/)?kamar\/(\d+)(\/gambar(?:\/(\d+))?)?$/);
    if (k) {
      const row = kamar.find((x) => x.id === Number(k[1]));
      if (!row) return send(404, { status: "error", message: "Kamar tidak ditemukan" });
      if (m === "GET" && !k[2]) return send(200, { status: "success", data: row });
      if (m === "PUT" && !k[2]) { Object.assign(row, JSON.parse(raw)); return send(200, { status: "success", data: row }); }
      if (m === "POST" && k[2] && !k[3]) {
        const files = count(raw, 'name="gambar[]"');
        for (let i = 0; i < files; i++) row.gambar_kamar.push(img(nextGambarId++, false, 10 + i));
        return send(201, { status: "success", kamar: row });
      }
      if (m === "DELETE" && k[3]) {
        if (failDelete) return send(500, { message: "Server Error" });
        row.gambar_kamar = row.gambar_kamar.filter((g: any) => g.id !== Number(k[3]));
        return send(200, { status: "success", kamar: row });
      }
    }
    send(404, { message: "not found" });
  });
});

let n = 0; const ok = (name: string) => console.log(`  ok ${++n}. ${name}`);

async function main() {
  await new Promise<void>((r) => server.listen(0, r));
  const port = (server.address() as any).port;
  origin = `http://127.0.0.1:${port}`;
  process.env.NEXT_PUBLIC_API_URL = `${origin}/api`;
  (globalThis as any).window = { localStorage: { getItem: () => "T", setItem() {}, removeItem() {} }, location: { pathname: "/admin", assign() {} } };

  const R = await import("@/lib/admin/rooms");

  // ---- baca ----
  const rooms = await R.getRooms();
  assert.equal(rooms.length, 1);
  const r = rooms[0];
  assert.deepEqual(
    { id: r.id, name: r.name, bedType: r.bedType, capacity: r.capacity, day: r.pricePerDay, week: r.pricePerWeek, month: r.pricePerMonth, status: r.status, tvl: r.linkTraveloka, agoda: r.linkAgoda },
    { id: "7", name: "Kamar Arjuna", bedType: "Queen Bed", capacity: "2", day: "150000", week: "900000", month: "3000000", status: "available", tvl: "https://www.traveloka.com/x", agoda: "" },
  );
  ok("getRooms: field BE -> string form, link kosong -> \"\"");
  assert.deepEqual(r.images.map((i) => i.id), ["2", "1", "3"]); // sampul dulu
  assert.equal(r.images[0].url, `${origin}/storage/kamar/2.jpg`); // URL diarahkan ke BE
  ok("gambar: sampul dulu, URL storage diarahkan ke alamat BE yang benar");
  assert.deepEqual(r.facilities, [{ id: "2", label: "AC" }]); ok("fasilitas kamar terbaca");
  assert.equal(R.toRoom({ ...kamar[0], status: "not_available" }).status, "unavailable"); ok("status not_available -> unavailable");
  const legacy = R.toRoom({ ...kamar[0], gambar_kamar: [] });
  assert.deepEqual(legacy.images.map((i) => i.id), ["legacy-cover"]); ok("tanpa baris gambar tetapi ada sampul lama: sampul dipakai");

  // ---- validasi ----
  const empty = R.createEmptyRoom();
  const errs = R.validateRoom({ ...empty, name: "A", bedType: "B", capacity: "0", pricePerDay: "0", pricePerWeek: "1", pricePerMonth: "1", linkAgoda: "javascript:alert(1)" });
  assert.ok(errs.capacity && errs.pricePerDay && errs.linkAgoda && errs.images && !errs.name && !errs.pricePerWeek);
  ok("validateRoom: kapasitas 0, harga 0, link javascript:, tanpa gambar ditolak");
  const file = (name: string) => new File([new Uint8Array([1, 2, 3])], name, { type: "image/jpeg" });
  const valid = { ...empty, name: "Kamar Baru", bedType: "Single Bed", capacity: "1", pricePerDay: "100000", pricePerWeek: "600000", pricePerMonth: "2000000", images: [{ id: "x1", url: null, file: file("a.jpg") }, { id: "x2", url: null, file: file("b.jpg") }] };
  assert.deepEqual(R.validateRoom(valid), {}); ok("validateRoom: data lengkap lolos");

  // ---- kamar baru ----
  calls = [];
  const created = await R.saveRoom({ ...valid, linkTraveloka: "https://www.traveloka.com/y", facilities: [{ id: "u1", label: "ac " }, { id: "u2", label: "Kipas Angin" }, { id: "u3", label: "kipas angin" }] }, null);
  const w = writes();
  assert.deepEqual(w.map((c) => `${c.method} ${c.url}`), ["POST /api/admin/fasilitas", "POST /api/admin/kamar"]);
  assert.equal(JSON.parse(w[0].raw).kategori, "Kamar"); ok("fasilitas baru dibuat sekali (kategori Kamar); \"ac \" memakai AC yang sudah ada; duplikat nama digabung");
  const post = w[1];
  assert.match(post.type ?? "", /^multipart\/form-data/);
  assert.equal(count(post.raw, 'name="gambar[]"'), 2); assert.equal(count(post.raw, 'name="fasilitas_ids[]"'), 2);
  assert.ok(post.raw.includes('name="cover_index"') && post.raw.includes('name="status"') && post.raw.includes("available") && post.raw.includes("https://www.traveloka.com/y"));
  assert.ok(!post.raw.includes('name="link_agoda"')); // link kosong tidak dikirim
  ok("kamar baru: multipart berisi 2 gambar[], 2 fasilitas_ids[], cover_index, status, link yang diisi saja");
  assert.equal(created.id, "8"); assert.equal(created.isNew, undefined); assert.equal(created.images.length, 2); ok("hasil simpan: id dari server, isNew hilang");

  // ---- ubah kamar: ganti nama, hapus gambar 1 dan 3, tambah 1 baru ----
  calls = [];
  const before = (await R.getRooms()).find((x) => x.id === "7")!;
  const draft = {
    ...before, name: "Kamar Arjuna 2", status: "unavailable" as const, linkTraveloka: "",
    images: [before.images[0], { id: "n1", url: null, file: file("c.jpg") }], // sisakan sampul (id 2) + 1 baru; id 1 dan 3 dihapus
  };
  const saved = await R.saveRoom(draft, before);
  const seq = writes().map((c) => `${c.method} ${c.url}`);
  assert.deepEqual(seq, [
    "PUT /api/admin/kamar/7",
    "POST /api/admin/kamar/7/gambar",
    "DELETE /api/admin/kamar/7/gambar/1",
    "DELETE /api/admin/kamar/7/gambar/3",
  ]); ok("urutan: field -> unggah gambar baru -> baru hapus gambar lama (kamar tidak pernah kehabisan gambar)");
  const put = JSON.parse(writes()[0].raw);
  assert.ok(!("gambar" in put) && !("images" in put)); ok("PUT tidak menyertakan gambar (BE akan menghapus semua gambar bila ada)");
  assert.deepEqual(
    { nama: put.nama_kamar, status: put.status, kap: put.kapasitas, harian: put.harga_harian, tvl: put.link_traveloka, fas: put.fasilitas_ids },
    { nama: "Kamar Arjuna 2", status: "not_available", kap: 2, harian: 150000, tvl: null, fas: [2] },
  ); ok("PUT: angka dikirim sebagai angka, status not_available, link kosong -> null, fasilitas_ids");
  assert.equal(calls.at(-1)!.method, "GET"); assert.equal(calls.at(-1)!.url, "/api/kamar/7");
  assert.deepEqual(saved.images.map((i) => i.id), ["2", "100"]); assert.equal(saved.name, "Kamar Arjuna 2");
  ok("setelah simpan, data dibaca ulang dari server (id gambar baru tersedia)");
  assert.ok(calls.every((c) => !c.url.startsWith("/api/admin/") || c.auth === "Bearer T")); ok("semua permintaan admin membawa token");

  // ---- kegagalan sebagian ----
  failDelete = true;
  const origError = console.error; console.error = () => {};
  const again = (await R.getRooms()).find((x) => x.id === "7")!;
  await assert.rejects(R.saveRoom({ ...again, images: [again.images[0]] }, { ...again, images: [...again.images, { id: "999", url: null }] }), /Sebagian perubahan mungkin sudah tersimpan/);
  console.error = origError; failDelete = false;
  ok("gagal setelah field tersimpan: pesan memberi tahu sebagian perubahan sudah tersimpan");

  console.log(`\nSemua ${n} pemeriksaan lulus.`);
  server.close(); server.closeAllConnections?.();
}

main().catch((e) => { console.error(e); process.exit(1); });